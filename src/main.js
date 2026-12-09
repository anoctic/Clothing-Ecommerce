import { STORE_CONFIG, HANGAR_PRODUCTS, RACK_PRODUCTS } from './data/products.js';
import { mountLookbook } from './components/lookbook.js';
import { mountTopCollections } from './components/topCollections.js';
import { mountCurvedRail } from './components/curvedRail.js';
import { mountHangarStudio } from './scenes/hangarStudio.js';
import { mountEllipticalRail } from './components/ellipticalRail.js';
import { mountChromeRail } from './components/chromeRail.js';
import { mountProductGrid } from './components/productGrid.js';
import { mountRack3D } from './scenes/rack3d.js';

const SHUNY_LOGO_SVG = `
<svg class="brand-logo-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" aria-hidden="true">
  <rect width="1200" height="800" fill="transparent" />
  <g fill="#121212">
    <path d="M 272 52 C 276 88, 294 102, 330 102 L 620 100 C 710 99, 770 86, 815 70 L 792 42 L 966 74 L 842 162 L 856 122 C 785 110, 705 109, 620 109 L 330 110 C 294 110, 276 126, 272 184 L 265 184 L 265 52 Z" />
    <path d="M 822 68 L 938 77 L 866 130 L 875 104 L 818 98 L 852 84 Z" fill="#ffffff" />
    <path d="M 294 184 C 288 214, 276 226, 265 226 C 248 202, 224 185, 192 185 C 142 185, 114 222, 114 268 C 114 326, 168 358, 232 396 C 304 438, 356 482, 356 566 C 356 664, 282 732, 184 732 C 102 732, 54 676, 54 606 C 54 542, 102 496, 162 496 C 216 496, 256 534, 256 584 C 256 626, 224 658, 182 658 C 148 658, 124 634, 124 602 C 124 574, 144 554, 172 554 C 194 554, 210 570, 210 590 C 210 608, 196 622, 178 622 C 162 622, 150 610, 150 594 C 150 582, 158 572, 170 572 C 178 572, 184 578, 184 586 C 184 592, 180 596, 174 596 C 170 596, 166 592, 166 588 C 166 586, 168 584, 170 584 C 171 584, 172 585, 172 586 L 176 586 C 176 582, 173 580, 170 580 C 165 580, 162 584, 162 588 C 162 595, 167 600, 174 600 C 182 600, 188 594, 188 586 C 188 575, 180 568, 170 568 C 155 568, 145 579, 145 594 C 145 613, 159 627, 178 627 C 200 627, 216 610, 216 590 C 216 566, 197 548, 172 548 C 140 548, 118 571, 118 602 C 118 638, 145 664, 182 664 C 228 664, 263 629, 263 584 C 263 529, 219 489, 162 489 C 97 489, 46 539, 46 606 C 46 681, 98 739, 184 739 C 266 739, 322 680, 322 594 C 322 522, 268 480, 198 438 C 128 396, 78 360, 78 286 C 78 220, 124 176, 190 176 C 228 176, 256 194, 274 216 C 282 216, 288 202, 294 184 Z" />
    <circle cx="176" cy="590" r="26" />
    <path d="M 344 182 L 480 182 L 480 190 L 444 190 L 444 476 L 534 476 L 534 294 L 494 294 L 494 286 L 630 286 L 630 294 L 594 294 L 594 726 L 630 726 L 630 734 L 494 734 L 494 726 L 534 726 L 534 485 L 444 485 L 444 726 L 480 726 L 480 734 L 344 734 L 344 726 L 384 726 L 384 190 L 344 190 Z" />
    <path d="M 588 182 L 696 182 L 856 616 L 856 346 C 856 312, 836 294, 804 294 L 804 286 L 852 286 C 864 298, 868 318, 868 352 L 868 734 L 848 734 L 664 234 L 664 606 C 664 684, 636 738, 594 738 C 562 738, 540 714, 536 672 L 548 672 C 552 706, 570 724, 596 724 C 632 724, 654 676, 654 602 L 654 240 C 654 206, 632 190, 588 190 Z" />
    <path d="M 692 414 L 700 434 L 700 606 C 700 688, 662 742, 608 742 C 578 742, 554 726, 542 698 L 552 694 C 562 718, 582 730, 606 730 C 654 730, 692 680, 692 602 Z" />
    <path d="M 796 182 L 950 182 L 950 190 L 908 190 L 992 436 L 1084 190 L 1034 190 L 1034 182 L 1146 182 L 1146 190 L 1102 190 L 998 468 L 998 726 L 1054 726 L 1054 734 L 922 734 L 922 726 L 964 726 L 964 472 L 850 190 L 796 190 Z" />
  </g>
</svg>`;

