import { HANGAR_PRODUCTS } from '../data/products.js';

export function mountCurvedRail(rootEl, onSelectProduct) {
  const base = HANGAR_PRODUCTS.length ? HANGAR_PRODUCTS : [];
  const items = [...base, ...base];

  rootEl.innerHTML = `
    <section class="curved-rail-section" aria-label="Curved Clothing Rail">
      <p class="curved-rail-heading">
        NEW COLLECTION <span>| PREMIUM STREETWEAR</span>
      </p>
      <div class="curved-rail-wrap">
        <svg class="curved-rail-svg" viewBox="0 0 1000 88" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 4 Q500 84 1000 4" fill="none" stroke="#9ca3af" stroke-width="3.5" />
        </svg>
        <div class="curved-rail-track"></div>
      </div>
    </section>
  `;

  const track = rootEl.querySelector('.curved-rail-track');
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
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') onSelectProduct(item);
    });
    track.appendChild(card);
  });
}
