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

async function loadViewer() {
  const {runInNewContext} = await import('node:vm');
  function target() {
    const listeners = new Map();
    return {
      addEventListener: (type, fn) => listeners.set(type, fn),
      emit: (type, event) => listeners.get(type)?.(event),
    };
  }
  const ids = Object.fromEntries(['viewer','viewport','poster','scale','fit','fullscreen','larger','smaller','viewer-status']
    .map(id => [id, {...target(), style: {}}]));
  const {viewer, viewport: view, poster: img} = ids;
  const document = {...target(), getElementById: id => ids[id], fullscreenElement: null};
  viewer.contains = el => Object.values(ids).includes(el);
  for (const el of Object.values(ids)) {
    el.focus = () => { document.activeElement = el; };
  }
  let width = 960, height = 540, resize;
  const classes = new Set(), viewerClasses = new Set();
  const classList = set => ({add: name => set.add(name), remove: name => set.delete(name),
    contains: name => set.has(name), toggle: (name, enabled) => enabled ? set.add(name) : set.delete(name)});
  viewer.classList = classList(viewerClasses);
  Object.assign(view, {
    scrollLeft: 0, scrollTop: 0,
    getBoundingClientRect: () => ({left: 0, top: 0, width, height}),
    setPointerCapture: id => { view.capturedPointer = id; },
    classList: classList(classes),
  });
  Object.defineProperties(view, {
    clientWidth: {get: () => width - (img.clientHeight > height ? 15 : 0)},
    clientHeight: {get: () => height - (img.clientWidth > width ? 15 : 0)},
    scrollWidth: {get: () => Math.max(view.clientWidth, img.clientWidth)},
    scrollHeight: {get: () => Math.max(view.clientHeight, img.clientHeight)},
  });
  Object.defineProperties(img, {
    clientWidth: {get: () => parseInt(img.style.width) || 3840},
    clientHeight: {get: () => img.clientWidth * 9 / 16},
  });
  img.getBoundingClientRect = () => ({left: Math.max(0, (view.clientWidth - img.clientWidth) / 2) - view.scrollLeft,
    top: -view.scrollTop, width: img.clientWidth, height: img.clientHeight});
  runInNewContext(await asset('flowchart.js'), {document,
    ResizeObserver: class { constructor(fn) { resize = fn; } observe() {} },
  });
  const resizeTo = (w, h) => { width = w; height = h; resize(); };
  const key = (key, modifiers = {}) => {
    let prevented = false;
    document.emit('keydown', {key, ...modifiers, preventDefault: () => { prevented = true; }});
    return prevented;
  };
  return {ids, viewer, view, img, document, classes, resizeTo, key};
}

test('zoom uses the SVG canvas, fits the available area and leaves browser shortcuts alone', async () => {
  const {ids, view, img, resizeTo, key, classes} = await loadViewer();
  assert.equal(img.style.width, '960px');
  ids.larger.onclick();
  assert.equal(img.style.width, '1267px');
  assert.equal(classes.has('can-pan'), true);
  assert.equal(key('+', {shiftKey: true}), true);
  assert.equal(img.style.width, '1920px');
  assert.equal(key('+', {ctrlKey: true}), false);
  assert.equal(key('-', {metaKey: true}), false);
  assert.equal(key('0', {ctrlKey: true}), false);
  assert.equal(key('ArrowDown'), false);
  assert.equal(img.style.width, '1920px');
  key('=');
  key('+');
  assert.equal(img.style.width, '3840px');
  assert.equal(ids.scale.textContent, '100%'); // A readout, not a button.
  key('−');
  assert.equal(img.style.width, '2880px');
  ids.smaller.onclick();
  assert.equal(img.style.width, '1920px');
  assert.equal(key('0'), true);
  assert.equal(img.style.width, '960px'); // Fit ignores scrollbars from the old zoom.
  assert.equal(view.scrollLeft, 0);
  assert.equal(view.scrollTop, 0);
  resizeTo(390, 540);
  assert.equal(img.style.width, '390px');
  resizeTo(390, 200);
  assert.equal(img.style.width, '355px');
});

