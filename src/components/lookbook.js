import { LOOKBOOK_ITEMS } from '../data/products.js';

const SLOT_COUNT = 7; // -3 .. +3 around current center slot for seamless infinite scroll
const HALF_SLOTS = Math.floor(SLOT_COUNT / 2);

function mod(n, m) {
  return ((n % m) + m) % m;
}

export function mountLookbook(rootEl, onAddToCart) {
  let stageWidth = 1000;
  let scrollPos = 2; // unbounded float: -Infinity .. +Infinity
  let targetScrollPos = 2;
  let autoPlay = true;
  let isHovering = false;
  let isDragging = false;
  let dragStartX = 0;
  let dragMoved = 0;
  let lastActiveMod = -1;

  let targetPointer = { x: 0, y: 0 };
  let currentPointer = { x: 0, y: 0 };

  rootEl.innerHTML = `
    <section class="lookbook-section" aria-label="Runway Lookbook">
      <div class="lookbook-header">
        <h1 class="lookbook-title">SUMMER UTSAV 2027</h1>
        <button type="button" class="lookbook-autoplay-btn" aria-label="Toggle runway autoplay">PAUSE RUNWAY</button>
      </div>
      <div class="lookbook-stage"></div>
      <div class="lookbook-footer">
        <div>
          <p class="lookbook-active-label"></p>
          <button type="button" class="lookbook-cta"></button>
        </div>
        <div class="lookbook-dots"></div>
      </div>
    </section>
  `;

  const stage = rootEl.querySelector('.lookbook-stage');
  const activeLabel = rootEl.querySelector('.lookbook-active-label');
  const ctaBtn = rootEl.querySelector('.lookbook-cta');
  const dotsWrap = rootEl.querySelector('.lookbook-dots');
  const autoplayBtn = rootEl.querySelector('.lookbook-autoplay-btn');

  // Create 7 pooled virtualized card elements so the runway loops infinitely without snapping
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

  const dots = LOOKBOOK_ITEMS.map((item, idx) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'lookbook-dot';
    dot.textContent = item.label;
    dot.addEventListener('click', () => {
      // Find nearest infinite slot matching idx so it always glides forward/shortest path
      const baseRound = Math.round(targetScrollPos);
      const currentMod = mod(baseRound, LOOKBOOK_ITEMS.length);
      let delta = idx - currentMod;
      if (delta < -LOOKBOOK_ITEMS.length / 2) delta += LOOKBOOK_ITEMS.length;
      if (delta > LOOKBOOK_ITEMS.length / 2) delta -= LOOKBOOK_ITEMS.length;
      targetScrollPos = baseRound + (delta === 0 ? LOOKBOOK_ITEMS.length : delta);
    });
    dotsWrap.appendChild(dot);
    return dot;
  });

  function updateCaption(activeMod) {
    if (activeMod === lastActiveMod) return;
    lastActiveMod = activeMod;
    dots.forEach((d, idx) => d.classList.toggle('is-active', idx === activeMod));
    const activeLook = LOOKBOOK_ITEMS[activeMod];
    activeLabel.textContent = `${activeLook.label} — ${activeLook.title}`;
    ctaBtn.textContent = `SHOP THE LOOK · RS. ${activeLook.price}`;
  }

  autoplayBtn.addEventListener('click', () => {
    autoPlay = !autoPlay;
    autoplayBtn.textContent = autoPlay ? 'PAUSE RUNWAY' : 'PLAY RUNWAY';
  });

  ctaBtn.addEventListener('click', () => {
    const activeMod = mod(Math.round(scrollPos), LOOKBOOK_ITEMS.length);
    const activeLook = LOOKBOOK_ITEMS[activeMod];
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
    stageWidth = stage.clientWidth || 1000;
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

  // Infinite horizontal / Shift+wheel conveyor on stage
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

    // Continuous infinite glide when autoplay is on and user isn't dragging/hovering
    if (autoPlay && !isDragging && !isHovering) {
      targetScrollPos += dt * 0.34;
    }

    scrollPos += (targetScrollPos - scrollPos) * 0.085;
    currentPointer.x += (targetPointer.x - currentPointer.x) * 0.08;
    currentPointer.y += (targetPointer.y - currentPointer.y) * 0.08;

    const centerSlot = Math.round(scrollPos);
    updateCaption(mod(centerSlot, LOOKBOOK_ITEMS.length));

    const isMobile = stageWidth < 640;
    const stepX = isMobile ? stageWidth * 0.27 : Math.min(195, stageWidth * 0.175);
    const activeShift = isMobile ? stageWidth * 0.12 : Math.min(115, stageWidth * 0.09);

    slotCards.forEach((slotObj, i) => {
      const slotIndex = centerSlot + (i - HALF_SLOTS);
      const itemIdx = mod(slotIndex, LOOKBOOK_ITEMS.length);
      const item = LOOKBOOK_ITEMS[itemIdx];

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
      const rotY = offset * -6 - currentPointer.x * 0.2;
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
