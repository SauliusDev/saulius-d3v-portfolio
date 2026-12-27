// 21st references: ibrandify/thumbnail-image-viewer,
// moumensoliman/gallery-grid-block-shadcnui, ayushmxxn/thumbnail-carousel.
export function mountPortfolioGallery(section, layout, {project, imageAttributes, imageMarkup, index, onSelect}) {
  const images = project.gallery;
  if (!images.length) return;

  const glyphs = {
    previous: '<path d="m14 6-6 6 6 6"/>',
    next: '<path d="m10 6 6 6-6 6"/>',
    expand: '<path d="M9 4H4v5m11-5h5v5m0 6v5h-5m-11-5v5h5"/>',
    close: '<path d="m6 6 12 12M18 6 6 18"/>'
  };
  const icon = name => `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`;
  const control = (action, label) => `<button type="button" class="gallery-variant-control" data-action="${action}" aria-label="${label}">${icon(action)}</button>`;
  const arrows = images.length > 1 ? `${control('previous', 'Previous image')}${control('next', 'Next image')}` : '';
  const count = images.length;
  const number = value => String(value).padStart(2, '0');
  const picker = `<ul class="gallery-variant-picks" role="list" aria-label="Gallery images">${images.map((source, position) => `
    <li><button type="button" class="gallery-variant-pick" data-index="${position}" aria-label="${layout === 'grid' ? 'Open' : 'Show'} image ${position + 1} of ${count}">
      <img ${imageMarkup(source, true)} alt="" loading="lazy" decoding="async">
      <span aria-hidden="true">${number(position + 1)}</span>
    </button></li>`).join('')}</ul>`;
  const caption = `<figcaption class="gallery-variant-caption">
    <span data-stage-count role="status"></span>
    <div class="gallery-variant-actions">${arrows}</div>
  </figcaption>`;
  const imageStage = `<div class="gallery-variant-stage">
    <img data-stage-image>
    ${control('expand', 'Open full-size image')}
  </div>`;
  const stage = `<figure class="gallery-variant-figure">
    ${layout === 'showcase' ? caption + imageStage : imageStage + caption}
  </figure>`;

  section.innerHTML = `
    <div class="gallery-variant-heading">
      <h2 id="showcase-title">Project showcase</h2>
      <span>${count} ${count === 1 ? 'image' : 'images'}</span>
    </div>
    <div class="gallery-variant gallery-variant--${layout}" aria-labelledby="showcase-title">
      ${layout === 'grid' ? picker : stage}
      ${layout === 'filmstrip' && count > 1 ? picker : ''}
      <dialog class="gallery-variant-dialog" aria-label="Full-size project images">
        <div class="gallery-variant-dialog-bar">
          <span data-dialog-count role="status"></span>
          <div class="gallery-variant-actions">${arrows}${control('close', 'Close image viewer')}</div>
        </div>
        <img data-dialog-image>
      </dialog>
    </div>`;

  const gallery = section.querySelector('.gallery-variant');
  const stageImage = gallery.querySelector('[data-stage-image]');
  const stageCount = gallery.querySelector('[data-stage-count]');
  const dialog = gallery.querySelector('dialog');
  const dialogImage = dialog.querySelector('[data-dialog-image]');
  const dialogCount = dialog.querySelector('[data-dialog-count]');
  const picks = [...gallery.querySelectorAll('[data-index]')];
  let current = Math.min(Math.max(index, 0), count - 1);
  let opener;

  function setImage(element) {
    element.alt = `${project.title} — showcase image ${current + 1} of ${count}`;
    const attributes = imageAttributes(images[current]);
    if (element.getAttribute('src') === attributes.src) return;
    if (element === dialogImage) {
      element.src = attributes.src;
    } else {
      for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
    }
  }

  function update() {
    const label = `Image ${number(current + 1)} / ${number(count)}`;
    if (stageImage) {
      setImage(stageImage);
      stageCount.textContent = label;
    }
    if (dialog.open) {
      setImage(dialogImage);
      dialogCount.textContent = label;
    }
    for (const [position, pick] of picks.entries()) {
      if (position === current) pick.setAttribute('aria-current', 'true');
      else pick.removeAttribute('aria-current');
    }
  }

  function select(position) {
    current = (position + count) % count;
    onSelect(current);
    update();
    if (layout === 'filmstrip') {
      const pick = picks[current];
      const rail = pick?.closest('ul');
      if (!rail) return;
      const bounds = rail.getBoundingClientRect();
      const tile = pick.getBoundingClientRect();
      if (tile.left < bounds.left || tile.right > bounds.right) {
        rail.scrollLeft += tile.left - bounds.left - 3;
      }
    }
  }

  function expand(button) {
    opener = button;
    dialog.showModal();
    update();
    dialog.querySelector('[data-action="close"]').focus();
  }

  gallery.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
    const button = event.target.closest('button');
    if (!button) return;
    if (button.hasAttribute('data-index')) {
      select(Number(button.dataset.index));
      if (layout === 'grid') expand(button);
      return;
    }
    switch (button.dataset.action) {
      case 'previous': select(current - 1); break;
      case 'next': select(current + 1); break;
      case 'expand': expand(button); break;
      case 'close': dialog.close(); break;
    }
  });

  gallery.addEventListener('keydown', event => {
    if (count < 2 || (layout === 'grid' && !dialog.open)) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    select(current + (event.key === 'ArrowLeft' ? -1 : 1));
    if (!dialog.open && event.target.matches('[data-index]')) picks[current].focus({preventScroll: true});
  });
  dialog.addEventListener('close', () => opener?.focus({preventScroll: true}));
  update();
}
