import { LOOKBOOK_ITEMS, RACK_PRODUCTS, STORE_CONFIG } from '../data/products.js';

const SLOT_COUNT = 7;
const HALF_SLOTS = Math.floor(SLOT_COUNT / 2);

function mod(n, m) {
  return ((n % m) + m) % m;
}

export function mountLookbook(rootEl, onAddToCart) {
  const items = LOOKBOOK_ITEMS.length > 0 ? LOOKBOOK_ITEMS : [
    { id: 'look-1', label: 'LOOK 1', title: 'Featured Look', image: './assets/lookbook/look-spider.png', price: 649 },
  ];

  let stageWidth = 900;
  let scrollPos = 0;
  let targetScrollPos = 0;
  let autoPlay = true;
  let isHovering = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragMoved = 0;
  let lastActiveMod = -1;

  let targetPointer = { x: 0, y: 0 };
  let currentPointer = { x: 0, y: 0 };

  const sidebarItems = [...RACK_PRODUCTS, ...RACK_PRODUCTS].slice(0, 8);

  rootEl.innerHTML = `
    <section class="lookbook-split" aria-label="Runway Lookbook">
      <div class="lookbook-main">
        <div class="lookbook-header">
          <div>
            <h1 class="lookbook-title">${STORE_CONFIG.lookbook.heading}</h1>
            <p class="lookbook-subtitle">${STORE_CONFIG.lookbook.subtitle}</p>
          </div>
          <button type="button" class="lookbook-autoplay-btn" aria-label="Toggle runway autoplay">PAUSE</button>
        </div>

        <div class="lookbook-stage"></div>

        <div class="lookbook-footer">
          <div>
            <div class="lookbook-nav-row">
              <p class="lookbook-active-label"></p>
              <button type="button" class="lookbook-arrow-btn" data-dir="-1" aria-label="Previous look">←</button>
              <button type="button" class="lookbook-arrow-btn" data-dir="1" aria-label="Next look">→</button>
            </div>
            <button type="button" class="lookbook-cta"></button>
          </div>
          <div class="lookbook-dots"></div>
        </div>
      </div>

      <aside class="lookbook-sidebar" aria-label="Pieces in this look">
        <div class="lookbook-sidebar-track">
          ${sidebarItems
            .map(
              (p, idx) => `
              <div class="sidebar-piece-card" data-sidx="${idx}">
                <div class="sidebar-piece-thumb">
                  <img src="${p.image}" alt="${p.title}" loading="lazy" />
                </div>
                <div class="sidebar-piece-info">
                  <div class="sidebar-piece-title">${p.title}</div>
                  <div class="sidebar-piece-row">
                    <span>Rs. ${p.price}.00</span>
                    <button type="button" class="sidebar-plus-btn" data-add-idx="${idx}" aria-label="Add ${p.title}">+</button>
                  </div>
                </div>
              </div>
            `
            )
            .join('')}
        </div>
      </aside>
    </section>
  `;

  const stage = rootEl.querySelector('.lookbook-stage');
  const activeLabel = rootEl.querySelector('.lookbook-active-label');
  const ctaBtn = rootEl.querySelector('.lookbook-cta');
  const dotsWrap = rootEl.querySelector('.lookbook-dots');
  const autoplayBtn = rootEl.querySelector('.lookbook-autoplay-btn');

  rootEl.querySelectorAll('.sidebar-plus-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const p = sidebarItems[Number(btn.dataset.addIdx)];
      onAddToCart({
        id: p.id,
        title: p.title,
        price: p.price,
        image: p.image,
        qty: 1,
        variant: 'Size M',
      });
    });
  });

  rootEl.querySelectorAll('.lookbook-arrow-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      targetScrollPos = Math.round(targetScrollPos) + Number(btn.dataset.dir);
    });
  });

  const slotCards = Array.from({ length: SLOT_COUNT }, () => {
    const card = document.createElement('div');
    card.className = 'rw-card';
    const img = document.createElement('img');
    img.draggable = false;
    card.appendChild(img);
    card.dataset.slotIndex = '0';
    card.addEventListener('click', () => {
      if (dragMoved > 8) return;
      targetScrollPos = Number(card.dataset.slotIndex);
    });
    stage.appendChild(card);
    return { card, img, lastItemIdx: -1 };
  });

  const dots = items.map((item, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'lookbook-dot';
    dot.textContent = item.label || `LOOK ${idx + 1}`;
    dot.addEventListener('click', () => {
      const baseRound = Math.round(targetScrollPos);
      const currentMod = mod(baseRound, items.length);
      let delta = idx - currentMod;
      if (delta < -items.length / 2) delta += items.length;
      if (delta > items.length / 2) delta -= items.length;
      targetScrollPos = baseRound + (delta === 0 ? items.length : delta);
    });
    dotsWrap.appendChild(dot);
    return dot;
  });

  function updateCaption(activeMod) {
    if (activeMod === lastActiveMod) return;
    lastActiveMod = activeMod;
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === activeMod));
    const activeLook = items[activeMod];
    activeLabel.textContent = activeLook.label || `LOOK ${activeMod + 1}`;
    ctaBtn.textContent = `SHOP THE LOOK · RS. ${activeLook.price}`;
  }

  autoplayBtn.addEventListener('click', () => {
    autoPlay = !autoPlay;
    autoplayBtn.textContent = autoPlay ? 'PAUSE' : 'PLAY';
  });

  ctaBtn.addEventListener('click', () => {
    const activeMod = mod(Math.round(scrollPos), items.length);
    const activeLook = items[activeMod];
    onAddToCart({
      id: activeLook.id,
      title: activeLook.title,
      price: activeLook.price,
      image: activeLook.image,
      qty: 1,
      variant: 'Standard Fit',
    });
  });

  new ResizeObserver(() => {
    stageWidth = stage.clientWidth || 900;
  }).observe(stage);

  stage.addEventListener('pointerenter', () => {
    isHovering = true;
  });
  stage.addEventListener('pointerleave', () => {
    isHovering = false;
    isDragging = false;
    targetPointer = { x: 0, y: 0 };
  });

  stage.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragMoved = 0;
  });

  window.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    if (
      e.clientX >= rect.left &&
      e.clientX <= rect.right &&
      e.clientY >= rect.top &&
      e.clientY <= rect.bottom
    ) {
      targetPointer = {
        x: ((e.clientX - rect.left) / rect.width - 0.5) * 20,
        y: ((e.clientY - rect.top) / rect.height - 0.5) * 10,
      };
    }

    if (isDragging) {
      const dx = e.clientX - dragStartX;
      dragStartX = e.clientX;
      dragMoved += Math.abs(dx);
      targetScrollPos -= dx / Math.max(140, stageWidth * 0.22);
    }
  });

  window.addEventListener('pointerup', () => {
    if (!isDragging) return;
    isDragging = false;
    setTimeout(() => {
      dragMoved = 0;
    }, 30);
  });

  stage.addEventListener(
    'wheel',
    (e) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (delta !== 0) {
        e.preventDefault();
        targetScrollPos += delta * 0.0032;
      }
    },
    { passive: false }
  );

  let prevNow = performance.now();
  function tick(now) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (now - prevNow) * 0.001);
    prevNow = now;

    if (autoPlay && !isDragging && !isHovering) {
      targetScrollPos += dt * 0.36;
    }

    scrollPos += (targetScrollPos - scrollPos) * 0.085;
    currentPointer.x += (targetPointer.x - currentPointer.x) * 0.08;
    currentPointer.y += (targetPointer.y - currentPointer.y) * 0.08;

    const centerSlot = Math.round(scrollPos);
    updateCaption(mod(centerSlot, items.length));

    const isMobile = stageWidth < 600;
    const stepX = isMobile ? stageWidth * 0.28 : Math.min(185, stageWidth * 0.19);
    const activeShift = isMobile ? stageWidth * 0.08 : Math.min(95, stageWidth * 0.08);

    slotCards.forEach((slotObj, i) => {
      const slotIndex = centerSlot + (i - HALF_SLOTS);
      const itemIdx = mod(slotIndex, items.length);
      const item = items[itemIdx];

      if (slotObj.lastItemIdx !== itemIdx) {
        slotObj.lastItemIdx = itemIdx;
        slotObj.img.src = item.image;
        slotObj.img.alt = item.title;
        slotObj.card.title = item.title;
      }
      slotObj.card.dataset.slotIndex = String(slotIndex);

      const offset = slotIndex - scrollPos;
      const abs = Math.abs(offset);

      const tx = offset * stepX + activeShift - currentPointer.x * (1 + abs * 0.3);
      const ty = abs * 6 - currentPointer.y * (0.5 + abs * 0.18);
      const rotY = offset * -8 - currentPointer.x * 0.2;
      const scale = Math.max(isMobile ? 0.42 : 0.38, 1 - abs * 0.19);
      const blur = abs < 0.18 ? 0 : Math.min(10, abs * 3.8);
      const opacity = abs > 2.6 ? Math.max(0, 1 - (abs - 2.6) * 1.8) : Math.max(0.28, 1 - abs * 0.24);

      slotObj.card.style.zIndex = String(20 - Math.round(abs * 4));
      slotObj.card.style.opacity = String(opacity);
      slotObj.card.style.filter = `blur(${blur.toFixed(2)}px)`;
      slotObj.card.style.transform = `translate3d(${tx}px, ${ty}px, ${-abs * 145}px) rotateY(${rotY}deg) scale(${scale})`;
    });
  }

  requestAnimationFrame(tick);
}
