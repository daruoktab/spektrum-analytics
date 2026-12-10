import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { apiCandidatesFor } from '../docs/lib/api-endpoint.js';
import * as recovery from '../docs/lib/chat-recovery.js';
import { describeComponents, fileCategory } from '../docs/lib/workspace-files.js';
import * as referenceTools from '../docs/lib/chat-references.js';

const read = name => readFileSync(new URL('../docs/' + name, import.meta.url), 'utf8');
const html = read('chat.html');
const moduleBody = read('chat.js').replace(/^import [\s\S]*?;\s*/gm, '').replace(/discoverConnection\(\);\s*$/, `({ boot: discoverConnection(), retry: discoverConnection, upload, openDocument, submit, showView, startChat, current, canQueryLive, closeWorkspace, chatScope, api })`);
const configOK = {model:true, indexed:true, uploads:true, requiresCode:false, engine:'test'};
const localEndpoint = 'https://demo.example/api/';
const scopedKey = endpoint => 'spektrum-chat-v2:' + encodeURIComponent(endpoint);
const key = scopedKey(localEndpoint);
const localChat = {token:'a'.repeat(64), title:'Private history', docs:[], turns:[], cloud:false};
const savedSession = (endpoint, chat, draft) => [
  [scopedKey(endpoint), JSON.stringify({endpoint, active:0, chats:[chat]})],
  [scopedKey(endpoint) + '-drafts', JSON.stringify([[chat.token, draft]])],
];
const tick = () => new Promise(resolve => setImmediate(resolve));
function deferred() { let resolve; return {promise:new Promise(r => {resolve=r;}), resolve}; }
class Element extends EventTarget {
  value=''; open=false; dataset={}; attrs={}; classList={contains:()=>false,toggle:()=>{},add:()=>{}}; children=[];
  setAttribute(k,v) { this.attrs[k]=v; } removeAttribute(k) { delete this.attrs[k]; }
  showModal() { this.open=true; }
  close(value) { this.returnValue=value; this.open=false; this.dispatchEvent(new Event('close')); }
  focus() {} append(...els) { this.children.push(...els); } replaceChildren(...els) { this.children=els; }
  querySelectorAll() { return []; } querySelector() { return new Element(); }
}
function app({status=()=>Response.json(configOK), ready=()=>Response.json({ready:true,probed:false}), request=()=>Response.json([]), config=()=>({endpoint:''}), timers={setTimeout,clearTimeout}, signals=AbortSignal, session=savedSession(localEndpoint, localChat, 'Private draft')}={}) {
  const elements=new Map(), win=new EventTarget(), dom=new Element(), reads=[], calls=[];
  const get = id => { if (!elements.has(id)) elements.set(id,new Element()); return elements.get(id); };
  for (const tag of html.match(/<[a-z][^>]*>/g)) {
    const id = /\bid="([^"]+)"/.exec(tag)?.[1];
    if (id) get(id).hidden = /\shidden\b/.test(tag);
  }
  get('.chat-shell').hidden = get('.chat-shell').inert = true;
  dom.querySelector=get; dom.getElementById=get; dom.body=new Element(); dom.createElement=()=>new Element();
  const stored = new Map(session);
  const ctx = { ...recovery, ...referenceTools, apiCandidatesFor, describeComponents, fileCategory,
    markdownDocument: () => new Element(), groupChatCitations: () => {},
    document:dom, window:win, navigator:{onLine:true}, location:new URL('https://demo.example/chat.html#berkas'),
    AbortController, AbortSignal:signals, URL, crypto, File, ...timers, matchMedia:()=>new Element(),
    sessionStorage:{getItem:k=>{reads.push(k);return stored.get(k);},setItem:(k,v)=>stored.set(k,v),removeItem:k=>stored.delete(k)},
    fetch:async()=>Response.json(config()), fetchApi:async(url,options)=>{
      calls.push({url,options});
      return url.pathname.endsWith('/status')?status(url,options):url.pathname.endsWith('/ready')?ready(url,options):request(url,options);
    }};
  return { ...runInNewContext(moduleBody,ctx),get,win,reads,calls,stored };
}

