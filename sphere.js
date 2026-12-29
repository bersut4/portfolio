// 프로젝트 카드를 구 위에 놓고 회전. 앞(z=1)일수록 크고 진하게
(() => { // badge.js와 이름이 겹치지 않게
const sphere = document.querySelector('.sphere');
const balls = [...sphere.querySelectorAll('.ball')];
const tip = sphere.querySelector('.tip');
const detail = document.querySelector('.detail');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const points = [[0,0,1],[1,0,0],[0,1,0],[-1,0,0],[0,-1,0],[0,0,-1]];
let vy = 0, vp = 0, drag = null, hover = null, goal = null, seen = false, raf = 0;

// 화면 기준으로 조금씩 누적 회전 (위아래도 제한 없이 돈다)
function rotate(yaw, pitch) {
  for (const p of points) {
    const [x, y, z] = p;
    const x1 = x * Math.cos(yaw) + z * Math.sin(yaw), z1 = z * Math.cos(yaw) - x * Math.sin(yaw);
    p[0] = x1;
    p[1] = y * Math.cos(pitch) - z1 * Math.sin(pitch);
    p[2] = y * Math.sin(pitch) + z1 * Math.cos(pitch);
  }
}
rotate(.5, -.4);

function draw() {
  const rx = Math.max(0, sphere.clientWidth / 2 - 190), ry = sphere.clientHeight / 2 - 120;
  balls.forEach((el, i) => {
    const [x1, y2, z2] = points[i];
    const near = (z2 + 1) / 2;
    el.style.transform = `translate(-50%,-50%) translate(${x1 * rx}px,${y2 * ry}px) scale(${.4 + .6 * near})`;
    el.style.opacity = .35 + .65 * near;
    el.style.zIndex = Math.round(near * 100);
  });
}

function tick(t) {
  const spin = still ? 0 : .0028, axis = t / 7000; // 회전축이 천천히 바뀌어 모든 카드가 위아래를 지난다
  if (goal) { // 키보드로 선택한 카드를 앞으로
    const [x, y, z] = goal;
    rotate(-Math.atan2(x, z) * .12, Math.atan2(y, Math.hypot(x, z)) * .12);
  } else if (!drag) {
    vy *= .95; vp *= .95;
    rotate(vy + spin * Math.cos(axis), vp + spin * Math.sin(axis));
  }
  draw();
  raf = seen && !detail.open ? requestAnimationFrame(tick) : 0;
}
const run = () => { if (!raf) raf = requestAnimationFrame(tick); };

function open(el) {
  if (el.dataset.url) return window.open(el.dataset.url, '_blank', 'noopener');
  for (const k of ['--c', '--img']) detail.style.setProperty(k, el.style.getPropertyValue(k));
  detail.querySelector('.label').textContent = el.dataset.no;
  detail.querySelector('h3').textContent = el.dataset.title;
  tip.classList.remove('on');
  detail.showModal();
}

sphere.addEventListener('pointerdown', e => {
  if (e.button) return;
  drag = { x: e.clientX, y: e.clientY, path: 0, el: e.target.closest('.ball') };
  goal = null; vy = vp = 0;
  sphere.setPointerCapture(e.pointerId);
  sphere.classList.add('drag');
});
sphere.addEventListener('pointermove', e => {
  const r = sphere.getBoundingClientRect();
  tip.style.transform = `translate(${e.clientX - r.left + 16}px,${e.clientY - r.top + 16}px)`;
  if (drag) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY; drag.path += Math.hypot(dx, dy);
    vy = dx * .005; vp = -dy * .005;
    rotate(vy, vp);
    draw();
  }
  hover = drag ? null : e.target.closest('.ball');
  if (hover) tip.textContent = hover.dataset.title;
  tip.classList.toggle('on', !!hover);
});
sphere.addEventListener('pointerup', () => {
  const d = drag; drag = null;
  sphere.classList.remove('drag');
  if (d && d.el && d.path < 6) open(d.el);
});
sphere.addEventListener('pointercancel', () => { drag = null; sphere.classList.remove('drag'); });
sphere.addEventListener('pointerleave', () => { hover = null; tip.classList.remove('on'); });

balls.forEach((el, i) => {
  el.addEventListener('click', e => { if (!e.detail) open(el); }); // Enter/Space
  el.addEventListener('focus', () => {
    if (!el.matches(':focus-visible')) return;
    goal = points[i];
  });
  el.addEventListener('blur', () => goal = null);
});
detail.querySelector('.close').onclick = () => detail.close();
detail.addEventListener('click', e => { if (e.target === detail) detail.close(); });
detail.addEventListener('close', run);

new IntersectionObserver(([en]) => { seen = en.isIntersecting; if (seen) run(); }).observe(sphere);
draw();
})();