const b = STORE_CONFIG.brand;
const announcements = b.announcements?.length
  ? b.announcements
  : ['New Year sale discount off 50% · Shop Sale'];
let annIdx = 0;

const app = document.getElementById('app');

app.innerHTML = `
  <div class="announcement-bar">
    <div class="announcement-left">
      <button type="button" id="ann-prev" aria-label="Previous announcement">‹</button>
      <button type="button" id="ann-next" aria-label="Next announcement">›</button>
      <span id="ann-text">${announcements[0]}</span>
    </div>
    <a href="#site-footer" class="announcement-contact">Contact</a>
  </div>

  <header class="site-header">
    <div class="header-left">
      <button type="button" class="icon-btn mobile-only-btn" id="open-menu-btn" aria-label="Open Navigation Menu" aria-expanded="false">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      </button>

      <nav class="desktop-nav" aria-label="Primary Navigation">
        <a href="#top">Home</a>
        <a href="#trending-mount">Trending</a>
        <a href="#best-selling-mount">Best Selling</a>
        <a href="#hangar-mount">All products</a>
        <a href="./admin.html" class="desktop-admin-pill">Admin</a>
      </nav>
    </div>

    <a href="#top" class="brand-logo-link" aria-label="${b.name} Home">
      ${SHUNY_LOGO_SVG}
    </a>

    <div class="header-right">
      <div class="header-search-wrap" id="header-search-wrap">
        <span class="search-icon">🔍</span>
        <input type="text" id="header-search-input" placeholder="I'm looking for..." aria-label="Search products" />
        <div class="search-dropdown" id="search-dropdown">
          <div class="search-dropdown-title">Trending Search</div>
          <div class="search-chips">
            <button type="button" data-q="hoodie">hoodie</button>
            <button type="button" data-q="sweatshirt">sweatshirt</button>
            <button type="button" data-q="spider">spider</button>
          </div>
          <div class="search-results" id="search-results"></div>
        </div>
      </div>

      <a href="./admin.html" class="header-admin-link" title="Admin Dashboard">Admin</a>

      <button type="button" class="icon-btn" id="open-cart-btn" aria-label="Open Cart">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9">
          <path d="M6 7h12l1 13H5L6 7z" />
          <path d="M9 7a3 3 0 0 1 6 0" />
        </svg>
        <span class="cart-badge" id="cart-badge">0</span>
      </button>
    </div>
  </header>

  <main id="top">
    <div id="lookbook-mount"></div>
    <div id="collections-mount"></div>
    <div id="curved-rail-mount"></div>
    <div id="hangar-mount"></div>
    <div id="elliptical-rail-mount"></div>
    <div id="chrome-rail-mount"></div>
    <div id="best-selling-mount"></div>
    <div id="circular-rack-mount"></div>

    <div class="marquee-band" aria-hidden="true">
      <div class="marquee-track">
        <span>${b.name} · DIWALI SALE DISCOUNT OFF 50%</span>
        <span>·</span>
        <span>SIGN UP FOR 10% OFF YOUR FIRST ORDER</span>
        <span>·</span>
        <span>FREE SHIPPING ABOVE ₹499.00</span>
        <span>·</span>
        <span>${b.name} · DIWALI SALE DISCOUNT OFF 50%</span>
        <span>·</span>
        <span>SIGN UP FOR 10% OFF YOUR FIRST ORDER</span>
        <span>·</span>
        <span>FREE SHIPPING ABOVE ₹499.00</span>
      </div>
    </div>

    <div id="linear-rack-mount"></div>
    <div id="trending-mount"></div>
  </main>

  <section class="prefooter-section" aria-label="Store Highlights">
    <h2 class="prefooter-title">Hello! Everyone</h2>
    <div class="prefooter-grid">
      <div class="prefooter-item">
        <svg class="prefooter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="m3.3 7 8.7 5 8.7-5" />
          <path d="M12 22V12" />
        </svg>
        <h3>Free Shipping</h3>
        <p>Free shipping on all India order or order above ₹499.00</p>
      </div>

      <div class="prefooter-item">
        <svg class="prefooter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          <path d="M8 10h.01" />
          <path d="M12 10h.01" />
          <path d="M16 10h.01" />
        </svg>
        <h3>Support Online</h3>
        <p>We support customers 24/7, send questions we will solve for you immediately.</p>
      </div>

      <div class="prefooter-item">
        <svg class="prefooter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
          <path d="M12 2 15.09 4.26 19 4.62 19.62 8.5 22 11.5 19.62 14.5 19 18.38 15.09 18.74 12 21 8.91 18.74 5 18.38 4.38 14.5 2 11.5 4.38 8.5 5 4.62 8.91 4.26Z" />
          <path d="m9 11.5 2 2 4-4" />
        </svg>
        <h3>7 DAYS RETURN</h3>
        <p>Simply return it within 7 days for an exchange, please make sure the items are in undamaged condition.</p>
      </div>

      <div class="prefooter-item">
        <svg class="prefooter-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <line x1="2" y1="10" x2="22" y2="10" />
          <path d="M6 15h4" />
        </svg>
        <h3>100% PAYMENT SECURE</h3>
        <p>We ensure secure payment with Gpay and Paytm</p>
      </div>
    </div>
  </section>

  <footer class="site-footer" id="site-footer">
    <div class="footer-top-grid">
      <div class="footer-col-help">
        <h4>Help Customers</h4>
        <p class="footer-lead">
          Find a location nearest you to reduce shipping costs and make shopping easier.
          <a href="#top" class="footer-inline-link">Show on google maps.</a>
        </p>
        <p class="footer-contact-line">${b.phone}</p>
        <p class="footer-contact-line">${b.email}</p>

        <div class="footer-socials" aria-label="Social Media">
          <a href="#top" class="social-circle" aria-label="Facebook">f</a>
          <a href="#top" class="social-circle" aria-label="Instagram">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="5" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          </a>
          <a href="#top" class="social-circle" aria-label="TikTok">♪</a>
          <a href="#top" class="social-circle" aria-label="YouTube">▶</a>
          <a href="#top" class="social-circle" aria-label="Pinterest">P</a>
        </div>
      </div>

      <div class="footer-col-newsletter">
        <h4>Sign Up to Newsletter</h4>
        <p class="footer-lead">
          Sign up for 10% off your first purchase and free shipping. Updates information on Sales and Offers.
        </p>

        <form class="newsletter-form" id="newsletter-form">
          <input
            type="email"
            id="newsletter-email"
            placeholder="Enter your email..."
            aria-label="Enter your email"
            required
          />
          <button type="submit">Sign Up</button>
        </form>
        <p class="newsletter-status" id="newsletter-status" aria-live="polite"></p>

        <p class="footer-legal">
          ***By entering the e-mail you accept the
          <a href="#top" class="footer-inline-link">terms and conditions</a> and the
          <a href="#top" class="footer-inline-link">privacy policy.</a>
        </p>
      </div>
    </div>

    <div class="footer-mid-grid">
      <div>
        <h4>Policy</h4>
        <ul class="footer-links-list">
          <li><a href="#top">Privacy Policy</a></li>
          <li><a href="#top">Refund Policy</a></li>
          <li><a href="#top">Terms of Service</a></li>
          <li><a href="./admin.html">Admin CMS Dashboard</a></li>
        </ul>
      </div>
      <div>
        <h4>${b.name} 3D Studio</h4>
        <p>${b.studioLine1}</p>
        <p>${b.studioLine2}</p>
      </div>
      <div>
        <h4>Setup &amp; Support</h4>
        <p>${b.setupLine1}</p>
        <p>${b.setupLine2}</p>
      </div>
    </div>

    <div class="footer-bottom">
      <span>${b.copyright}</span>
      <span>${b.credit}</span>
    </div>

    <button type="button" class="back-to-top-btn" id="back-to-top-btn" aria-label="Back to top">
      ^
    </button>
  </footer>

  <div id="nav-drawer-mount"></div>
  <div id="cart-drawer-mount"></div>
`;