test('viewer has one fullscreen control and restores zoom, scroll and focus on native exit', async () => {
  const detail = await asset('flowchart.html');
  assert.match(detail, /<body id="viewer">\s*<header>/);
  assert.match(detail, /<a[^>]+href="\.\/#arsitektur"[^>]+aria-label="Kembali ke arsitektur"/);
  assert.match(detail, /<button id="fullscreen"[^>]*>Layar penuh<\/button>/);
  assert.doesNotMatch(detail, /id="actual"|<button[^>]*>\s*100%/);

  const {ids, viewer, view, img, document, resizeTo, key} = await loadViewer();
  viewer.requestFullscreen = async () => {
    document.fullscreenElement = viewer;
    resizeTo(1536, 864);
    document.emit('fullscreenchange');
  };
  document.exitFullscreen = async () => {
    document.fullscreenElement = null;
    resizeTo(960, 540);
    document.emit('fullscreenchange');
  };
  ids.larger.onclick();
  view.scrollLeft = 200;
  view.scrollTop = 80;
  view.focus();
  await ids.fullscreen.onclick();
  assert.equal(document.fullscreenElement, viewer);
  assert.equal(ids.fullscreen.textContent, 'Keluar layar penuh');
  assert.equal(document.activeElement, ids.fullscreen);
  ids.fit.onclick();
  assert.equal(img.style.width, '1536px');
  await document.exitFullscreen(); // The same event fires when the browser handles Escape.
  assert.equal(ids.fullscreen.textContent, 'Layar penuh');
  assert.equal(img.style.width, '1267px');
  assert.equal(view.scrollLeft, 200);
  assert.equal(view.scrollTop, 80);
  assert.equal(document.activeElement, view);

  ids.fit.onclick();
  await ids.fullscreen.onclick();
  assert.equal(img.style.width, '1536px');
  assert.equal(key('Escape'), false); // Request exit without canceling browser-native Escape.
  assert.equal(document.fullscreenElement, null);
  assert.equal(img.style.width, '960px');
  await new Promise(resolve => setImmediate(resolve));
  await ids.fullscreen.onclick();
  await ids.fullscreen.onclick();
  assert.equal(document.fullscreenElement, null);
  resizeTo(390, 540);
  assert.equal(img.style.width, '390px');
});

test('unavailable or rejected fullscreen falls back to local focus mode with reversible state', async () => {
  const {ids, viewer, view, img, document, key} = await loadViewer();
  const fallback = async exitWithEscape => {
    ids.fit.onclick();
    ids.larger.onclick();
    view.scrollLeft = 120;
    view.scrollTop = 70;
    view.focus();
    await ids.fullscreen.onclick();
    assert.equal(document.fullscreenElement, null);
    assert.equal(viewer.classList.contains('focus-mode'), true);
    assert.equal(ids.fullscreen.textContent, 'Keluar mode fokus');
    assert.equal(document.activeElement, ids.fullscreen);
    assert.match(ids['viewer-status'].textContent, /Layar penuh tidak tersedia\. Mode fokus aktif di jendela ini/);
    assert.equal(img.style.width, '1267px');
    ids.fit.onclick();
    assert.equal(img.style.width, '960px');
    if (exitWithEscape) assert.equal(key('Escape'), true);
    else await ids.fullscreen.onclick();
    assert.equal(viewer.classList.contains('focus-mode'), false);
    assert.equal(ids.fullscreen.textContent, 'Layar penuh');
    assert.equal(img.style.width, '1267px');
    assert.equal(view.scrollLeft, 120);
    assert.equal(view.scrollTop, 70);
    assert.equal(document.activeElement, view);
    assert.equal(key('Escape'), false);
  };
  await fallback(true);
  document.exitFullscreen = async () => {};
  viewer.requestFullscreen = async () => { throw new Error('Fullscreen permission denied'); };
  await fallback(false);
});

test('zoomed poster supports mouse panning without claiming touch gestures', async () => {
  const {ids, view, img, classes} = await loadViewer();
  ids.larger.onclick();
  view.scrollLeft = 50;
  view.scrollTop = 60;
  let prevented = false;
  const event = {target: img, button: 0, pointerId: 1, clientX: 200, clientY: 220,
    preventDefault: () => { prevented = true; }};
  view.emit('pointerdown', {...event, pointerType: 'touch'});
  assert.equal(prevented, false);
  view.emit('pointerdown', {...event, pointerType: 'mouse'});
  assert.equal(prevented, true);
  assert.equal(view.capturedPointer, 1);
  assert.equal(classes.has('dragging'), true);
  view.emit('pointermove', {...event, clientX: 130, clientY: 190});
  assert.equal(view.scrollLeft, 120);
  assert.equal(view.scrollTop, 90);
  view.emit('pointerup', event);
  assert.equal(classes.has('dragging'), false);
  ids.fit.onclick();
  assert.equal(classes.has('can-pan'), false);
});
