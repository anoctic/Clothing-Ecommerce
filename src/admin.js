import {
  loadStoreConfig,
  saveStoreConfig,
  resetStoreConfig,
} from './data/storeConfig.js';

const AUTH_SESSION_KEY = 'shuny_admin_auth_v1';
const CREDS_KEY = 'shuny_admin_creds_v1';
const DEFAULT_CREDS = {
  username: 'shuny',
  // SHA-256 of default password
  passwordHash: '07b26f2d74607ed77801b4bc40d2de3cffc5576b7056272c03ed55784ce87a36',
};

function loadCreds() {
  try {
    const raw = localStorage.getItem(CREDS_KEY);
    if (!raw) return DEFAULT_CREDS;
    const parsed = JSON.parse(raw);
    return parsed.username && parsed.passwordHash ? parsed : DEFAULT_CREDS;
  } catch {
    return DEFAULT_CREDS;
  }
}

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text);
  const digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function isAuthenticated() {
  return sessionStorage.getItem(AUTH_SESSION_KEY) === '1';
}

let config = loadStoreConfig();
let activeTab = 'overview';
let toastMessage = '';
let loginError = '';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'lookbook', label: 'Lookbook (Summer Utsav)' },
  { id: 'collections', label: 'Top Collections' },
  { id: 'hangar', label: 'Hangar & Rails' },
  { id: 'racks', label: '3D Racks & Grids' },
  { id: 'brand', label: 'Brand, Banner & Footer' },
  { id: 'security', label: 'Security & Password' },
  { id: 'json', label: 'Import / Export JSON' },
];

const root = document.getElementById('admin-app');

function showToast(msg) {
  toastMessage = msg;
  render();
  setTimeout(() => {
    toastMessage = '';
    const el = document.querySelector('.toast-banner');
    if (el) el.remove();
  }, 3000);
}

function saveNow(msg = 'Saved! Changes are live on your Storefront.') {
  saveStoreConfig(config);
  showToast(msg);
}

function readFileAsDataUrl(file, cb) {
  const reader = new FileReader();
  reader.onload = () => cb(reader.result);
  reader.readAsDataURL(file);
}

function renderOverview() {
  return `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="label">Lookbook Posters</div>
        <div class="value">${config.lookbook.items.length}</div>
      </div>
      <div class="stat-card">
        <div class="label">Top Collections</div>
        <div class="value">${config.collections.length}</div>
      </div>
      <div class="stat-card">
        <div class="label">Hangar &amp; Rail Pieces</div>
        <div class="value">${config.hangarProducts.length}</div>
      </div>
      <div class="stat-card">
        <div class="label">3D Rack &amp; Grid Products</div>
        <div class="value">${config.rackProducts.length}</div>
      </div>
    </div>

    <div class="panel-card">
      <h2>How SHUNY Admin CMS Works</h2>
      <p style="font-size:14px;color:#4b5563;line-height:1.6;margin:0 0 12px;">
        Edit any product photo, price, discount badge, lookbook poster, or footer contact directly from the tabs on the left.
        You can add as many items as you want (4, 8, 12+) — every 3D section on the storefront automatically adapts.
      </p>
      <p style="font-size:13px;color:#6b7280;margin:0;">
        Changes are saved instantly in your browser (<code>localStorage</code>) and reflected immediately when you click <strong>View Live Storefront ↗</strong>.
        Use <strong>Import / Export JSON</strong> to back up or move your catalog.
      </p>
    </div>
  `;
}

