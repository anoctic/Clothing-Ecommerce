import { COLLECTION_ITEMS } from '../data/products.js';

export function mountTopCollections(rootEl) {
  rootEl.innerHTML = `
    <section class="top-collections-section" aria-label="Top Collections">
      <h2 class="section-center-title">Top Collections</h2>
      <p class="section-center-sub">Express your style with our standout collection—fashion meets sophistication.</p>
      <div class="collections-circle-grid">
        ${COLLECTION_ITEMS.map(
          (col) => `
          <a href="#hangar-mount" class="collection-circle-card">
            <div class="collection-circle-thumb">
              <img src="${col.image}" alt="${col.title}" loading="lazy" />
            </div>
            <span>${col.title}</span>
          </a>
        `
        ).join('')}
      </div>
    </section>
  `;
}
