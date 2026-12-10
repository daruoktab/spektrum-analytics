const get = id => document.getElementById(id);
const view = get('viewport'), poster = get('poster');
const W = 3840, H = 2160, steps = [.1, .125, .2, .25, .33, .5, .75, 1, 1.5, 2, 3];
let factor = 1, auto = true;
function setZoom(next, fit = false) {
  const before = poster.getBoundingClientRect(), frame = view.getBoundingClientRect();
  const x = Math.min(1, Math.max(0, (frame.left + view.clientWidth / 2 - before.left) / Math.max(1, before.width)));
  const y = Math.min(1, Math.max(0, (frame.top + view.clientHeight / 2 - before.top) / Math.max(1, before.height)));
  auto = fit;
  factor = fit ? Math.min(view.clientWidth / W, view.clientHeight / H) : next;
  poster.style.width = `${Math.max(1, Math.floor(factor * W))}px`;
  get('scale').textContent = `${Math.round(factor * 100)}%`;
  get('smaller').disabled = factor <= steps[0];
  get('larger').disabled = factor >= steps.at(-1);
  view.scrollLeft = fit ? 0 : x * poster.clientWidth - view.clientWidth / 2;
  view.scrollTop = fit ? 0 : y * poster.clientHeight - view.clientHeight / 2;
}
get('smaller').onclick = () => setZoom(steps.findLast(v => v < factor - .001) ?? steps[0]);
get('larger').onclick = () => setZoom(steps.find(v => v > factor + .001) ?? steps.at(-1));
get('actual').onclick = () => setZoom(1);
get('fit').onclick = () => setZoom(null, true);
new ResizeObserver(() => { if (auto) setZoom(null, true); }).observe(view);
setZoom(null, true);
