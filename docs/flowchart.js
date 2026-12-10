const get = id => document.getElementById(id);
const viewer = get('viewer'), view = get('viewport'), poster = get('poster');
const scale = get('scale'), smaller = get('smaller'), larger = get('larger'), fit = get('fit');
const fullscreen = get('fullscreen'), status = get('viewer-status');
const W = 3840, H = 2160, steps = [.1, .125, .2, .25, .33, .5, .75, 1, 1.5, 2, 3];
let factor = 1, auto = true;

function canPan() {
  return view.scrollWidth > view.clientWidth || view.scrollHeight > view.clientHeight;
}
function setZoom(next, fitToView = false) {
  const before = poster.getBoundingClientRect(), frame = view.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (frame.left + view.clientWidth / 2 - before.left) / Math.max(1, before.width)));
  const y = Math.min(1, Math.max(0, (frame.top + view.clientHeight / 2 - before.top) / Math.max(1, before.height)));
  auto = fitToView;
  // The frame includes any visible scrollbars, which disappear once the poster fits.
  factor = auto ? Math.min(frame.width / W, frame.height / H) : next;
  poster.style.width = `${Math.max(1, Math.floor(factor * W))}px`;
  const label = `${Math.round(factor * 100)}%`;
  if (scale.textContent !== label) scale.textContent = label;
  smaller.disabled = factor <= steps[0];
  larger.disabled = factor >= steps.at(-1);
  view.scrollLeft = auto ? 0 : x * poster.clientWidth - view.clientWidth / 2;
  view.scrollTop = auto ? 0 : y * poster.clientHeight - view.clientHeight / 2;
  view.classList.toggle('can-pan', canPan());
}
function zoomOut() {
  status.textContent = '';
  if (!smaller.disabled) setZoom(steps.findLast(v => v < factor - .001) ?? steps[0]);
}
function zoomIn() {
  status.textContent = '';
  if (!larger.disabled) setZoom(steps.find(v => v > factor + .001) ?? steps.at(-1));
}
function fitPoster() {
  status.textContent = '';
  setZoom(null, true);
}
smaller.onclick = zoomOut;
larger.onclick = zoomIn;
fit.onclick = fitPoster;

document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
  if (event.key === 'Escape') {
    if (viewer.classList.contains('focus-mode')) {
      event.preventDefault();
      restoreViewer();
    } else if (document.fullscreenElement === viewer) {
      // Leave the browser's own Escape behavior available too.
      void exitNativeFullscreen();
    }
    return;
  }
  if (event.target?.closest('input, textarea, select, [contenteditable]')) return;
  if (event.key === '+' || event.key === '=') zoomIn();
  else if (event.key === '-' || event.key === '−') zoomOut();
  else if (event.key === '0') fitPoster();
  else return;
  event.preventDefault();
});

new ResizeObserver(() => {
  if (auto) setZoom(null, true);
  else view.classList.toggle('can-pan', canPan());
}).observe(view, {box: 'border-box'});
setZoom(null, true);

let restoreState = null, wasFullscreen = false, fullscreenPending = false;
function setFullscreenLabel(label) {
  fullscreen.textContent = label;
  fullscreen.title = label === 'Layar penuh' ? '' : `${label} (Esc)`;
}
function startFocusMode() {
  viewer.classList.add('focus-mode');
  setFullscreenLabel('Keluar mode fokus');
  if (auto) setZoom(null, true);
  status.textContent = 'Layar penuh tidak tersedia. Mode fokus aktif di jendela ini. Tekan Esc untuk keluar.';
  fullscreen.focus({preventScroll: true});
}
function restoreViewer() {
  viewer.classList.remove('focus-mode');
  setFullscreenLabel('Layar penuh');
  status.textContent = '';
  if (!restoreState) return;
  const previous = restoreState;
  restoreState = null;
  setZoom(previous.factor, previous.auto);
  if (!previous.auto) {
    view.scrollLeft = previous.left;
    view.scrollTop = previous.top;
  }
  previous.focus.focus({preventScroll: true});
}
async function exitNativeFullscreen() {
  if (fullscreenPending) return;
  fullscreenPending = true;
  try {
    await document.exitFullscreen();
  } catch {
    if (document.fullscreenElement === viewer) status.textContent = 'Tekan Esc untuk keluar dari layar penuh.';
  } finally {
    fullscreenPending = false;
  }
}
fullscreen.onclick = async () => {
  if (fullscreenPending) return;
  if (viewer.classList.contains('focus-mode')) {
    restoreViewer();
    return;
  }
  if (document.fullscreenElement === viewer) {
    await exitNativeFullscreen();
    return;
  }
  const active = document.activeElement;
  restoreState = {
    auto, factor, left: view.scrollLeft, top: view.scrollTop,
    focus: active !== viewer && viewer.contains(active) ? active : fullscreen,
  };
  if (!viewer.requestFullscreen || !document.exitFullscreen || document.fullscreenEnabled === false) {
    startFocusMode();
    return;
  }
  fullscreenPending = true;
  try {
    await viewer.requestFullscreen();
  } catch {
    startFocusMode();
  } finally {
    fullscreenPending = false;
  }
};
document.addEventListener('fullscreenchange', () => {
  const isFullscreen = document.fullscreenElement === viewer;
  if (isFullscreen === wasFullscreen) return;
  wasFullscreen = isFullscreen;
  if (isFullscreen) {
    setFullscreenLabel('Keluar layar penuh');
    fullscreen.focus({preventScroll: true});
  } else {
    restoreViewer();
  }
});

// Mouse dragging supplements native wheel, scrollbar, keyboard and touch scrolling.
let drag;
view.addEventListener('pointerdown', event => {
  if (event.pointerType !== 'mouse' || event.button !== 0 || event.target !== poster || !canPan()) return;
  drag = {id: event.pointerId, x: event.clientX, y: event.clientY, left: view.scrollLeft, top: view.scrollTop};
  view.setPointerCapture(drag.id);
  view.classList.add('dragging');
  view.focus({preventScroll: true});
  event.preventDefault();
});
view.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  view.scrollLeft = drag.left + drag.x - event.clientX;
  view.scrollTop = drag.top + drag.y - event.clientY;
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  view.addEventListener(type, event => {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    view.classList.remove('dragging');
  });
}