// Announcement rotator
const annText = document.getElementById('ann-text');
const setAnn = (delta) => {
  annIdx = (annIdx + delta + announcements.length) % announcements.length;
  annText.textContent = announcements[annIdx];
};
document.getElementById('ann-prev').addEventListener('click', () => setAnn(-1));
document.getElementById('ann-next').addEventListener('click', () => setAnn(1));
setInterval(() => setAnn(1), 4500);

// Live Search Dropdown
const searchInput = document.getElementById('header-search-input');
const searchWrap = document.getElementById('header-search-wrap');
const searchResults = document.getElementById('search-results');
const allSearchable = [...HANGAR_PRODUCTS, ...RACK_PRODUCTS];

function renderSearch(q) {
  const term = q.trim().toLowerCase();
  if (!term) {
    searchResults.innerHTML = '';
    return;
  }
  const matches = allSearchable.filter((p) => p.title.toLowerCase().includes(term)).slice(0, 4);
  searchResults.innerHTML = matches.length
    ? matches
        .map(
          (m) => `
      <div class="search-result-row" data-sid="${m.id}">
        <img src="${m.image}" alt="${m.title}" />
        <div>
          <div style="font-weight:600;font-size:12px;">${m.title}</div>
          <div style="font-size:11px;color:#71717a;">Rs. ${m.price}.00</div>
        </div>
      </div>`
        )
        .join('')
    : '<div style="font-size:12px;color:#71717a;padding:6px 0;">No matching products</div>';

  searchResults.querySelectorAll('.search-result-row').forEach((row) => {
    row.addEventListener('click', () => {
      const prod = allSearchable.find((x) => x.id === row.dataset.sid);
      if (prod) {
        addToCart({
          id: prod.id,
          title: prod.title,
          price: prod.price,
          image: prod.image,
          qty: 1,
          variant: 'Quick Search',
        });
        searchWrap.classList.remove('is-open');
      }
    });
  });
}

