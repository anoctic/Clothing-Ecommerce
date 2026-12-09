import { HANGAR_PRODUCTS } from '../data/products.js';

export function mountEllipticalRail(rootEl, onSelectProduct) {
  const items = HANGAR_PRODUCTS.slice(0, 6);

  rootEl.innerHTML = `
    <section class="elliptical-rail-section" aria-label="Elliptical 3D Rail">
      <p class="curved-rail-heading">
        NEW COLLECTION <span>| PREMIUM STREETWEAR</span>
      </p>
      <div class="elliptical-stage">
        <svg class="elliptical-svg" viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="500" cy="50" rx="475" ry="42" fill="none" stroke="#9ca3af" stroke-width="2.5" />
        </svg>
        <div class="elliptical-items"></div>
      </div>
    </section>
  `;

  const stage = rootEl.querySelector('.elliptical-stage');
  const container = rootEl.querySelector('.elliptical-items');

  let angleOffset = 0;
  let paused = false;
  let stageW = 900;

  const cards = items.map((item) => {
    const el = document.createElement('div');
    el.className = 'elliptical-card';
    el.innerHTML = `
      <svg class="rail-hanger-svg" viewBox="0 0 80 44" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <path d="M40 4 C40 0, 46 0, 46 6 C46 10, 40 12, 40 16" />
        <path d="M40 16 L8 36 L72 36 Z" />
      </svg>
      <span class="rail-price-tag">Rs. ${item.price}.00</span>
      <img src="${item.image}" alt="${item.title}" loading="lazy" draggable="false" />
    `;
    el.addEventListener('click', () => onSelectProduct(item));
    container.appendChild(el);
    return el;
  });

  stage.addEventListener('mouseenter', () => {
    paused = true;
  });
  stage.addEventListener('mouseleave', () => {
    paused = false;
  });

  new ResizeObserver(() => {
    stageW = stage.clientWidth || 900;
  }).observe(stage);

  let prev = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - prev) * 0.001);
    prev = now;
    if (!paused) angleOffset += dt * 0.42;

    const rx = Math.min(390, stageW * 0.36);
    const ry = 22;

    cards.forEach((card, i) => {
      const a = angleOffset + (i / cards.length) * Math.PI * 2;
      const x = Math.sin(a) * rx;
      const z = Math.cos(a); // -1 (back) to +1 (front)
      const y = -z * ry;
      const scale = 0.62 + (z + 1) * 0.24;
      const opacity = 0.45 + (z + 1) * 0.275;
      const blur = z < -0.2 ? Math.abs(z + 0.2) * 2.5 : 0;

      card.style.zIndex = String(Math.round((z + 1) * 10));
      card.style.opacity = String(opacity);
      card.style.filter = blur > 0.1 ? `blur(${blur.toFixed(1)}px)` : 'none';
      card.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    });
  }

  requestAnimationFrame(tick);
}
