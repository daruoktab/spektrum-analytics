import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { apiBaseFor } from '../docs/lib/api-endpoint.js';
import * as recovery from '../docs/lib/chat-recovery.js';

const read = name => readFileSync(new URL('../docs/' + name, import.meta.url), 'utf8');
const html = read('chat.html');
const moduleBody = read('chat.js').replace(/^import [\s\S]*?;\s*/gm, '').replace(/discoverConnection\(\);\s*$/, `({ boot: discoverConnection(), retry: discoverConnection, upload, openDocument, submit, showView, startChat, current, canQueryLive })`);
const configOK = {model:true, indexed:true, uploads:true, requiresCode:false, engine:'test'};
const key = 'spektrum-chat-v1';
const localChat = {token:'a'.repeat(64), title:'Private history', docs:[], turns:[], cloud:false};
const tick = () => new Promise(resolve => setImmediate(resolve));
function deferred() { let resolve; return {promise:new Promise(r => {resolve=r;}), resolve}; }
class Element extends EventTarget {
  value=''; dataset={}; attrs={}; classList={contains:()=>false,toggle:()=>{}}; children=[];
  setAttribute(k,v) { this.attrs[k]=v; } removeAttribute(k) { delete this.attrs[k]; }
  focus() {} append(...els) { this.children.push(...els); } replaceChildren(...els) { this.children=els; }
  querySelectorAll() { return []; } querySelector() { return new Element(); }
}
function app({status=()=>Response.json(configOK), ready=()=>Response.json({ready:true,probed:false}), request=()=>Response.json([]), config=()=>({endpoint:''})}={}) {
  const elements=new Map(), win=new EventTarget(), dom=new Element(), reads=[], calls=[];
  const get = id => { if (!elements.has(id)) elements.set(id,new Element()); return elements.get(id); };
  for (const tag of html.match(/<[a-z][^>]*>/g)) {
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    if (id) get(id).hidden = /\shidden\b/.test(tag);
  }
  get('.chat-shell').hidden = get('.chat-shell').inert = true;
  dom.querySelector=get; dom.getElementById=get; dom.body=new Element(); dom.createElement=()=>new Element();
  const stored = new Map([[key,JSON.stringify({active:0,chats:[localChat]})],[key+'-drafts',JSON.stringify([[localChat.token,'Private draft']])]]);
  const ctx = { ...recovery, apiBaseFor, document:dom, window:win, navigator:{onLine:true}, location:new URL('https://demo.example/chat.html#berkas'),
    AbortController, AbortSignal, URL, crypto, File, matchMedia:()=>new Element(),
    sessionStorage:{getItem:k=>{reads.push(k);return stored.get(k);},setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},
    fetch:async()=>Response.json(config()), fetchApi:async(url,options)=>{
      calls.push({url,options});
      return url.pathname.endsWith('/status')?status():url.pathname.endsWith('/ready')?ready(url,options):request(url,options);
    }};
  return { ...runInNewContext(moduleBody,ctx),get,win,reads,calls,stored };
}

test('inactive initial markup exposes no workspace or Gemini enable switch',()=>{
  assert.match(html,/<div class="chat-shell" hidden inert>/);
  assert.match(html,/id="engine-gate"/);
  assert.doesNotMatch(html,/enable-gemini|Berkas tetap dapat/i);
});

test('pending status, failed status and pending readiness never read local history or dispatch workspace actions',async()=>{
  const first=deferred(), last=deferred(); let online=false;
  const a=app({status:()=>online?Response.json(configOK):first.promise, ready:()=>last.promise});
  const assertLocked = async()=>{
    assert.equal(a.canQueryLive(),false); assert.equal(a.get('.chat-shell').hidden,true);
    assert.equal(a.reads.includes(key),false); assert.equal(a.reads.includes(key+'-drafts'),false);
    a.showView('berkas',true); a.startChat(); await a.upload([new File(['x'],'x.txt')]); await a.openDocument({},{}); await a.submit('private');
    assert.ok(a.calls.every(({url})=>['/api/status','/api/ready'].includes(url.pathname)));
  };
  await assertLocked(); first.resolve(Response.json({...configOK,model:false})); await a.boot; await assertLocked();
  online=true; const opening=a.retry(); await tick(); await assertLocked();
  last.resolve(Response.json({ready:true,probed:true})); await opening; await tick();
  assert.equal(a.canQueryLive(),true); assert.equal(a.get('engine-gate').hidden,true); assert.equal(a.get('berkas').hidden,false);
  assert.equal(a.get('question').value,'Private draft'); assert.equal(a.current().title,'Private history'); assert.equal(JSON.parse(a.stored.get(key)).chats[0].cloud,true);
});

