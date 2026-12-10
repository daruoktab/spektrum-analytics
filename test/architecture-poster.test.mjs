import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const asset = name => readFile(new URL(`../docs/${name}`,import.meta.url),'utf8');

test('homepage keeps overview and loads the 4K vector only in its separate viewer',async()=>{
  const [home,detail,svg]=await Promise.all(['index.html','flowchart.html','arsitektur-teknis.svg'].map(asset));
  assert.match(home,/<a[^>]+href="\.\/flowchart\.html"[^>]*>Flowchart teknis 4K/);
  assert.doesNotMatch(home,/arsitektur-teknis\.svg/);
  assert.match(home,/<img[^>]+src="\.\/arsitektur\.svg"/);
  assert.match(detail,/<img[^>]+src="\.\/arsitektur-teknis\.svg"/);
  assert.match(detail,/<a[^>]+href="\.\/arsitektur-teknis\.svg"[^>]+download=/);
  assert.match(svg,/viewBox="0 0 3840 2160"/);
  assert.match(svg,/<text\b/); assert.doesNotMatch(svg,/<(?:image|script|foreignObject)\b/i);
});

test('zoom uses the SVG canvas dimensions and fit recalculates for narrow viewports', async()=>{
  const {runInNewContext}=await import('node:vm');
  const ids=Object.fromEntries(['viewport','poster','scale','fit','actual','larger','smaller'].map(id=>[id,{style:{}}]));
  const view=ids.viewport,img=ids.poster;
  Object.assign(view,{clientWidth:960,clientHeight:540,getBoundingClientRect:()=>({left:0,top:0})});
  Object.defineProperties(img,{clientWidth:{get:()=>parseInt(img.style.width)||3840},clientHeight:{get:()=>img.clientWidth*9/16}});
  img.getBoundingClientRect=()=>({left:0,top:0,width:img.clientWidth,height:img.clientHeight});
  let resize;runInNewContext(await asset('flowchart.js'),{document:{getElementById:id=>ids[id]},ResizeObserver:class{constructor(fn){resize=fn}observe(){}}});
  assert.equal(img.style.width,'960px');ids.actual.onclick();assert.equal(img.style.width,'3840px');
  ids.larger.onclick();assert.equal(img.style.width,'5760px');ids.smaller.onclick();assert.equal(ids.scale.textContent,'100%');
  ids.fit.onclick();view.clientWidth=390;resize();assert.equal(img.style.width,'390px');
});