test('inactive initial markup exposes no workspace or Gemini enable switch',()=>{
  assert.match(html,/<div class="chat-shell" hidden inert>/);
  assert.match(html,/id="engine-gate"/);
  assert.doesNotMatch(html,/enable-gemini|Berkas tetap dapat/i);
});

test('sends ten history references only to a backend advertising support', async () => {
  const doc = 'c'.repeat(64);
  const references = Array.from({length: 10}, (_, ordinal) => ({doc, ordinal, evidence_id: ordinal + 1}));
  const chat = {...localChat, docs: [{doc, name: 'Register.txt', selected: true}], references,
    previousUpload: 'Summarize the register.', turns: [{role: 'assistant', text: 'Summary [1].',
      sourceDocs: [doc], sourceGoogle: true, citations: []}]};
  for (const [advertised, expected] of [[undefined, 8], [10, 10]]) {
    const a = app({
      status: () => Response.json({...configOK, historyReferenceLimit: advertised}),
      session: savedSession(localEndpoint, chat, ''),
      request: url => Response.json(url.pathname.endsWith('/ask') ? {text: 'Done.', evidence: [], used: []} : chat.docs),
    });
    await a.boot;
    await a.submit('Open the latest source.');
    const sent = a.calls.find(({url}) => url.pathname.endsWith('/ask'));
    assert.ok(sent);
    assert.deepEqual(JSON.parse(sent.options.body).references, references.slice(0, expected));
  }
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

test('history, drafts and their chat tokens stay with their verified API across reconnects', async () => {
  const otherOrigin = 'https://other.example';
  const otherEndpoint = otherOrigin + '/api/';
  const otherChat = { ...localChat, token:'b'.repeat(64), title:'Other history' };
  let origin = '';
  const a = app({
    config: () => ({endpoint:origin}),
    status: () => Response.json({...configOK, requiresCode: Boolean(origin)}),
    session: [...savedSession(localEndpoint, localChat, 'Private draft'), ...savedSession(otherEndpoint, otherChat, 'Other draft')],
  });
  await a.boot; await tick();
  assert.equal(a.current().token, localChat.token);
  assert.equal(a.get('question').value, 'Private draft');
  const oldScope = a.chatScope(a.current());

  a.closeWorkspace(); origin = otherOrigin;
  await a.retry();
  assert.equal(a.canQueryLive(), false);
  assert.equal(a.reads.includes(scopedKey(otherEndpoint)), false);
  a.get('code').value = 'fixture'; await a.retry(); await tick();
  assert.equal(a.current().token, otherChat.token);
  assert.equal(a.get('question').value, 'Other draft');
  const requests = a.calls.length;
  await assert.rejects(a.api('uploads/read', {}, oldScope), /belum aktif/);
  assert.equal(a.calls.length, requests);
  assert.ok(a.calls.filter(({url}) => url.origin === otherOrigin).every(({options}) =>
    !options.headers?.['X-Chat-Token'] || options.headers['X-Chat-Token'] === otherChat.token));

  a.closeWorkspace(); origin = '';
  await a.retry(); await tick();
  assert.equal(a.current().token, localChat.token);
  assert.equal(a.get('question').value, 'Private draft');
});

test('unbound legacy history and invalid saved tokens are not restored or sent', async () => {
  const session = [
    ['spektrum-chat-v1', JSON.stringify({active:0, chats:[localChat]})],
    ['spektrum-chat-v1-drafts', JSON.stringify([[localChat.token, 'Legacy draft']])],
    ...savedSession(localEndpoint, {...localChat, token:'not-a-chat-token'}, 'Invalid draft'),
  ];
  const a = app({session});
  await a.boot; await tick();
  assert.notEqual(a.current().token, localChat.token);
  assert.match(a.current().token, /^[a-f0-9]{64}$/);
  assert.equal(a.get('question').value, '');
  assert.ok(a.reads.every(value => !['spektrum-chat-v1', 'spektrum-chat-v1-drafts'].includes(value)));
  const library = a.calls.find(({url}) => url.pathname.endsWith('/library'));
  assert.equal(library.options.headers['X-Chat-Token'], a.current().token);
});

test('deleting a non-active chat clears its exact token even without a local upload receipt', async () => {
  const removedChat = {...localChat, token:'b'.repeat(64), title:'Unconfirmed upload'};
  const a = app({session:[[key, JSON.stringify({endpoint:localEndpoint, active:1, chats:[removedChat, localChat]})]],
    request: url => Response.json(url.pathname.endsWith('/clear') ? {cleared:true} : []),
  });
  await a.boot; await tick();
  const deleting = a.get('threads').children[0].children[1].onclick();
  assert.equal(a.get('confirm-delete').open, true);
  a.get('confirm-delete').close('delete');
  await deleting;
  const clear = a.calls.filter(({url}) => url.pathname.endsWith('/clear'));
  assert.equal(clear.length, 1);
  assert.equal(clear[0].options.headers['X-Chat-Token'], removedChat.token);
  assert.equal(a.current().token, localChat.token);
  assert.equal(JSON.parse(a.stored.get(key)).chats.length, 1);
});

test('no manual stop-waiting action is offered while a request runs', () => {
  assert.doesNotMatch(html, /Berhenti menunggu|(?:ask|source|collection)-status-cancel/i);
});

test('a pending ask ignores repeated submits and late progress after the workspace closes', async t => {
  let next, stage='routing'; const askReply=deferred(), late=deferred();
  const timers={setTimeout:cb=>(next=cb,1),clearTimeout:()=>{next=null;}};
  const a=app({timers,request:(url)=>url.pathname.endsWith('/ask')?askReply.promise:
    url.pathname.endsWith('/progress')?(stage === 'late' ? late.promise : Response.json({stage})):Response.json([])});
  t.after(() => a.closeWorkspace());
  await a.boot; await tick(); a.get('question').value='Halo'; const pending=a.submit('Halo');
  assert.equal(a.get('send').disabled,true);
  a.get('question').onkeydown({key:'Enter',target:a.get('question'),preventDefault(){}});
  a.get('composer').onsubmit({preventDefault(){}});
  await a.upload([new File(['x'],'x.txt')]);
  assert.equal(a.calls.filter(c=>c.url.pathname==='/api/uploads').length,0);
  const label=()=>a.get('thinking-text').textContent;
  assert.equal(label(),'Mengirim pertanyaan…');
  await next(); assert.equal(label(),'Memahami pertanyaan…');
  const ask=a.calls.find(c=>c.url.pathname.endsWith('/ask'));
  const progress=a.calls.find(c=>c.url.pathname.endsWith('/progress'));
  const id=JSON.parse(ask.options.body).request_id; assert.match(id,/^[a-f0-9]{32}$/);
  assert.equal(progress.options.headers['X-Chat-Token'],ask.options.headers['X-Chat-Token']);
  assert.deepEqual(JSON.parse(progress.options.body),{request_id:id});
  stage='calculation'; await next(); assert.equal(label(),'Menghitung dari tabel…');
  stage='unrecognized'; await next(); assert.equal(label(),'Menunggu jawaban…');
  stage='late'; const delayed=next(); a.win.dispatchEvent(new Event('pagehide')); await pending;
  assert.equal(ask.options.signal.aborted,true);
  await a.retry(); await tick();
  late.resolve(Response.json({stage:'synthesis'})); await delayed;
  askReply.resolve(Response.json({text:'Stale answer',evidence:[],used:[]})); await tick();
  assert.equal(a.get('pending-turn').hidden,true); assert.equal(label(),''); assert.equal(next,null);
  assert.equal(a.calls.filter(c=>c.url.pathname.endsWith('/ask')).length,1);
  assert.equal(a.current().turns.length,0); assert.equal(a.get('question').value,'Halo');
  assert.equal(a.get('send').disabled,false);
});

test('an upload keeps the composer and picker locked until the last file has a receipt', async t => {
  const first=deferred(), last=deferred();
  const files=['one.txt','two.txt'].map(name=>new File(['x'],name));
  const a=app({request:(url,{body}) => url.pathname==='/api/uploads' ? (body===files[0]?first:last).promise : Response.json([])});
  t.after(() => a.closeWorkspace());
  await a.boot; await tick(); const pending=a.upload(files);
  const paths=()=>a.calls.filter(c=>c.url.pathname==='/api/uploads').map(c=>c.options.body.name);
  for (const [i,receipt] of [first,last].entries()) {
    assert.equal(a.get('composer').attrs['aria-busy'],'true');
    assert.equal(a.get('collection-attach').disabled,true);
    assert.equal(a.get('collection-status').textContent,`Memproses berkas ${i+1} dari 2…`);
    await a.upload(files); await a.submit('duplicate');
    assert.deepEqual(paths(),files.slice(0,i+1).map(f=>f.name));
    assert.ok(!a.calls.some(c=>c.url.pathname.endsWith('/ask')));
    receipt.resolve(Response.json({doc:String(i).repeat(64),name:files[i].name})); await tick();
  }
  await pending;
  assert.equal(a.current().docs.length,2);
  assert.equal(a.get('collection-status').textContent,'2 dari 2 berkas siap ditelusuri.');
  assert.equal(a.get('composer').attrs['aria-busy'],'false');
  assert.equal(a.get('collection-attach').disabled,false);
});

const laptop = 'https://laptop.ngrok-free.app', vps = 'https://backup.example';
const dual = () => ({ endpoint:laptop, vpsEndpoint:vps });
const gateway = { ...configOK, accessMode:'gateway' };
const dualStatus = url => Response.json(url.origin === vps ? gateway : {...configOK, requiresCode:true});

test('a healthy laptop owns the gate, including a wrong code; the VPS receives no probe', async () => {
  let accepted = false;
  const a = app({config:dual, status:dualStatus, ready:() => accepted ? Response.json({ready:true,probed:false}) : new Response(null,{status:403})});
  await a.boot;
  assert.match(a.get('gate-message').textContent, /Laptop utama.*laptop\.ngrok-free\.app/);
  assert.equal(a.get('code-label').hidden, false);
  a.get('code').value = 'wrong'; await a.retry();
  assert.equal(a.get('code').attrs['aria-invalid'], 'true'); assert.equal(a.canQueryLive(), false);
  accepted = true; a.get('code').value = 'fixture'; await a.retry(); await tick();
  assert.match(a.get('active-deployment').textContent, /Laptop utama/);
  assert.ok(a.calls.every(({url}) => url.origin === laptop));
  assert.ok(a.calls.filter(({url}) => url.pathname.endsWith('/status')).every(({options}) => !options.headers?.Authorization));
});

test('VPS alone, invalid primary config, failed transport, malformed status or incomplete backend discovers the configured gateway', async () => {
  for (const [endpoint, primaryStatus] of [ ['', null], ['http://invalid', null], [laptop, () => {throw TypeError('unavailable');}],
    [laptop, () => new Response('<html>')], [laptop, () => Response.json({...configOK,model:false,requiresCode:true})],
    [laptop, () => Response.json(gateway)] ]) {
    const a = app({ config:() => ({endpoint, vpsEndpoint:vps}), status:url => url.origin === vps ? Response.json(gateway) : primaryStatus() });
    await a.boot; await tick();
    assert.equal(a.canQueryLive(), true); assert.match(a.get('active-deployment').textContent, /VPS/);
    assert.equal(a.get('code-label').hidden, true);
    assert.equal(a.reads.includes(scopedKey(laptop + '/api/')), false);
    assert.ok(a.calls.every(({url}) => url.origin === vps || (url.origin === laptop && url.pathname.endsWith('/status'))));
    assert.ok(a.calls.every(({options}) => !options.headers?.Authorization));
  }
});

test('neither off-origin status, hostname, duplicate primary nor URL parameters grant code-free access', async () => {
  for (const [endpoint, backup, advertised] of [ [laptop, '', gateway], [laptop, laptop + '/api/', gateway],
    ['', vps, configOK], ['', vps, {...gateway,requiresCode:true}], ['', vps, {...gateway,accessMode:'Gateway'}] ]) {
    const a = app({config:() => ({endpoint, vpsEndpoint:backup, staticOnly:true}), status:() => Response.json(advertised)});
    await a.boot;
    assert.equal(a.canQueryLive(), false); assert.equal(a.get('code-label').hidden, true);
    assert.equal(a.calls.length, 1); assert.ok(a.calls[0].url.pathname.endsWith('/status'));
  }
  assert.deepEqual(apiCandidatesFor({}, 'https://demo.github.io/chat.html?vpsEndpoint=' + laptop), []);
});

test('each candidate gets its own deadline, and lifecycle cancellation never continues to the next backend', async () => {
  const deadlines = [];
  const signals = { any:arr => AbortSignal.any(arr), timeout:ms => { const c = new AbortController(); deadlines.push({ms,c}); return c.signal; } };
  const waitForAbort = (url, {signal}) => url.origin === laptop ? new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), {once:true})) : Response.json(gateway);
  const a = app({config:dual, signals, status:waitForAbort}); await tick();
  const laptopSignal = a.calls[0].options.signal;
  assert.ok(deadlines.at(-1).ms > 0 && deadlines.at(-1).ms <= 15_000);
  deadlines.at(-1).c.abort(); await a.boot; await tick();
  assert.equal(laptopSignal.aborted, true); assert.equal(a.canQueryLive(), true);
  assert.notEqual(laptopSignal, a.calls.find(({url}) => url.origin === vps).options.signal);
  const b = app({config:dual, signals, status:waitForAbort}); await tick();
  b.win.dispatchEvent(new Event('pagehide')); await b.boot;
  assert.equal(b.canQueryLive(), false); assert.ok(b.calls.every(({url}) => url.origin === laptop));
});