searchInput.addEventListener('focus', () => searchWrap.classList.add('is-open'));
searchInput.addEventListener('input', (e) => renderSearch(e.target.value));
document.querySelectorAll('.search-chips button').forEach((btn) => {
  btn.addEventListener('click', () => {
    searchInput.value = btn.dataset.q;
    renderSearch(btn.dataset.q);
  });
});
document.addEventListener('click', (e) => {
  if (!searchWrap.contains(e.target)) searchWrap.classList.remove('is-open');
});

let cart = [];
let cartOpen = false;
let menuOpen = false;

const badgeEl = document.getElementById('cart-badge');
const cartMount = document.getElementById('cart-drawer-mount');
const navMount = document.getElementById('nav-drawer-mount');
const openMenuBtn = document.getElementById('open-menu-btn');

const NAV_LINKS = [
  { label: 'Summer Utsav 2027', sub: '3D Runway Lookbook', target: '#lookbook-mount' },
  { label: 'Top Collections', sub: 'Category Showcase', target: '#collections-mount' },
  { label: 'Curved Collection Rail', sub: 'New Collection · Streetwear', target: '#curved-rail-mount' },
  { label: '3D Hangar Studio', sub: 'Walk-in Archive Rail', target: '#hangar-mount' },
  { label: 'Best Selling', sub: 'Top Sales This Week', target: '#best-selling-mount' },
  { label: 'Circular 3D Rack', sub: '360° Interactive Rack', target: '#circular-rack-mount' },
  { label: 'Linear 3D Rack', sub: 'Full Rail Showcase', target: '#linear-rack-mount' },
];