function renderLookbookTab() {
  return `
    <div class="panel-card">
      <h2>Lookbook Header</h2>
      <div class="field-grid">
        <div class="field">
          <label>Heading</label>
          <input type="text" id="lb-heading" value="${config.lookbook.heading}" />
        </div>
        <div class="field">
          <label>Subtitle</label>
          <input type="text" id="lb-subtitle" value="${config.lookbook.subtitle}" />
        </div>
      </div>
      <div style="margin-top:14px;">
        <button type="button" class="btn btn-primary" id="save-lb-meta">Save Header</button>
        <button type="button" class="btn" id="add-lb-item">+ Add Look Poster</button>
      </div>
    </div>

    ${config.lookbook.items
      .map(
        (item, idx) => `
      <div class="item-editor-card">
        <div class="item-preview-box">
          <img src="${item.image}" alt="${item.title}" />
          <label class="upload-label">
            Upload Photo
            <input type="file" accept="image/*" data-upload-list="lookbook" data-idx="${idx}" />
          </label>
        </div>
        <div class="field-grid">
          <div class="field">
            <label>Label</label>
            <input type="text" value="${item.label}" data-list="lookbook" data-idx="${idx}" data-key="label" />
          </div>
          <div class="field">
            <label>Title</label>
            <input type="text" value="${item.title}" data-list="lookbook" data-idx="${idx}" data-key="title" />
          </div>
          <div class="field">
            <label>Price (Rs.)</label>
            <input type="number" value="${item.price}" data-list="lookbook" data-idx="${idx}" data-key="price" />
          </div>
          <div class="field">
            <label>Image Path / URL</label>
            <input type="text" value="${item.image}" data-list="lookbook" data-idx="${idx}" data-key="image" />
          </div>
          <div style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-danger" data-del-list="lookbook" data-idx="${idx}">Delete</button>
          </div>
        </div>
      </div>
    `
      )
      .join('')}
  `;
}

function renderCollectionsTab() {
  return `
    <div style="margin-bottom:16px;">
      <button type="button" class="btn btn-primary" id="add-col-item">+ Add Collection Category</button>
    </div>
    ${config.collections
      .map(
        (col, idx) => `
      <div class="item-editor-card">
        <div class="item-preview-box">
          <img src="${col.image}" alt="${col.title}" />
          <label class="upload-label">
            Upload Photo
            <input type="file" accept="image/*" data-upload-list="collections" data-idx="${idx}" />
          </label>
        </div>
        <div class="field-grid">
          <div class="field">
            <label>Category Name</label>
            <input type="text" value="${col.title}" data-list="collections" data-idx="${idx}" data-key="title" />
          </div>
          <div class="field">
            <label>Image Path / URL</label>
            <input type="text" value="${col.image}" data-list="collections" data-idx="${idx}" data-key="image" />
          </div>
          <div style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-danger" data-del-list="collections" data-idx="${idx}">Delete</button>
          </div>
        </div>
      </div>
    `
      )
      .join('')}
  `;
}

function renderHangarTab() {
  return `
    <div style="margin-bottom:16px;">
      <button type="button" class="btn btn-primary" id="add-hg-item">+ Add Hangar / Rail Garment</button>
    </div>
    ${config.hangarProducts
      .map(
        (p, idx) => `
      <div class="item-editor-card">
        <div class="item-preview-box">
          <img src="${p.image}" alt="${p.title}" />
          <label class="upload-label">
            Upload Front
            <input type="file" accept="image/*" data-upload-list="hangarProducts" data-idx="${idx}" />
          </label>
        </div>
        <div class="field-grid">
          <div class="field">
            <label>Title</label>
            <input type="text" value="${p.title}" data-list="hangarProducts" data-idx="${idx}" data-key="title" />
          </div>
          <div class="field">
            <label>Price (Rs.)</label>
            <input type="number" value="${p.price}" data-list="hangarProducts" data-idx="${idx}" data-key="price" />
          </div>
          <div class="field">
            <label>Compare At (Rs.)</label>
            <input type="number" value="${p.compareAt || ''}" data-list="hangarProducts" data-idx="${idx}" data-key="compareAt" />
          </div>
          <div class="field">
            <label>Tag Text</label>
            <input type="text" value="${p.tagText}" data-list="hangarProducts" data-idx="${idx}" data-key="tagText" />
          </div>
          <div class="field">
            <label>Category</label>
            <input type="text" value="${p.category}" data-list="hangarProducts" data-idx="${idx}" data-key="category" />
          </div>
          <div class="field">
            <label>Material</label>
            <input type="text" value="${p.material}" data-list="hangarProducts" data-idx="${idx}" data-key="material" />
          </div>
          <div class="field">
            <label>Image Path / URL</label>
            <input type="text" value="${p.image}" data-list="hangarProducts" data-idx="${idx}" data-key="image" />
          </div>
          <div class="field">
            <label>Hover Flip Image URL</label>
            <input type="text" value="${p.hoverImage || ''}" data-list="hangarProducts" data-idx="${idx}" data-key="hoverImage" />
          </div>
          <div style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-danger" data-del-list="hangarProducts" data-idx="${idx}">Delete</button>
          </div>
        </div>
      </div>
    `
      )
      .join('')}
  `;
}