test('failed laptop readiness probes only the gateway without a code, preserving the laptop outage across reload', async () => {
  const a = app({config:dual, status:dualStatus, ready:url => url.origin === laptop ? new Response(null, {status:503}) : Response.json({ready:true,probed:false})});
  await a.boot; a.get('code').value = 'laptop-only'; await a.retry(); await tick();
  assert.equal(a.canQueryLive(), true); assert.equal(a.get('code').value, '');
  assert.ok(a.calls.filter(({url}) => url.origin === vps).every(({options}) => !options.headers?.Authorization));
  assert.ok(a.calls.some(({url}) => url.origin === vps && url.pathname.endsWith('/ready') && !url.search));
  const b = app({config:dual, status:dualStatus, session:[...a.stored], ready:url => Response.json({ready:true,probed:url.search === '?probe=true'})});
  await b.boot; b.get('code').value = 'laptop-only'; await b.retry(); await tick();
  assert.ok(b.calls.some(({url}) => url.origin === laptop && url.search === '?probe=true'));
  assert.match(b.get('active-deployment').textContent, /Laptop utama/);
});

test('runtime failover never replays a question or upload, stops the batch, and opens a separate workspace', async () => {
  for (const [kind, status] of [['ask',0],['ask',504],['upload',502],['upload',503]]) {
    const path = kind === 'ask' ? '/api/uploads/ask' : '/api/uploads';
    const a = app({ config:dual, status:dualStatus, session:savedSession(laptop + '/api/', localChat, 'Laptop draft'),
      request:url => { if (url.pathname !== path) return Response.json([]); if (!status) throw TypeError('connection lost'); return new Response('<html>', {status}); },
    });
    await a.boot; a.get('code').value = 'laptop-only'; await a.retry(); await tick();
    const scope = a.chatScope(a.current()); assert.equal(a.current().token, localChat.token);
    if (kind === 'ask') await a.submit('private question');
    else await a.upload([new File(['private'], 'one.txt'), new File(['private'], 'two.txt')]);
    await tick();
    assert.equal(a.canQueryLive(), true); assert.match(a.get('active-deployment').textContent, /VPS/);
    assert.equal(a.calls.filter(({url}) => url.pathname === path).length, 1);
    assert.equal(scope.life.signal.aborted, true); assert.notEqual(a.current().token, localChat.token);
    assert.equal(a.get('question').value, ''); assert.equal(a.current().turns.length, 0);
    await assert.rejects(a.api('uploads/library', {}, scope), /belum aktif/);
    assert.ok(a.calls.filter(({url}) => url.origin === vps).every(({url,options}) =>
      ['/api/status','/api/ready','/api/uploads/library'].includes(url.pathname) &&
      !options.headers?.Authorization && options.headers?.['X-Chat-Token'] !== localChat.token));
  }
});