function renderNavDrawer() {
  openMenuBtn.setAttribute('aria-expanded', String(menuOpen));
  if (!menuOpen) {
    navMount.innerHTML = '';
    return;
  }

  navMount.innerHTML = `
    <div class="nav-backdrop">
      <aside class="nav-drawer" aria-label="Site Navigation">
        <div class="nav-drawer-header">
          <div style="display:flex;align-items:center;gap:10px;">
            ${SHUNY_LOGO_SVG}
          </div>
          <button type="button" class="icon-btn" id="close-menu-btn" aria-label="Close Menu">✕</button>
        </div>

        <nav class="nav-links-list">
          ${NAV_LINKS.map(
            (link) => `
              <button type="button" class="nav-link-item" data-target="${link.target}">
                <span class="nav-link-title">${link.label}</span>
                <span class="nav-link-sub">${link.sub}</span>
              </button>
            `
          ).join('')}
          <a href="./admin.html" class="nav-link-item" style="text-decoration:none;border-color:#111111;">
            <span class="nav-link-title">Admin Dashboard CMS</span>
            <span class="nav-link-sub">Edit Prices, Photos &amp; Products</span>
          </a>
        </nav>

        <div class="nav-drawer-footer">
          <button type="button" class="nav-bag-btn" id="nav-open-bag">
            Open Shopping Bag (${cart.reduce((s, i) => s + i.qty, 0)})
          </button>
          <p class="nav-contact">${b.email} · ${b.phone}</p>
        </div>
      </aside>
    </div>
  `;

  navMount.querySelector('.nav-backdrop').addEventListener('click', (e) => {
    if (e.target.classList.contains('nav-backdrop')) {
      menuOpen = false;
      renderNavDrawer();
    }
  });
  navMount.querySelector('#close-menu-btn').addEventListener('click', () => {
    menuOpen = false;
    renderNavDrawer();
  });
  navMount.querySelectorAll('button.nav-link-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetEl = document.querySelector(btn.dataset.target);
      menuOpen = false;
      renderNavDrawer();
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });
  navMount.querySelector('#nav-open-bag').addEventListener('click', () => {
    menuOpen = false;
    renderNavDrawer();
    cartOpen = true;
    renderCart();
  });
}

function renderCart() {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  badgeEl.textContent = String(totalCount);

  if (!cartOpen) {
    cartMount.innerHTML = '';
    return;
  }

  cartMount.innerHTML = `
    <div class="cart-backdrop">
      <aside class="cart-drawer" aria-label="Shopping Bag">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="margin:0;color:#111111;">Your Bag (${totalCount})</h3>
          <button type="button" class="icon-btn" id="close-cart-btn" aria-label="Close Cart">✕</button>
        </div>

        <div class="cart-items">
          ${
            cart.length === 0
              ? '<p style="color:#71717a;font-size:14px;">Your bag is empty. Click any garment on the 3D Hangar or Racks to add items.</p>'
              : cart
                  .map(
                    (item, idx) => `
                  <div class="cart-item">
                    <img src="${item.image}" alt="${item.title}" />
                    <div style="flex:1;">
                      <div style="font-weight:600;color:#111111;font-size:14px;">${item.title}</div>
                      <div style="font-size:12px;color:#71717a;">${item.variant}</div>
                      <div style="font-size:13px;font-weight:600;margin-top:4px;color:#111111;">Rs. ${item.price}.00</div>
                    </div>
                    <div style="display:flex;align-items:center;gap:6px;">
                      <button type="button" data-cidx="${idx}" data-delta="-1" style="width:26px;height:26px;border:1px solid #d4d4d8;background:#fff;">−</button>
                      <span style="font-size:13px;min-width:16px;text-align:center;">${item.qty}</span>
                      <button type="button" data-cidx="${idx}" data-delta="1" style="width:26px;height:26px;border:1px solid #d4d4d8;background:#fff;">+</button>
                    </div>
                  </div>
                `
                  )
                  .join('')
          }
        </div>

        <div style="border-top:1px solid #ebebeb;padding-top:14px;">
          <div style="display:flex;justify-content:space-between;font-weight:700;color:#111111;margin-bottom:12px;">
            <span>Subtotal</span>
            <span>Rs. ${subtotal.toLocaleString('en-IN')}.00</span>
          </div>
          <button
            type="button"
            id="checkout-btn"
            ${cart.length === 0 ? 'disabled' : ''}
            style="width:100%;padding:13px;background:${cart.length === 0 ? '#d4d4d8' : '#111111'};color:#fff;border:none;border-radius:6px;font-weight:700;"
          >
            Checkout
          </button>
        </div>
      </aside>
    </div>
  `;

  cartMount.querySelector('.cart-backdrop').addEventListener('click', (e) => {
    if (e.target.classList.contains('cart-backdrop')) {
      cartOpen = false;
      renderCart();
    }
  });
  cartMount.querySelector('#close-cart-btn').addEventListener('click', () => {
    cartOpen = false;
    renderCart();
  });
  cartMount.querySelectorAll('[data-cidx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.cidx);
      const delta = Number(btn.dataset.delta);
      cart = cart
        .map((item, i) => (i === idx ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0);
      renderCart();
    });
  });
  cartMount.querySelector('#checkout-btn').addEventListener('click', () => {
    alert(`${b.name} Demo Checkout: ${totalCount} item(s) — Rs. ${subtotal.toLocaleString('en-IN')}.00`);
  });
}

