import * as THREE from 'three';
import { HANGAR_PRODUCTS } from '../data/products.js';

const SPACING = 2.35;

export function mountHangarStudio(rootEl, onAddToCart) {
  rootEl.innerHTML = `
    <section class="hg-outer" aria-label="3D Hangar Studio">
      <div class="hg-pin">
        <canvas class="hg-canvas" aria-label="A studio with a rail of garments" role="img"></canvas>
        <div class="hg-grain" aria-hidden="true"></div>

        <div class="hg-intro">
          <span class="hg-intro-kicker">THREE.JS R185 · STUDIO HANGAR</span>
          <h2 class="hg-intro-title">SHUNY ARCHIVE RAIL</h2>
          <span class="hg-intro-sub">Scroll to walk in · Click any garment to inspect</span>
        </div>

        <div class="hg-tags-layer"></div>

        <div class="hg-rail-hud">
          <button type="button" data-dir="1" aria-label="Slide rail left">←</button>
          <span>DRAG OR TAP GARMENT</span>
          <button type="button" data-dir="-1" aria-label="Slide rail right">→</button>
        </div>

        <div class="hg-signal-bar" aria-hidden="true"></div>
        <aside class="hg-panel" aria-label="Garment Details"></aside>
      </div>
    </section>
  `;

  const outer = rootEl.querySelector('.hg-outer');
  const pin = rootEl.querySelector('.hg-pin');
  const canvas = rootEl.querySelector('.hg-canvas');
  const tagsLayer = rootEl.querySelector('.hg-tags-layer');
  const hud = rootEl.querySelector('.hg-rail-hud');
  const signalBar = rootEl.querySelector('.hg-signal-bar');
  const panel = rootEl.querySelector('.hg-panel');

  const tagEls = HANGAR_PRODUCTS.map((p) => {
    const el = document.createElement('div');
    el.className = 'hg-price-tag';
    el.textContent = p.tagText;
    el.style.opacity = '0';
    tagsLayer.appendChild(el);
    return el;
  });

  const state = {
    scrollProgress: 0,
    railOffset: 0,
    targetRailOffset: 0,
    selectedIdx: null,
    face: 0,
    qty: 1,
    hoveredIdx: null,
    isDragging: false,
    dragStartX: 0,
    dragMoved: 0,
    pointerNdc: new THREE.Vector2(99, 99),
  };

  function renderPanel() {
    if (state.selectedIdx === null) {
      pin.classList.remove('is-open');
      hud.classList.remove('is-hidden');
      signalBar.style.display = 'block';
      panel.innerHTML = '';
      return;
    }

    const p = HANGAR_PRODUCTS[state.selectedIdx];
    pin.classList.add('is-open');
    hud.classList.add('is-hidden');
    signalBar.style.display = 'none';

    panel.innerHTML = `
      <div class="hg-panel-top">
        <button type="button" class="hg-back-btn">← BACK TO THE RAIL</button>
        <div class="hg-face-controls">
          ${['Front', 'Side', 'Back']
            .map(
              (label, idx) =>
                `<button type="button" class="hg-face-btn ${state.face === idx ? 'is-active' : ''}" data-face="${idx}">${label}</button>`
            )
            .join('')}
        </div>
      </div>

      <div class="hg-panel-bottom">
        <div class="hg-meta-row">
          <div>
            <span class="hg-code">${p.code}</span>
            <span class="hg-cat">${p.category}</span>
          </div>
          <span class="hg-material">${p.material}</span>
        </div>
        <h3 class="hg-title">${p.title}</h3>
        <div class="hg-price-line">
          <div>
            <span class="hg-price-now">Rs. ${p.price}.00</span>
            <span class="hg-price-was">Rs. ${p.compareAt}.00</span>
          </div>
        </div>
        <div class="hg-actions-row">
          <div class="hg-qty-box">
            <button type="button" data-qty="-1">−</button>
            <span>${state.qty}</span>
            <button type="button" data-qty="1">+</button>
          </div>
          <button type="button" class="hg-add-btn">
            <span>Add to bag</span>
            <span>Rs. ${(p.price * state.qty).toLocaleString('en-IN')}.00</span>
          </button>
        </div>
      </div>
    `;

    panel.querySelector('.hg-back-btn').addEventListener('click', () => {
      state.selectedIdx = null;
      state.face = 0;
      renderPanel();
    });

    panel.querySelectorAll('.hg-face-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.face = Number(btn.dataset.face);
        renderPanel();
      });
    });

    panel.querySelectorAll('[data-qty]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.qty = Math.max(1, state.qty + Number(btn.dataset.qty));
        renderPanel();
      });
    });

    panel.querySelector('.hg-add-btn').addEventListener('click', () => {
      onAddToCart({
        id: p.id,
        title: p.title,
        price: p.price,
        image: p.image,
        qty: state.qty,
        variant: 'Studio Fit',
      });
    });
  }

  // Three.js Scene
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#c6c9cd', 6.5, 19);

  const camera = new THREE.PerspectiveCamera(38, pin.clientWidth / pin.clientHeight, 0.1, 40);
  camera.position.set(0, 0.15, 7.6);

  scene.add(new THREE.AmbientLight('#ffffff', 1.55));
  const keyLight = new THREE.DirectionalLight('#ffffff', 1.15);
  keyLight.position.set(2.5, 4.5, 5);
  scene.add(keyLight);
  const rimLight = new THREE.DirectionalLight('#e5e7eb', 0.65);
  rimLight.position.set(-4, 2, -3);
  scene.add(rimLight);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 24),
    new THREE.MeshStandardMaterial({ color: '#d6d8db', roughness: 0.92, metalness: 0.02 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.05;
  scene.add(floor);

  const railGroup = new THREE.Group();
  scene.add(railGroup);

  const barMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 28, 24),
    new THREE.MeshStandardMaterial({ color: '#d8dce0', metalness: 0.85, roughness: 0.22 })
  );
  barMesh.rotation.z = Math.PI / 2;
  barMesh.position.y = 1.62;
  railGroup.add(barMesh);

  const woodMat = new THREE.MeshStandardMaterial({ color: '#7c5338', roughness: 0.65 });
  const hookMat = new THREE.MeshStandardMaterial({ color: '#9ca3af', metalness: 0.9, roughness: 0.25 });
  const loader = new THREE.TextureLoader();

  const garmentMeshes = [];
  const garmentGroups = [];
  const totalWidth = (HANGAR_PRODUCTS.length - 1) * SPACING;

  HANGAR_PRODUCTS.forEach((product, idx) => {
    const group = new THREE.Group();
    const baseX = idx * SPACING - totalWidth / 2;
    group.position.set(baseX, 0, 0);
    group.userData = { index: idx, baseX };

    const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.24, 10), hookMat);
    hook.position.y = 1.5;
    group.add(hook);

    const leftArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 10), woodMat);
    leftArm.position.set(-0.24, 1.3, 0);
    leftArm.rotation.z = 1.2;
    group.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.56, 10), woodMat);
    rightArm.position.set(0.24, 1.3, 0);
    rightArm.rotation.z = -1.2;
    group.add(rightArm);

    const texture = loader.load(product.image);
    texture.colorSpace = THREE.SRGBColorSpace;
    const plane = new THREE.Mesh(
      new THREE.PlaneGeometry(2.05, 2.75),
      new THREE.MeshStandardMaterial({
        map: texture,
        transparent: true,
        alphaTest: 0.08,
        side: THREE.DoubleSide,
        roughness: 0.78,
        metalness: 0.02,
      })
    );
    plane.position.y = -0.05;
    plane.userData = { index: idx };
    group.add(plane);

    garmentMeshes.push(plane);
    garmentGroups.push(group);
    railGroup.add(group);
  });

  const onScroll = () => {
    const rect = outer.getBoundingClientRect();
    const scrollable = Math.max(1, outer.offsetHeight - window.innerHeight);
    const p = Math.min(1, Math.max(0, -rect.top / scrollable));
    state.scrollProgress = p;
    outer.style.setProperty('--p', p.toFixed(4));
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const updateSize = () => {
    const w = pin.clientWidth;
    const h = pin.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  updateSize();
  new ResizeObserver(updateSize).observe(pin);

  hud.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const maxOff = totalWidth / 2;
      state.targetRailOffset = THREE.MathUtils.clamp(
        state.targetRailOffset + Number(btn.dataset.dir) * SPACING,
        -maxOff,
        maxOff
      );
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    state.isDragging = true;
    state.dragStartX = e.clientX;
    state.dragMoved = 0;
  });

  window.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    state.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    state.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    if (state.isDragging && state.selectedIdx === null) {
      const dx = e.clientX - state.dragStartX;
      state.dragStartX = e.clientX;
      state.dragMoved += Math.abs(dx);
      const maxOff = totalWidth / 2;
      state.targetRailOffset = THREE.MathUtils.clamp(
        state.targetRailOffset + dx * 0.0085,
        -maxOff,
        maxOff
      );
    }
  });

  window.addEventListener('pointerup', () => {
    const wasClick = state.dragMoved < 6;
    state.isDragging = false;
    if (wasClick && state.hoveredIdx !== null) {
      state.selectedIdx = state.hoveredIdx;
      state.face = 0;
      state.qty = 1;
      state.targetRailOffset = -garmentGroups[state.hoveredIdx].userData.baseX;
      renderPanel();
    }
  });

  const raycaster = new THREE.Raycaster();
  const projVec = new THREE.Vector3();
  const clock = new THREE.Clock();
  const faceAngles = [0, Math.PI * 0.42, Math.PI];

  function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    const walkZ = THREE.MathUtils.lerp(8.8, 5.4, Math.min(1, state.scrollProgress * 2.2));
    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      state.selectedIdx !== null ? 4.35 : walkZ,
      0.08
    );
    camera.position.y = THREE.MathUtils.lerp(
      camera.position.y,
      state.selectedIdx !== null ? 0.06 : 0.18,
      0.08
    );

    state.railOffset = THREE.MathUtils.lerp(state.railOffset, state.targetRailOffset, 0.1);
    railGroup.position.x = state.railOffset;

    raycaster.setFromCamera(state.pointerNdc, camera);
    const hits = raycaster.intersectObjects(garmentMeshes, false);
    const hitIdx = hits.length > 0 ? hits[0].object.userData.index : null;
    if (hitIdx !== state.hoveredIdx) {
      state.hoveredIdx = hitIdx;
      canvas.classList.toggle('is-hovering', hitIdx !== null);
    }

    const w = pin.clientWidth;
    const h = pin.clientHeight;

    garmentGroups.forEach((group, idx) => {
      const isSelected = state.selectedIdx === idx;
      const isHovered = state.hoveredIdx === idx && state.selectedIdx === null;
      const targetRotY = isSelected
        ? faceAngles[state.face]
        : isHovered
          ? Math.sin(t * 2.4) * 0.12
          : Math.sin(t * 0.9 + idx) * 0.025;
      group.rotation.y = THREE.MathUtils.lerp(group.rotation.y, targetRotY, 0.1);
      group.scale.setScalar(THREE.MathUtils.lerp(group.scale.x, isHovered ? 1.04 : 1, 0.12));

      const mat = garmentMeshes[idx].material;
      mat.opacity = THREE.MathUtils.lerp(mat.opacity, state.selectedIdx === null || isSelected ? 1 : 0.18, 0.1);

      const tagEl = tagEls[idx];
      if (state.selectedIdx !== null || state.scrollProgress < 0.08) {
        tagEl.style.opacity = '0';
      } else {
        projVec.set(group.userData.baseX + state.railOffset - 0.62, 1.38, 0.1);
        projVec.project(camera);
        const sx = (projVec.x * 0.5 + 0.5) * w;
        const sy = (-projVec.y * 0.5 + 0.5) * h;
        const visible = projVec.z < 1 && sx > -40 && sx < w + 40;
        tagEl.style.opacity = visible ? '1' : '0';
        tagEl.style.left = `${sx}px`;
        tagEl.style.top = `${sy}px`;
      }
    });

    renderer.render(scene, camera);
  }

  animate();
}
