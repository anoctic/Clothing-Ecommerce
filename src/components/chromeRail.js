import { HANGAR_PRODUCTS } from '../data/products.js';

export function mountChromeRail(rootEl, onSelectProduct) {
  const items = [...HANGAR_PRODUCTS, ...HANGAR_PRODUCTS];

  rootEl.innerHTML = `
    <section class="chrome-rail-section" aria-label="Linear Clothing Rail Showcase">
      <p class="curved-rail-heading">
        NEW COLLECTION <span>| PREMIUM STREETWEAR</span>
      </p>
      <div class="chrome-rail-stage">
        <div class="chrome-bar-wrap" aria-hidden="true">
          <div class="chrome-end-cap left"></div>
          <div class="chrome-bar"></div>
          <div class="chrome-end-cap right"></div>
        </div>
        <div class="chrome-rail-track"></div>
      </div>
      <div class="chrome-cta-wrap">
        <a href="#best-selling-mount" class="chrome-shop-btn">Shop the Collection →</a>
      </div>
    </section>
  `;

  const track = rootEl.querySelector('.chrome-rail-track');
  items.forEach((item) => {
    const card = document.createElement('div');
    card.className = 'rail-garment-card';
    card.setAttribute('role', 'button');
    card.tabIndex = 0;
    card.innerHTML = `
      <svg class="rail-hanger-svg" viewBox="0 0 80 44" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <path d="M40 4 C40 0, 46 0, 46 6 C46 10, 40 12, 40 16" />
        <path d="M40 16 L8 36 L72 36 Z" />
      </svg>
      <span class="rail-price-tag">Rs. ${item.price}.00</span>
      <div class="rail-img-flip">
        <img class="rail-img-front" src="${item.image}" alt="${item.title}" loading="lazy" draggable="false" />
        ${
          item.hoverImage
            ? `<img class="rail-img-back" src="${item.hoverImage}" alt="${item.title}" loading="lazy" draggable="false" />`
            : ''
        }
      </div>
    `;
    card.addEventListener('click', () => onSelectProduct(item));
    track.appendChild(card);
  });
}