function addToCart(item) {
  const idx = cart.findIndex((x) => x.id === item.id && x.variant === item.variant);
  if (idx >= 0) {
    cart[idx] = { ...cart[idx], qty: cart[idx].qty + item.qty };
  } else {
    cart.push(item);
  }
  cartOpen = true;
  renderCart();
}

openMenuBtn.addEventListener('click', () => {
  menuOpen = !menuOpen;
  renderNavDrawer();
});

document.getElementById('open-cart-btn').addEventListener('click', () => {
  cartOpen = true;
  renderCart();
});

document.getElementById('back-to-top-btn').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('newsletter-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('newsletter-email');
  const status = document.getElementById('newsletter-status');
  if (input.value.trim()) {
    status.textContent = `Subscribed ${input.value.trim()} — 10% off code: SHUNY10`;
    input.value = '';
  }
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (menuOpen) {
      menuOpen = false;
      renderNavDrawer();
    }
    if (cartOpen) {
      cartOpen = false;
      renderCart();
    }
  }
});

// Mount all sections in exact inspiration order
mountLookbook(document.getElementById('lookbook-mount'), addToCart);
mountTopCollections(document.getElementById('collections-mount'));
mountCurvedRail(document.getElementById('curved-rail-mount'), (p) =>
  addToCart({
    id: p.id,
    title: p.title,
    price: p.price,
    image: p.image,
    qty: 1,
    variant: 'Rail Drop',
  })
);
mountHangarStudio(document.getElementById('hangar-mount'), addToCart);
mountEllipticalRail(document.getElementById('elliptical-rail-mount'), (p) =>
  addToCart({
    id: p.id,
    title: p.title,
    price: p.price,
    image: p.image,
    qty: 1,
    variant: 'Orbital Rail',
  })
);
mountChromeRail(document.getElementById('chrome-rail-mount'), (p) =>
  addToCart({
    id: p.id,
    title: p.title,
    price: p.price,
    image: p.image,
    qty: 1,
    variant: 'Chrome Rail',
  })
);
mountProductGrid(
  document.getElementById('best-selling-mount'),
  {
    title: 'Best Selling',
    subtitle: 'Top sales this week',
    products: RACK_PRODUCTS,
  },
  addToCart
);
mountRack3D(
  document.getElementById('circular-rack-mount'),
  { shape: 'circular', title: 'Rack' },
  addToCart
);
mountRack3D(
  document.getElementById('linear-rack-mount'),
  { shape: 'linear', title: 'Rack' },
  addToCart
);
mountProductGrid(
  document.getElementById('trending-mount'),
  {
    title: 'Trending Cloth',
    subtitle: 'Top view in this 3 Days',
    products: [...HANGAR_PRODUCTS.slice(0, 3).map((h) => ({ ...h, discount: '-50%', colors: ['#111111', '#d4d4d8'] })), ...RACK_PRODUCTS.slice(0, 2)],
  },
  addToCart
);