function renderRacksTab() {
  return `
    <div style="margin-bottom:16px;">
      <button type="button" class="btn btn-primary" id="add-rk-item">+ Add 3D Rack / Grid Product</button>
    </div>
    ${config.rackProducts
      .map(
        (p, idx) => `
      <div class="item-editor-card">
        <div class="item-preview-box">
          <img src="${p.image}" alt="${p.title}" />
          <label class="upload-label">
            Upload Photo
            <input type="file" accept="image/*" data-upload-list="rackProducts" data-idx="${idx}" />
          </label>
        </div>
        <div class="field-grid">
          <div class="field">
            <label>Title</label>
            <input type="text" value="${p.title}" data-list="rackProducts" data-idx="${idx}" data-key="title" />
          </div>
          <div class="field">
            <label>Price (Rs.)</label>
            <input type="number" value="${p.price}" data-list="rackProducts" data-idx="${idx}" data-key="price" />
          </div>
          <div class="field">
            <label>Compare At (Rs.)</label>
            <input type="number" value="${p.compareAt || ''}" data-list="rackProducts" data-idx="${idx}" data-key="compareAt" />
          </div>
          <div class="field">
            <label>Discount Badge</label>
            <input type="text" value="${p.discount || ''}" data-list="rackProducts" data-idx="${idx}" data-key="discount" />
          </div>
          <div class="field">
            <label>Image Path / URL</label>
            <input type="text" value="${p.image}" data-list="rackProducts" data-idx="${idx}" data-key="image" />
          </div>
          <div class="field">
            <label>Description</label>
            <input type="text" value="${p.description}" data-list="rackProducts" data-idx="${idx}" data-key="description" />
          </div>
          <div style="display:flex;align-items:flex-end;">
            <button type="button" class="btn btn-danger" data-del-list="rackProducts" data-idx="${idx}">Delete</button>
          </div>
        </div>
      </div>
    `
      )
      .join('')}
  `;
}

function renderBrandTab() {
  const b = config.brand;
  return `
    <div class="panel-card">
      <h2>Store Brand, Announcements &amp; Footer</h2>
      <div class="field-grid">
        <div class="field">
          <label>Brand Name</label>
          <input type="text" id="b-name" value="${b.name}" />
        </div>
        <div class="field">
          <label>Phone</label>
          <input type="text" id="b-phone" value="${b.phone}" />
        </div>
        <div class="field">
          <label>Email</label>
          <input type="text" id="b-email" value="${b.email}" />
        </div>
        <div class="field">
          <label>Setup Line 1</label>
          <input type="text" id="b-setup1" value="${b.setupLine1}" />
        </div>
        <div class="field">
          <label>Copyright</label>
          <input type="text" id="b-copy" value="${b.copyright}" />
        </div>
        <div class="field">
          <label>Credit</label>
          <input type="text" id="b-credit" value="${b.credit}" />
        </div>
      </div>
      <div class="field" style="margin-top:14px;">
        <label>Announcements (one per line)</label>
        <textarea id="b-ann" rows="4">${(b.announcements || []).join('\n')}</textarea>
      </div>
      <div style="margin-top:14px;">
        <button type="button" class="btn btn-primary" id="save-brand-btn">Save Brand Settings</button>
      </div>
    </div>
  `;
}

function renderSecurityTab() {
  const creds = loadCreds();
  return `
    <div class="panel-card">
      <h2>Admin Login Credentials</h2>
      <p style="font-size:13px;color:#6b7280;margin:0 0 16px;">
        Update the username and password required to access <code>/shuny-admin</code>.
      </p>
      <div class="field-grid">
        <div class="field">
          <label>Admin Username</label>
          <input type="text" id="sec-user" value="${creds.username}" />
        </div>
        <div class="field">
          <label>New Password</label>
          <input type="password" id="sec-pass" placeholder="Enter new password" />
        </div>
        <div class="field">
          <label>Confirm New Password</label>
          <input type="password" id="sec-pass2" placeholder="Confirm password" />
        </div>
      </div>
      <div style="margin-top:14px;">
        <button type="button" class="btn btn-primary" id="save-sec-btn">Update Credentials</button>
      </div>
    </div>
  `;
}

function renderJsonTab() {
  return `
    <div class="panel-card">
      <h2>Import / Export Store Config JSON</h2>
      <div class="field">
        <label>Current Configuration JSON</label>
        <textarea id="json-box" rows="14" style="font-family:'JetBrains Mono',monospace;font-size:12px;">${JSON.stringify(config, null, 2)}</textarea>
      </div>
      <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="btn btn-primary" id="apply-json-btn">Apply JSON</button>
        <button type="button" class="btn" id="download-json-btn">Download store-config.json</button>
      </div>
    </div>
  `;
}

