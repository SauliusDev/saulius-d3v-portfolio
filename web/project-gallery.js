/* 21st.dev references:
 * https://21st.dev/@minhxthanh/components/flip-gallery
 * https://21st.dev/@uilayout.contact/components/thumbnail-slider (MIT)
 * Vanilla-DOM ports for this static app. Embla powers the original-style
 * thumbnail slider; the flip uses the author's two-half Web Animations effect.
 */
window.mountProjectGallery = function mountProjectGallery(root, project, variant) {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const src = path => path.replace(/\.png$/, '.webp');
  const names = {'mobile': 'Mobile app portfolio', 'whisperleaf': 'WhisperLeaf', 'theta-app': 'Theta', 'market': 'Market Sectors', 'lithuanian-helper': 'Lietuvių Kalbos Pagalbininkas', 'eduka': 'Eduka Dienynas', 'buff-home': 'Buff Scout website', 'buff': 'Buff Scout extension'};
  const title = path => names[path.split('/').pop().replace(/\.png$/, '')] || path.split('/').pop().replace(/\.png$/, '').replace(/-/g, ' ');
  const images = project.gallery.map((path, index) => `<img data-gallery-image src="${escape(src(path))}" alt="${escape(title(path))} — ${escape(project.title)}" decoding="async" draggable="false"${index === 0 ? ' fetchpriority="high"' : ''}>`);
  const chevron = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
  const controls = `<div class="og21-controls"><span class="og21-caption"></span><span class="og21-count" aria-live="polite" aria-atomic="true"></span><button data-prev type="button" aria-label="Previous image">${chevron}</button><button data-next type="button" aria-label="Next image">${chevron.replace('<svg ', '<svg style="transform:rotate(180deg)" ')}</button></div>`;
  root.tabIndex = 0;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-roledescription', 'carousel');
  root.innerHTML = variant === 'filmstrip'
    ? `<div class="og21-viewport"><div class="og21-track">${images.map(image => `<div class="og21-slide">${image}</div>`).join('')}</div></div><div class="og21-thumbs" aria-label="Choose screenshot">${project.gallery.map((path, index) => `<button class="og21-thumb" type="button" data-thumb="${index}" aria-label="Show ${escape(title(path))}"><img src="${escape(path.replace(/\.png$/, '-320.webp'))}" alt="" draggable="false"></button>`).join('')}</div>${controls}`
    : `<div class="og21-flip-shell"><div class="og21-flip">${images.join('')}</div></div>${controls}`;
  const photos = [...root.querySelectorAll('[data-gallery-image]')];
  const thumbs = [...root.querySelectorAll('[data-thumb]')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let animations = [];
  let layers = [];
  const slider = variant === 'filmstrip' ? EmblaCarousel(root.querySelector('.og21-viewport'), {loop: true, duration: 25}) : null;
  function update(position) {
    index = position;
    root.dataset.index = index;
    root.querySelector('.og21-caption').textContent = title(project.gallery[index]);
    root.querySelector('.og21-count').textContent = `${String(index + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
    thumbs.forEach((thumb, i) => thumb.setAttribute('aria-current', String(i === index)));
    if (slider) {
      root.querySelectorAll('.og21-slide').forEach((slide, i) => {
        slide.setAttribute('aria-hidden', String(i !== index));
        slide.setAttribute('role', 'group');
        slide.setAttribute('aria-roledescription', 'slide');
        slide.setAttribute('aria-label', `${i + 1} of ${photos.length}`);
      });
      // Scroll only the thumbnail rail, never the document or case-study page.
      const thumb = thumbs[index];
      const rail = thumb.parentElement;
      const itemBounds = thumb.getBoundingClientRect();
      const railBounds = rail.getBoundingClientRect();
      if (itemBounds.left < railBounds.left + 4 || itemBounds.right > railBounds.right - 4) {
        rail.scrollLeft += itemBounds.left - railBounds.left - (rail.clientWidth - itemBounds.width) / 2;
      }
    }
  }
  function cancelFlip() {
    animations.forEach(animation => animation.cancel());
    layers.forEach(layer => layer.remove());
    animations = [];
    layers = [];
  }
  function flap(photo, side) {
    const layer = document.createElement('div');
    layer.className = `og21-flap og21-flap-${side}`;
    layer.setAttribute('aria-hidden', 'true');
    const image = photo.cloneNode();
    image.removeAttribute('data-gallery-image');
    image.removeAttribute('hidden');
    image.alt = '';
    layer.append(image);
    root.querySelector('.og21-flip').append(layer);
    layers.push(layer);
    return layer;
  }
  function show(position, step = 1) {
    const previous = index;
    const next = (position + photos.length) % photos.length;
    cancelFlip();
    update(next); // Never wait for an animation to accept the next input.
    if (slider) {
      slider.scrollTo(next, reduced.matches);
      return;
    }
    photos.forEach((image, i) => { image.hidden = i !== next; });
    if (reduced.matches || previous === next) return;
    const reverse = step < 0;
    const base = flap(photos[previous], reverse ? 'top' : 'bottom');
    const outgoing = flap(photos[previous], reverse ? 'bottom' : 'top');
    const incoming = flap(photos[next], reverse ? 'top' : 'bottom');
    // Original 750ms split-flap keyframes, now safely interruptible.
    const timing = {duration: 750, iterations: 1, fill: 'forwards'};
    const out = `rotateX(${reverse ? 90 : -90}deg)`;
    const into = `rotateX(${reverse ? -90 : 90}deg)`;
    animations.push(base.animate([{opacity: 1}, {opacity: 1, offset: .5}, {opacity: 0}], timing));
    animations.push(outgoing.animate([{transform: 'rotateX(0)'}, {transform: out}, {transform: out}], timing));
    animations.push(incoming.animate([{transform: into}, {transform: into}, {transform: 'rotateX(0)'}], timing));
    const currentLayers = [...layers];
    animations.at(-1).finished.then(() => currentLayers.forEach(layer => layer.remove())).catch(() => {});
  }
  if (slider) slider.on('select', () => update(slider.selectedScrollSnap()));
  root.querySelector('[data-prev]').onclick = () => show(index - 1, -1);
  root.querySelector('[data-next]').onclick = () => show(index + 1);
  root.querySelectorAll('.og21-controls button').forEach(button => { button.disabled = photos.length < 2; });
  thumbs.forEach(thumb => { thumb.onclick = () => show(Number(thumb.dataset.thumb)); });
  root.onkeydown = event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      const step = event.key === 'ArrowLeft' ? -1 : 1;
      show(index + step, step);
    }
  };
  if (!slider) {
    const stage = root.querySelector('.og21-flip');
    let pointer = null;
    stage.onpointerdown = event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointer = {x: event.clientX, y: event.clientY};
      stage.setPointerCapture(event.pointerId);
    };
    stage.onpointerup = event => {
      if (!pointer) return;
      const dx = event.clientX - pointer.x, dy = event.clientY - pointer.y;
      pointer = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) show(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    };
    stage.onpointercancel = () => { pointer = null; };
    photos.forEach((image, i) => { image.hidden = i !== 0; });
  }
  photos.forEach(image => image.decode().catch(() => {}));
  update(0);
};
