// 사원증: 끈 윗부분을 축으로 한 진자. 각도(a)와 늘어남(s)을 감쇠 스프링으로 계산
const badge = document.querySelector('.badge');
const [swing, strap, hang, card] = ['.swing', '.strap', '.hang', '.card'].map(q => badge.querySelector(q));
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const base = strap.offsetHeight;
let a = calm ? 0 : .22, va = 0, s = 0, vs = 0, rx = 0, ry = 0, grab = null, last = 0, raf = 0;

function draw() {
  swing.style.transform = `rotate(${-a}rad)`;
  strap.style.height = `${base + s}px`;
  swing.style.marginBottom = `${-s}px`; // 늘어나도 주변 글자는 밀리지 않게
  // 집게와 카드는 한 몸으로, 끈 끝을 축으로 살짝 늦게 따라온다
  hang.style.transform = `perspective(900px) rotate(${clamp(va * .05, -.14, .14)}rad) rotateX(${rx}deg) rotateY(${ry}deg)`;
}

function tick(t) {
  const dt = Math.min((t - last) / 1000 || .016, .032);
  last = t;
  if (grab) {
    va = (a - grab.pa) / dt * .5; vs = (s - grab.ps) / dt * .5;
    grab.pa = a; grab.ps = s;
  } else {
    va += (-22 * a - 1.6 * va) * dt; a += va * dt;
    vs += (-180 * s - 9 * vs) * dt; s += vs * dt;
  }
  draw();
  const moving = grab || Math.abs(a) + Math.abs(va) > .002 || Math.abs(s) + Math.abs(vs) > .2;
  raf = moving ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

// 끈이 매달린 점(.badge 위쪽 가운데)에서 본 마우스의 각도와 거리
function polar(e) {
  const r = badge.getBoundingClientRect();
  const x = e.clientX - (r.left + r.width / 2), y = e.clientY - r.top;
  return [Math.atan2(x, y), Math.hypot(x, y)];
}

card.addEventListener('pointerdown', e => {
  const [angle, dist] = polar(e);
  grab = { da: angle - a, dr: dist - s, pa: a, ps: s };
  card.setPointerCapture(e.pointerId);
  rx = ry = 0;
  run();
});
card.addEventListener('pointermove', e => {
  if (!grab) return;
  const [angle, dist] = polar(e);
  a = clamp(angle - grab.da, -.9, .9);
  s = clamp(dist - grab.dr, -40, 140);
  run();
});
// 기울기는 움직이지 않는 .badge 기준: 기울어진 카드를 기준으로 하면 모서리에서 들락거리며 떨린다
badge.addEventListener('pointermove', e => {
  if (grab || calm || e.pointerType !== 'mouse') return;
  const r = badge.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width - .5;
  const y = (e.clientY - r.bottom) / card.offsetHeight + .5; // 카드 가운데가 0
  const over = y >= -.5;
  ry = over ? clamp(x, -.5, .5) * 16 : 0;
  rx = over ? -clamp(y, -.5, .5) * 12 : 0;
  draw();
});
const release = () => { grab = null; run(); };
card.addEventListener('pointerup', release);
card.addEventListener('pointercancel', release);
badge.addEventListener('pointerleave', () => { if (!grab) { rx = ry = 0; draw(); } });
draw();
run();