test('only an authorized origin receives its code; a nonempty but rejected code never unlocks history',async()=>{
  let origin='https://first.example', gated=false;
  const a=app({config:()=>({endpoint:origin}),status:()=>Response.json({...configOK,requiresCode:gated}),ready:()=>Response.json({}, {status:401})});
  await a.boot; assert.equal(a.get('code-label').hidden,true); assert.equal(a.reads.includes(key),false);
  gated=true; await a.retry(); assert.equal(a.get('code-label').hidden,false);
  a.get('code').value='fixture'; await a.retry(); assert.equal(a.get('code').attrs['aria-invalid'],'true');
  const credentials = () => a.calls.filter(({options})=>options.headers?.Authorization);
  assert.equal(credentials().length,1); assert.equal(credentials()[0].url.origin,origin);
  origin='https://other.example'; await a.retry(); assert.equal(credentials().length,1); assert.equal(a.get('code').value,'');
  assert.equal(a.reads.includes(key),false);
});

test('missing, malformed, incomplete, non-OK, and rejected status fail closed',async()=>{
  for (const status of [()=>Response.json({}),()=>Response.json({...configOK,model:'true'}),()=>Response.json({...configOK,uploads:false}),
    ()=>Response.json({...configOK,indexed:false}),()=>Response.json(configOK,{status:503}),()=>new Response('{'),()=>Promise.reject(new TypeError('offline'))]) {
    const a=app({status}); await a.boot; assert.equal(a.canQueryLive(),false); assert.deepEqual(a.reads,[]); assert.equal(a.get('gate-retry').disabled,false);
  }
});

test('runtime outage locks files, aborts pending work and requires a confirmed fresh provider probe on retry',async()=>{
  let fail=true, probed=false;
  const a=app({ready:url=>Response.json({ready:true,probed:url.search!==''&&probed}),request:()=>fail?Response.json({code:'provider_unavailable'},{status:503}):Response.json([])});
  await a.boot; await tick(); assert.equal(a.canQueryLive(),false); assert.equal(a.get('.chat-shell').hidden,true);
  assert.equal(a.calls.find(({url})=>url.pathname==='/api/uploads/library').options.signal.aborted,true);
  const before=a.calls.length; await a.openDocument({},{}); await a.upload([new File(['x'],'x.txt')]); assert.equal(a.calls.length,before);
  fail=false; await a.retry(); assert.equal(a.canQueryLive(),false); assert.equal(a.calls.at(-1).url.search,'?probe=true');
  probed=true; await a.retry(); await tick(); assert.equal(a.canQueryLive(),true);
  a.win.dispatchEvent(new Event('offline')); assert.equal(a.canQueryLive(),false); assert.equal(a.get('question').value,'');
});

test('late readiness from an offline-invalidated attempt cannot reveal or read a workspace',async()=>{
  const pending=deferred(), a=app({ready:()=>pending.promise}); await tick();
  a.win.dispatchEvent(new Event('offline')); pending.resolve(Response.json({ready:true,probed:true})); await a.boot;
  assert.equal(a.canQueryLive(),false); assert.equal(a.reads.includes(key),false);
});

test('a 503 on the first upload locks the whole batch; a 502 answer error on retry does not',async()=>{
  const a=app({ready:url=>Response.json({ready:true,probed:url.search!==''}),request:url=>{
    if (url.pathname==='/api/uploads') return Response.json({code:'provider_unavailable'},{status:503});
    if (url.pathname==='/api/uploads/ask') return Response.json({detail:'Invalid answer'},{status:502});
    return Response.json([]);
  }});
  await a.boot; await tick(); const first=new File(['a'],'a.txt'), second=new File(['b'],'b.txt');
  await a.upload([first,second]);
  const sent=a.calls.filter(({url})=>url.pathname==='/api/uploads');
  assert.equal(sent.length,1); assert.equal(sent[0].options.headers['X-Use-Google'],'1');
  assert.equal(sent[0].options.body,first); assert.equal(a.canQueryLive(),false); assert.equal(a.current().docs.length,0);
  await a.retry(); await tick(); a.get('question').value='Question'; await a.submit('Question');
  assert.equal(a.canQueryLive(),true); assert.equal(a.get('question').value,'Question'); assert.equal(a.current().turns.length,0);
  const ask=a.calls.find(({url})=>url.pathname==='/api/uploads/ask'); assert.equal(JSON.parse(ask.options.body).cloud,true);
});
