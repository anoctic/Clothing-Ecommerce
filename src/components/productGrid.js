export function mountProductGrid(rootEl, { title, subtitle, products }, onAddToCart) {
  const list = products.slice(0, 5);

  rootEl.innerHTML = `
    <section class="product-grid-section" aria-label="${title}">
      <h2 class="section-center-title">${title}</h2>
      <p class="section-center-sub">${subtitle}</p>
      <div class="product-cards-grid">
        ${list
          .map(
            (p, idx) => `
          <article class="product-card" data-pidx="${idx}">
            <div class="product-card-media">
              ${p.discount ? `<span class="product-discount-badge">${p.discount}</span>` : ''}
              <img src="${p.image}" alt="${p.title}" loading="lazy" />
              <button type="button" class="product-quick-add" data-add-pidx="${idx}">Add to Cart</button>
            </div>
            <h3 class="product-card-title">${p.title}</h3>
            <div class="product-card-price">
              <span class="now">Rs. ${p.price}.00</span>
              ${p.compareAt ? `<span class="was">Rs. ${p.compareAt}.00</span>` : ''}
            </div>
            ${
              p.colors?.length
                ? `<div class="product-card-swatches">${p.colors
                    .map((c) => `<span style="background:${c}"></span>`)
                    .join('')}</div>`
                : ''
            }
          </article>
        `
          )
          .join('')}
      </div>
    </section>
  `;

  rootEl.querySelectorAll('[data-add-pidx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const p = list[Number(btn.dataset.addPidx)];
      onAddToCart({
        id: p.id,
        title: p.title,
        price: p.price,
        image: p.image,
        qty: 1,
        variant: p.sizes ? `Size ${p.sizes[1] || p.sizes[0]}` : 'Standard Fit',
      });
    });
  });
}