function renderLoginScreen() {
  root.innerHTML = `
    <div class="admin-login-screen">
      <div class="admin-login-card">
        <h1>SHUNY Admin Login</h1>
        <p class="admin-login-sub">Enter your admin credentials to manage the storefront.</p>
        ${loginError ? `<div class="admin-login-error">${loginError}</div>` : ''}
        <form class="admin-login-form" id="admin-login-form">
          <div class="field">
            <label for="login-username">Username</label>
            <input type="text" id="login-username" autocomplete="username" placeholder="Enter username" required />
          </div>
          <div class="field">
            <label for="login-password">Password</label>
            <input type="password" id="login-password" autocomplete="current-password" placeholder="Enter password" required />
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;padding:11px;">Sign In</button>
        </form>
        <a href="/" class="admin-login-back">← Back to Storefront</a>
      </div>
    </div>
  `;

  root.querySelector('#admin-login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const u = root.querySelector('#login-username').value.trim();
    const p = root.querySelector('#login-password').value;
    const creds = loadCreds();
    const hash = await sha256Hex(p);
    if (u === creds.username && hash === creds.passwordHash) {
      loginError = '';
      sessionStorage.setItem(AUTH_SESSION_KEY, '1');
      render();
    } else {
      loginError = 'Invalid username or password.';
      renderLoginScreen();
    }
  });
}

