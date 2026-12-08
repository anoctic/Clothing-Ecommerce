import * as THREE from 'three';
import { RACK_PRODUCTS } from '../data/products.js';

export function mountRack3D(rootEl, { shape = 'circular', title = 'Rack' }, onAddToCart) {
  rootEl.innerHTML = `
    <section class="rack3d-section" aria-label="${title}">
      <div class="rack3d-header">
        <h2>${title}</h2>
        <p>Swipe to rotate the rack and tap any piece to view sizes and add to cart.</p>
      </div>
      <canvas class="rack3d-canvas"></canvas>
      <div class="rack3d-hud">
        <button type="button" data-step="1" aria-label="Previous item">←</button>
        <span class="rack3d-hud-label">Drag to rotate · Tap item to shop</span>
        <button type="button" data-toggle-rotate="1" aria-label="Toggle auto-rotate">▮▮</button>
        <button type="button" data-step="-1" aria-label="Next item">→</button>
      </div>
      <div class="rack3d-drawer-mount"></div>
    </section>
  `;

  const container = rootEl.querySelector('.rack3d-section');
  const canvas = rootEl.querySelector('.rack3d-canvas');
  const drawerMount = rootEl.querySelector('.rack3d-drawer-mount');
  const rotateBtn = rootEl.querySelector('[data-toggle-rotate]');

  const state = {
    autoRotate: true,
    rotY: 0,
    targetRotY: 0,
    panX: 0,
    targetPanX: 0,
    hoveredIdx: null,
    isDragging: false,
    dragStartX: 0,
    dragMoved: 0,
    pointerNdc: new THREE.Vector2(99, 99),
    selectedProduct: null,
    selectedColor: 0,
    selectedSize: 'M',
    qty: 1,
  };

  function renderDrawer() {
    const p = state.selectedProduct;
    if (!p) {
      drawerMount.innerHTML = '';
      return;
    }

    drawerMount.innerHTML = `
      <aside class="rack3d-drawer" aria-label="Quick Shop">
        <button type="button" class="rack3d-drawer-close" aria-label="Close drawer">✕</button>
        <img src="${p.image}" alt="${p.title}" class="rack3d-drawer-img" />
        <div>
          <h3 style="margin:0 0 4px;font-size:18px;">${p.title}</h3>
          <p style="margin:0;font-size:15px;font-weight:700;">
            Rs. ${p.price}.00
            <span style="color:#9ca3af;text-decoration:line-through;font-weight:400;font-size:13px;margin-left:6px;">
              Rs. ${p.compareAt}.00
            </span>
          </p>
        </div>
        <p style="margin:0;font-size:12px;color:#9ca3af;line-height:1.45;">${p.description}</p>
        <div>
          <div style="font-size:11px;color:#9ca3af;margin-bottom:6px;">COLOR</div>
          <div class="rack3d-swatches">
            ${p.colors
              .map(
                (hex, i) =>
                  `<button type="button" class="rack3d-color-dot ${state.selectedColor === i ? 'is-active' : ''}" data-color="${i}" style="background:${hex};"></button>`
              )
              .join('')}
          </div>
        </div>
        <div>
          <div style="font-size:11px;color:#9ca3af;margin-bottom:6px;">SIZE</div>
          <div class="rack3d-sizes">
            ${p.sizes
              .map(
                (sz) =>
                  `<button type="button" class="rack3d-size-btn ${state.selectedSize === sz ? 'is-active' : ''}" data-size="${sz}">${sz}</button>`
              )
              .join('')}
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:10px;">
          <span style="font-size:11px;color:#9ca3af;">QTY</span>
          <button type="button" class="rack3d-size-btn" data-qty="-1">−</button>
          <span style="min-width:20px;text-align:center;font-weight:600;">${state.qty}</span>
          <button type="button" class="rack3d-size-btn" data-qty="1">+</button>
        </div>
        <button type="button" class="rack3d-add-btn">
          Add to Cart · Rs. ${(p.price * state.qty).toLocaleString('en-IN')}.00
        </button>
      </aside>
    `;

    drawerMount.querySelector('.rack3d-drawer-close').addEventListener('click', () => {
      state.selectedProduct = null;
      renderDrawer();
    });
    drawerMount.querySelectorAll('[data-color]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedColor = Number(b.dataset.color);
        renderDrawer();
      });
    });
    drawerMount.querySelectorAll('[data-size]').forEach((b) => {
      b.addEventListener('click', () => {
        state.selectedSize = b.dataset.size;
        renderDrawer();
      });
    });
    drawerMount.querySelectorAll('[data-qty]').forEach((b) => {
      b.addEventListener('click', () => {
        state.qty = Math.max(1, state.qty + Number(b.dataset.qty));
        renderDrawer();
      });
    });
    drawerMount.querySelector('.rack3d-add-btn').addEventListener('click', () => {
      onAddToCart({
        id: `${p.id}-${state.selectedSize}`,
        title: p.title,
        price: p.price,
        image: p.image,
        qty: state.qty,
        variant: `Size ${state.selectedSize}`,
      });
      state.selectedProduct = null;
      renderDrawer();
    });
  }

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    50
  );
  camera.position.set(0, 1.35, shape === 'circular' ? 6.4 : 6.0);
  camera.lookAt(0, 0.25, 0);

  scene.add(new THREE.AmbientLight('#ffffff', 1.4));
  const topSpot = new THREE.DirectionalLight('#ffffff', 1.35);
  topSpot.position.set(0, 6, 4);
  scene.add(topSpot);
  const fillLight = new THREE.DirectionalLight('#9ca3af', 0.6);
  fillLight.position.set(-4, 2, -3);
  scene.add(fillLight);

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(4.4, 64),
    new THREE.MeshStandardMaterial({ color: '#1c2028', roughness: 0.72, metalness: 0.15 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.45;
  scene.add(floor);

  const metalMat = new THREE.MeshStandardMaterial({
    color: '#d0d5dd',
    metalness: 0.88,
    roughness: 0.22,
  });
  const hangerDarkMat = new THREE.MeshStandardMaterial({
    color: '#1d2026',
    roughness: 0.5,
    metalness: 0.2,
  });

  const rackGroup = new THREE.Group();
  scene.add(rackGroup);
  const itemPlanes = [];
  const loader = new THREE.TextureLoader();

  if (shape === 'circular') {
    const radius = 2.25;
    const torus = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.045, 16, 72), metalMat);
    torus.rotation.x = Math.PI / 2;
    torus.position.y = 1.48;
    rackGroup.add(torus);

    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, radius * 2, 12),
        metalMat
      );
      spoke.rotation.z = Math.PI / 2;
      spoke.rotation.y = (i * Math.PI) / 4;
      spoke.position.y = 1.48;
      rackGroup.add(spoke);
    }

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.95, 20), metalMat);
    pole.position.y = 0.02;
    rackGroup.add(pole);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.72, 0.08, 36), metalMat);
    base.position.y = -1.41;
    rackGroup.add(base);

    RACK_PRODUCTS.forEach((product, idx) => {
      const angle = (idx / RACK_PRODUCTS.length) * Math.PI * 2;
      const slot = new THREE.Group();
      slot.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
      slot.rotation.y = angle;

      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), metalMat);
      hook.position.y = 1.36;
      slot.add(hook);

      const leftV = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.45, 8), hangerDarkMat);
      leftV.position.set(-0.18, 1.18, 0);
      leftV.rotation.z = 1.15;
      slot.add(leftV);

      const rightV = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.45, 8), hangerDarkMat);
      rightV.position.set(0.18, 1.18, 0);
      rightV.rotation.z = -1.15;
      slot.add(rightV);

      const tex = loader.load(product.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.32, 1.68),
        new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.75 })
      );
      plane.position.y = 0.25;
      plane.userData = { index: idx };
      slot.add(plane);

      itemPlanes.push(plane);
      rackGroup.add(slot);
    });
  } else {
    const spacing = 1.65;
    const totalW = (RACK_PRODUCTS.length - 1) * spacing + 1.4;
    const topBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.042, 0.042, totalW, 18),
      metalMat
    );
    topBar.rotation.z = Math.PI / 2;
    topBar.position.y = 1.48;
    rackGroup.add(topBar);

    [-totalW / 2, totalW / 2].forEach((xPos) => {
      const upright = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.95, 16), metalMat);
      upright.position.set(xPos, 0.02, 0);
      rackGroup.add(upright);

      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.06, 0.9), metalMat);
      foot.position.set(xPos, -1.42, 0);
      rackGroup.add(foot);
    });

    RACK_PRODUCTS.forEach((product, idx) => {
      const x = idx * spacing - ((RACK_PRODUCTS.length - 1) * spacing) / 2;
      const slot = new THREE.Group();
      slot.position.set(x, 0, 0);

      const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 8), metalMat);
      hook.position.y = 1.36;
      slot.add(hook);

      const leftV = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.45, 8), hangerDarkMat);
      leftV.position.set(-0.18, 1.18, 0);
      leftV.rotation.z = 1.15;
      slot.add(leftV);

      const rightV = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.45, 8), hangerDarkMat);
      rightV.position.set(0.18, 1.18, 0);
      rightV.rotation.z = -1.15;
      slot.add(rightV);

      const tex = loader.load(product.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      const plane = new THREE.Mesh(
        new THREE.PlaneGeometry(1.36, 1.7),
        new THREE.MeshStandardMaterial({ map: tex, side: THREE.DoubleSide, roughness: 0.75 })
      );
      plane.position.y = 0.25;
      plane.userData = { index: idx };
      slot.add(plane);

      itemPlanes.push(plane);
      rackGroup.add(slot);
    });
  }

  const updateSize = () => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  updateSize();
  new ResizeObserver(updateSize).observe(container);

  rootEl.querySelectorAll('[data-step]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = Number(btn.dataset.step);
      if (shape === 'circular') {
        state.targetRotY += (dir * Math.PI * 2) / RACK_PRODUCTS.length;
      } else {
        state.targetPanX = THREE.MathUtils.clamp(state.targetPanX + dir * 1.65, -4.5, 4.5);
      }
    });
  });

  rotateBtn.addEventListener('click', () => {
    state.autoRotate = !state.autoRotate;
    rotateBtn.textContent = state.autoRotate ? '▮▮' : '▶';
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

    if (state.isDragging) {
      const dx = e.clientX - state.dragStartX;
      state.dragStartX = e.clientX;
      state.dragMoved += Math.abs(dx);
      if (shape === 'circular') {
        state.targetRotY += dx * 0.008;
      } else {
        state.targetPanX = THREE.MathUtils.clamp(state.targetPanX + dx * 0.012, -4.5, 4.5);
      }
    }
  });

  window.addEventListener('pointerup', () => {
    const wasClick = state.dragMoved < 6;
    state.isDragging = false;
    if (wasClick && state.hoveredIdx !== null) {
      const product = RACK_PRODUCTS[state.hoveredIdx];
      state.selectedProduct = product;
      state.selectedColor = 0;
      state.selectedSize = product.sizes[1] || 'M';
      state.qty = 1;
      renderDrawer();
    }
  });

  const raycaster = new THREE.Raycaster();
  let linearDir = 1;

  function animate() {
    requestAnimationFrame(animate);
    if (state.autoRotate && !state.isDragging) {
      if (shape === 'circular') {
        state.targetRotY += 0.0035;
      } else {
        state.targetPanX += 0.008 * linearDir;
        if (state.targetPanX > 3.8 || state.targetPanX < -3.8) linearDir *= -1;
      }
    }

    if (shape === 'circular') {
      state.rotY = THREE.MathUtils.lerp(state.rotY, state.targetRotY, 0.1);
      rackGroup.rotation.y = state.rotY;
    } else {
      state.panX = THREE.MathUtils.lerp(state.panX, state.targetPanX, 0.1);
      rackGroup.position.x = state.panX;
    }

    raycaster.setFromCamera(state.pointerNdc, camera);
    const hits = raycaster.intersectObjects(itemPlanes, false);
    const hitIdx = hits.length > 0 ? hits[0].object.userData.index : null;
    if (hitIdx !== state.hoveredIdx) {
      state.hoveredIdx = hitIdx;
      canvas.classList.toggle('is-hovering', hitIdx !== null);
    }

    itemPlanes.forEach((plane, idx) => {
      const targetS = state.hoveredIdx === idx ? 1.07 : 1;
      plane.scale.setScalar(THREE.MathUtils.lerp(plane.scale.x, targetS, 0.14));
    });

    renderer.render(scene, camera);
  }

  animate();
}