function render() {
  if (!isAuthenticated()) {
    renderLoginScreen();
    return;
  }

  const tabBody = {
    overview: renderOverview,
    lookbook: renderLookbookTab,
    collections: renderCollectionsTab,
    hangar: renderHangarTab,
    racks: renderRacksTab,
    brand: renderBrandTab,
    security: renderSecurityTab,
    json: renderJsonTab,
  }[activeTab]();

  root.innerHTML = `
    <div class="admin-shell">
      <aside class="admin-sidebar">
        <div class="admin-brand">
          SHUNY ADMIN
          <span>3D Storefront CMS</span>
        </div>
        ${TABS.map(
          (t) =>
            `<button type="button" class="admin-tab-btn ${activeTab === t.id ? 'is-active' : ''}" data-tab="${t.id}">${t.label}</button>`
        ).join('')}
        <div class="admin-sidebar-footer">
          <a href="/" class="admin-store-link">View Live Storefront ↗</a>
          <button type="button" class="btn" id="admin-logout-btn" style="background:#27272a;color:#fff;border-color:#3f3f46;">Logout</button>
          <button type="button" class="btn btn-danger" id="reset-all-btn">Reset to Defaults</button>
        </div>
      </aside>

      <main class="admin-main">
        <div class="admin-topbar">
          <h1>${TABS.find((t) => t.id === activeTab).label}</h1>
          <div class="admin-actions">
            <button type="button" class="btn btn-primary" id="save-all-btn">Save All Changes</button>
          </div>
        </div>
        ${toastMessage ? `<div class="toast-banner">${toastMessage}</div>` : ''}
        ${tabBody}
      </main>
    </div>
  `;

  root.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      render();
    });
  });

  root.querySelector('#admin-logout-btn').addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_SESSION_KEY);
    loginError = '';
    render();
  });

  root.querySelector('#save-all-btn').addEventListener('click', () => saveNow());
  root.querySelector('#reset-all-btn').addEventListener('click', () => {
    if (confirm('Reset all storefront products, photos, and settings to defaults?')) {
      config = resetStoreConfig();
      showToast('Reset to default catalog.');
    }
  });

  // Generic list field bindings
  root.querySelectorAll('[data-list]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const listName = inp.dataset.list;
      const idx = Number(inp.dataset.idx);
      const key = inp.dataset.key;
      const arr = listName === 'lookbook' ? config.lookbook.items : config[listName];
      arr[idx][key] = inp.type === 'number' ? Number(inp.value) : inp.value;
      saveStoreConfig(config);
    });
  });

  // Delete item
  root.querySelectorAll('[data-del-list]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const listName = btn.dataset.delList;
      const idx = Number(btn.dataset.idx);
      const arr = listName === 'lookbook' ? config.lookbook.items : config[listName];
      arr.splice(idx, 1);
      saveNow('Item deleted.');
    });
  });

  // File upload -> base64 DataURL
  root.querySelectorAll('[data-upload-list]').forEach((inp) => {
    inp.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const listName = inp.dataset.uploadList;
      const idx = Number(inp.dataset.idx);
      readFileAsDataUrl(file, (dataUrl) => {
        const arr = listName === 'lookbook' ? config.lookbook.items : config[listName];
        arr[idx].image = dataUrl;
        saveNow('Photo uploaded & saved!');
      });
    });
  });

  // Tab-specific buttons
  root.querySelector('#save-lb-meta')?.addEventListener('click', () => {
    config.lookbook.heading = root.querySelector('#lb-heading').value;
    config.lookbook.subtitle = root.querySelector('#lb-subtitle').value;
    saveNow('Lookbook header saved!');
  });

  root.querySelector('#add-lb-item')?.addEventListener('click', () => {
    const n = config.lookbook.items.length + 1;
    config.lookbook.items.push({
      id: `look-${Date.now()}`,
      label: `LOOK ${n}`,
      title: `New Look ${n}`,
      image: '/assets/lookbook/look-spider.png',
      price: 799,
    });
    saveNow('Added new lookbook poster!');
  });

  root.querySelector('#add-col-item')?.addEventListener('click', () => {
    config.collections.push({
      id: `col-${Date.now()}`,
      title: 'New Collection',
      image: '/assets/hangar/garment-1.webp',
    });
    saveNow('Added new collection!');
  });

  root.querySelector('#add-hg-item')?.addEventListener('click', () => {
    const n = config.hangarProducts.length + 1;
    config.hangarProducts.push({
      id: `hg-${Date.now()}`,
      code: `${String(n).padStart(2, '0')} / ${String(n).padStart(2, '0')}`,
      category: 'STREETWEAR',
      title: `New Garment ${n}`,
      price: 699,
      compareAt: 1299,
      material: '100% ORGANIC COTTON',
      image: '/assets/hangar/garment-3.webp',
      hoverImage: '/assets/hangar/garment-5.webp',
      tagText: 'Rs. 699',
    });
    saveNow('Added new Hangar/Rail garment!');
  });

  root.querySelector('#add-rk-item')?.addEventListener('click', () => {
    const n = config.rackProducts.length + 1;
    config.rackProducts.push({
      id: `rk-${Date.now()}`,
      title: `New Rack Hoodie ${n}`,
      price: 799,
      compareAt: 1499,
      discount: '-47%',
      image: '/assets/rack/hoodie-b11.png',
      colors: ['#111111', '#374151'],
      sizes: ['S', 'M', 'L', 'XL'],
      description: 'Heavyweight 420 GSM cotton fleece.',
    });
    saveNow('Added new 3D Rack product!');
  });

  root.querySelector('#save-brand-btn')?.addEventListener('click', () => {
    config.brand.name = root.querySelector('#b-name').value;
    config.brand.phone = root.querySelector('#b-phone').value;
    config.brand.email = root.querySelector('#b-email').value;
    config.brand.setupLine1 = root.querySelector('#b-setup1').value;
    config.brand.copyright = root.querySelector('#b-copy').value;
    config.brand.credit = root.querySelector('#b-credit').value;
    config.brand.announcements = root
      .querySelector('#b-ann')
      .value.split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    saveNow('Brand & footer settings saved!');
  });

  root.querySelector('#apply-json-btn')?.addEventListener('click', () => {
    try {
      const parsed = JSON.parse(root.querySelector('#json-box').value);
      config = parsed;
      saveNow('JSON configuration imported & saved!');
    } catch {
      alert('Invalid JSON format.');
    }
  });

  root.querySelector('#save-sec-btn')?.addEventListener('click', async () => {
    const newUser = root.querySelector('#sec-user').value.trim();
    const p1 = root.querySelector('#sec-pass').value;
    const p2 = root.querySelector('#sec-pass2').value;
    if (!newUser) {
      alert('Username cannot be empty.');
      return;
    }
    if (p1 && p1 !== p2) {
      alert('Passwords do not match.');
      return;
    }
    const prev = loadCreds();
    const nextHash = p1 ? await sha256Hex(p1) : prev.passwordHash;
    localStorage.setItem(CREDS_KEY, JSON.stringify({ username: newUser, passwordHash: nextHash }));
    showToast('Admin credentials updated!');
  });

  root.querySelector('#download-json-btn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'shuny-store-config.json';
    a.click();
  });
}

render();
