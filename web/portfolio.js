const featuredOrder = ['mobile-apps', 'buff-scout-saas', 'etsy-ecommerce-automation'];
const projects = [...window.portfolioProjects].sort((a, b) => {
  const rank = item => featuredOrder.includes(item.slug) ? featuredOrder.indexOf(item.slug) : featuredOrder.length;
  return rank(a) - rank(b);
});
const search = new URLSearchParams(location.search);
const galleryPreview = ['flip', 'filmstrip', 'current'].includes(search.get('gallery-preview')) ? search.get('gallery-preview') : null;
const galleryDemos = {
  flip: {title: 'Flip Gallery'},
  filmstrip: {title: 'Thumbnail Slider'}
};
const pathSlug = location.pathname.match(/^\/projects\/([^/]+)\/?$/)?.[1];
const screen = search.get('screen') === 'case' || pathSlug ? 'case' : 'studies';
const project = projects.find(item => item.slug === (pathSlug || search.get('project'))) || projects[0];
const devPreview = document.querySelector('meta[name="portfolio-dev"]');
function previewPreference(group) {
  if (!devPreview) return null;
  try { return localStorage.getItem(`portfolio.design-variants:${group}`); } catch { return null; }
}
const savedGallery = previewPreference('gallery');
let shell = previewPreference('shell') === 'original' ? 'original' : 'shadcn';
const url = (page, slug) => page === 'studies' ? '/' : `/?screen=case${slug ? `&project=${encodeURIComponent(slug)}` : ''}${galleryPreview ? `&gallery-preview=${galleryPreview}` : ''}`;
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const imageDimensions = {
  mobile: [3200, 2400], buff: [1920, 1080], 'buff-home': [1920, 1080],
  etsy: [2560, 1920], 'etsy-windows': [2560, 1920],
  eduka: [2684, 1570], 'theta-app': [2684, 1570], market: [2684, 1570],
  'lithuanian-helper': [2684, 1570], whisperleaf: [2684, 1570]
};
const imageSizes = {
  original: {
    gallery: '(max-width: 760px) calc(100vw - 44px), (max-width: 1100px) calc(100vw - 280px), (max-width: 1512px) calc(100vw - 310px), 1202px',
    thumbnail: '(max-width: 520px) calc(100vw - 74px), (max-width: 760px) 150px, (max-width: 1100px) 200px, 255px',
  },
  shadcn: {
    gallery: '(max-width: 760px) calc(100vw - 32px), (max-width: 1376px) calc(100vw - 300px), 1076px',
    thumbnail: '(max-width: 540px) calc(100vw - 32px), (max-width: 760px) 46vw, (max-width: 960px) 65vw, (max-width: 1376px) calc((100vw - 320px) / 2), 528px',
  },
};
function imageAttributes(source, thumbnail = false) {
  const stem = source.replace(/\.png$/, '');
  const [width, height] = imageDimensions[stem.split('/').pop()] || [1600, 1200];
  const sizes = imageSizes[shell][thumbnail ? 'thumbnail' : 'gallery'];
  const variants = thumbnail ? [320, 640, 960] : [640, 960, width];
  const srcset = variants.map(size => `${stem}${size === width ? '' : `-${size}`}.webp ${size}w`).join(', ');
  return {src: `${stem}.webp`, srcset, sizes, width, height};
}
function imageMarkup(source, thumbnail = false) {
  return Object.entries(imageAttributes(source, thumbnail)).map(([name, value]) => `${name}="${escapeHTML(value)}"`).join(' ');
}
const icon = name => {
  const paths = {
    github: '<path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 6v-3.9a3.4 3.4 0 0 0-.9-2.6c3.1-.4 6.4-1.5 6.4-7A5.5 5.5 0 0 0 19 5.8 5 5 0 0 0 18.9 2S17.7 1.7 15 4a13.4 13.4 0 0 0-7 0C5.3 1.7 4.1 2 4.1 2A5 5 0 0 0 4 5.8a5.5 5.5 0 0 0-1.5 3.8c0 5.4 3.3 6.6 6.4 7A3.4 3.4 0 0 0 8 19.1V23"/>',
    linkedin: '<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M7 10v7M7 7h.01M11 17v-7h3v1a3 3 0 0 1 5 2.5V17M11 13a3 3 0 0 1 3-3"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 6 10 7 10-7"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    file: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Zm0 0v5h5M8 12h8m-8 4h5"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    down: '<path d="m6 9 6 6 6-6"/>'
  };
  return `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
};
const header = `
  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-brand" href="/" aria-label="saulius d3v portfolio">
        <img class="brand-icon" src="/favicon-64.png" alt="" width="32" height="32">
        <span class="original-only">saulius<b>@d3v</b><i>:~</i></span>
        <span class="shadcn-only">saulius d3v<small>Portfolio</small></span>
      </a>
      <nav class="site-navigation original-only" aria-label="Pages">
        <a href="/"${screen === 'studies' ? ' class="active" aria-current="page"' : ''}>case studies</a>
      </nav>
      <nav class="social-links" aria-label="Social links">
        <a href="https://github.com/SauliusDev" target="_blank" rel="noreferrer" aria-label="GitHub">${icon('github')}<span>GitHub</span></a>
        <a href="https://www.linkedin.com/in/azuolas-saulius/" target="_blank" rel="noreferrer" aria-label="LinkedIn">${icon('linkedin')}<span>LinkedIn</span></a>
        <a href="mailto:azuolasbalbieris@gmail.com" aria-label="Contact by email">${icon('mail')}<span>Contact</span></a>
      </nav>
    </div>
  </header>`;
const sidebar = `
  <aside class="explorer">
    <details class="explorer-menu"${matchMedia('(min-width: 761px)').matches ? ' open' : ''}>
      <summary>Browse projects ${icon('down')}</summary>
      <nav aria-label="Case studies">
        <a class="explorer-overview shadcn-only" href="/"${screen === 'studies' ? ' aria-current="page"' : ''}>${icon('grid')} All case studies</a>
        <div class="explorer-label"><span class="original-only">EXPLORER</span><span class="shadcn-only">Projects</span></div>
        ${projects.map(item => `<a href="${url('case', item.slug)}"${screen === 'case' && project.slug === item.slug ? ' aria-current="page"' : ''}><span class="shadcn-only">${icon('file')}</span><span class="shadcn-only">${escapeHTML(item.title)}</span><span class="original-only">${escapeHTML(item.handle)}</span></a>`).join('')}
      </nav>
    </details>
  </aside>`;
const tags = items => items.map(tag => `<span class="badge">${escapeHTML(tag)}</span>`).join('');
const row = (item, index) => `
  <a class="study-row" href="${url('case', item.slug)}">
    <div class="study-image"><img ${imageMarkup(item.thumbnail, true)} alt="" loading="${index < 2 ? 'eager' : 'lazy'}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ''}></div>
    <div class="study-copy">
      <div class="study-meta original-only">${escapeHTML(item.type)} <i>/</i> ${escapeHTML(item.year)}</div>
      <div class="study-meta shadcn-only"><span class="badge">${escapeHTML(item.type)}</span><span>${escapeHTML(item.year)}</span></div>
      <h2>${escapeHTML(item.title)}</h2>
      <p>${escapeHTML(item.description)}</p>
      <div class="study-tags shadcn-only">${tags(item.tags)}</div>
      <div class="study-tags original-only">${item.tags.map(escapeHTML).join(' · ')}</div>
    </div>
  </a>`;

function studies() {
  return `<main class="page-main" id="main-content">
    <h1 class="visually-hidden">Case studies</h1>
    <div class="study-list">${projects.map(row).join('')}</div>
  </main>`;
}
function showcase() {
  if (!galleryPreview) return currentShowcase();
  const switcher = `<nav class="gallery-preview-switcher${galleryPreview === 'filmstrip' ? ' gallery-preview-switcher-compact' : ''}" aria-label="Gallery previews">${galleryPreview === 'filmstrip' ? '<span>Thumbnail slider <i>· preview</i></span>' : ''}${[['flip', 'Flip Gallery'], ['filmstrip', 'Thumbnail Slider'], ['current', 'Current gallery']].filter(([key]) => galleryPreview !== 'filmstrip' || key !== 'filmstrip').map(([key, title]) => {
    const target = new URL(location.href);
    target.searchParams.set('gallery-preview', key);
    target.hash = 'showcase-title';
    return `<a data-gallery-preview="${key}" href="${escapeHTML(target.pathname + target.search + target.hash)}"${galleryPreview === key ? ' aria-current="page"' : ''}>${title}</a>`;
  }).join('')}</nav>`;
  const demo = galleryDemos[galleryPreview];
  if (!demo) return currentShowcase().replace('</h2>', `</h2>${switcher}`);
  return `<section class="project-showcase" aria-labelledby="showcase-title"><h2 id="showcase-title">Project showcase</h2>${switcher}<div class="og21-gallery" data-variant="${galleryPreview}" aria-label="${escapeHTML(project.title)} — ${demo.title}"></div></section>`;
}
function currentShowcase() {
  const first = project.gallery[0];
  const count = project.gallery.length;
  const chevron = '<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
  return `<section class="project-showcase" aria-labelledby="showcase-title"><h2 id="showcase-title">Project showcase</h2><div class="gallery" aria-label="${escapeHTML(project.title)} image gallery"><div class="gallery-stage"><div class="gallery-view"><img class="gallery-image" ${imageMarkup(first)} decoding="async" fetchpriority="high" draggable="false" alt="${escapeHTML(project.title)} — showcase image 1 of ${count}">${count > 1 ? `<button type="button" class="gallery-arrow gallery-prev" aria-label="Previous image">${chevron}</button><button type="button" class="gallery-arrow gallery-next" aria-label="Next image">${chevron}</button>` : ''}</div></div>${count > 1 ? `<div class="gallery-counter" aria-live="polite">01 / ${String(count).padStart(2, '0')}</div>` : ''}</div></section>`;
}
function caseStudy() {
  return `<main class="page-main case-main" id="main-content">
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <a href="/"><span class="original-only" aria-hidden="true">← </span>Case studies</a>
      <span class="shadcn-only">${icon('chevron')}</span><span class="shadcn-only" aria-current="page">${escapeHTML(project.title)}</span>
    </nav>
    <div class="page-intro">
      <h1>${escapeHTML(project.title)}</h1>
      <p class="case-summary">${escapeHTML(project.description)}</p>
      <div class="case-tags">${tags(project.tags)}</div>
    </div>
    ${showcase()}
    <section class="project-story" aria-labelledby="story-title"><h2 id="story-title">About the project</h2><div>${project.body.map(paragraph => `<p>${escapeHTML(paragraph)}</p>`).join('')}</div></section>
  </main>`;
}

document.getElementById('app').innerHTML = `<div class="site" data-shell="${shell}" data-screen="${screen}"${savedGallery === 'morph' ? ' data-awaiting-morph' : ''}>${header}
  ${screen === 'studies' ? '<canvas class="site-particles" aria-hidden="true" hidden></canvas>' : ''}
  <div class="page-shell">${sidebar}${screen === 'studies' ? studies() : caseStudy()}</div>
</div>`;
document.title = `${screen === 'studies' ? 'Case Studies' : project.title} | saulius d3v`;
const previewGallery = document.querySelector('.og21-gallery');
if (previewGallery) window.mountProjectGallery(previewGallery, project, galleryPreview);

const wideLayout = matchMedia('(min-width: 761px)');
const explorerMenu = document.querySelector('.explorer-menu');
wideLayout.addEventListener('change', event => { explorerMenu.open = event.matches; });
const site = document.querySelector('.site');
const siteHeader = site.querySelector('.site-header');
function updateHeader() {
  siteHeader.classList.toggle('scrolled', window.scrollY > 8);
}
window.addEventListener('scroll', updateHeader, {passive: true});
updateHeader();

function revealImage(image) {
  return image.decode().then(() => {
    image.dataset.loaded = '';
    return image;
  }, error => {
    image.dataset.failed = '';
    throw error;
  });
}

for (const image of document.querySelectorAll('.study-image img')) {
  // A lazy image may not start fetching until it is near the viewport.
  if (image.complete) revealImage(image).catch(() => {});
  else image.addEventListener('load', () => revealImage(image).catch(() => {}), {once: true});
}

function startGallery() {
  const gallery = document.querySelector('.gallery');
  if (!gallery) return;
  let image = gallery.querySelector('.gallery-image');
  const initialDecode = revealImage(image);
  initialDecode.catch(() => {});
  if (project.gallery.length < 2) return;
  const counter = gallery.querySelector('.gallery-counter');
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;
  let pointerStart = null;
  let requestedIndex = 0;
  let busy = false;
  const warmed = new Map();
  warmed.set(0, initialDecode);
  warmed.get(0).catch(() => warmed.delete(0));
  const warm = position => {
    const target = (position + project.gallery.length) % project.gallery.length;
    if (!warmed.has(target)) {
      const preload = new Image();
      const attributes = imageAttributes(project.gallery[target]);
      preload.decoding = 'async';
      preload.sizes = attributes.sizes;
      preload.srcset = attributes.srcset;
      preload.src = attributes.src;
      preload.width = attributes.width;
      preload.height = attributes.height;
      warmed.set(target, preload.decode().then(() => preload).catch(error => {
        warmed.delete(target);
        throw error;
      }));
    }
    return warmed.get(target);
  };
  const warmNeighbours = () => {
    const neighbours = new Set([index, (index + 1) % project.gallery.length, (index - 1 + project.gallery.length) % project.gallery.length]);
    for (const position of warmed.keys()) {
      if (!neighbours.has(position)) warmed.delete(position);
    }
    warm(index + 1).catch(() => {});
    warm(index - 1).catch(() => {});
  };
  // Give the visible image priority over speculative downloads and decoding.
  warmed.get(0).catch(() => {}).then(warmNeighbours);

  async function show(step) {
    requestedIndex = (requestedIndex + step + project.gallery.length) % project.gallery.length;
    if (busy) return;
    busy = true;
    try {
      while (requestedIndex !== index) {
        const nextIndex = requestedIndex;
        const nextImage = await warm(nextIndex);
        nextImage.sizes = imageSizes[shell].gallery;
        nextImage.className = 'gallery-image';
        nextImage.dataset.loaded = '';
        nextImage.draggable = false;
        nextImage.alt = `${project.title} — showcase image ${nextIndex + 1} of ${project.gallery.length}`;
        image.replaceWith(nextImage);
        image = nextImage;
        index = nextIndex;
        counter.textContent = `${String(index + 1).padStart(2, '0')} / ${String(project.gallery.length).padStart(2, '0')}`;
        if (!reduceMotion) await image.animate([
          {opacity: 0.65}, {opacity: 1}
        ], {duration: 160, easing: 'ease-out'}).finished;
        warmNeighbours();
      }
    } catch {
      requestedIndex = index;
      image.getAnimations().forEach(animation => animation.cancel());
    } finally {
      busy = false;
    }
  }

  gallery.querySelector('.gallery-prev').addEventListener('click', () => show(-1));
  gallery.querySelector('.gallery-next').addEventListener('click', () => show(1));
  gallery.addEventListener('pointerdown', event => {
    if (event.target !== image || !event.isPrimary || event.button !== 0) return;
    pointerStart = {x: event.clientX, y: event.clientY};
    gallery.setPointerCapture(event.pointerId);
  }, {passive: true});
  gallery.addEventListener('pointerup', event => {
    if (!pointerStart) return;
    const x = event.clientX - pointerStart.x;
    const y = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) show(x < 0 ? 1 : -1);
  }, {passive: true});
  gallery.addEventListener('pointercancel', () => { pointerStart = null; });
  document.addEventListener('keydown', event => {
    if (!gallery.getClientRects().length || event.target.closest?.('[data-portfolio-variants], .paper-demo-menu') ||
        event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test(event.target.tagName) || event.target.isContentEditable) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  return {
    get index() { return index; },
    select(position) { return show(position - requestedIndex); }
  };
}
const galleryControls = startGallery();

function startConstellation(canvas) {
  const context = canvas.getContext('2d');
  if (!context) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const listeners = new AbortController();
  let width, height, points, frame;
  function draw() {
    context.clearRect(0, 0, width, height);
    for (const [i, a] of points.entries()) {
      if (!motion.matches) {
        a.x += a.dx;
        a.y += a.dy;
        if (a.x < 0 || a.x > width) a.dx *= -1;
        if (a.y < 0 || a.y > height) a.dy *= -1;
      }
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j];
        const distance = Math.hypot(a.x - b.x, a.y - b.y);
        if (distance > 190) continue;
        context.strokeStyle = `rgba(96, 165, 250, ${(1 - distance / 190) * .14})`;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
      context.fillStyle = 'rgba(146, 193, 252, .32)';
      context.beginPath();
      context.arc(a.x, a.y, a.radius, 0, 2 * Math.PI);
      context.fill();
    }
    if (!motion.matches && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function resize() {
    cancelAnimationFrame(frame);
    ({width, height} = canvas.getBoundingClientRect());
    const ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.lineWidth = .7;
    const count = Math.min(52, Math.max(18, Math.round(width * height / 29000)));
    points = Array.from({length: count}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      dx: (Math.random() - .5) * .055,
      dy: (Math.random() - .5) * .055,
      radius: .55 + Math.random() * .65,
    }));
    draw();
  }
  const {signal} = listeners;
  window.addEventListener('resize', resize, {signal});
  function resume() {
    cancelAnimationFrame(frame);
    if (!document.hidden) draw();
  }
  document.addEventListener('visibilitychange', resume, {signal});
  motion.addEventListener('change', resume, {signal});
  resize();
  return () => {
    cancelAnimationFrame(frame);
    listeners.abort();
  };
}

let stopConstellation;
const canvas = site.querySelector('.site-particles');
function applyShell(next) {
  const changed = shell !== next;
  shell = next;
  site.dataset.shell = next;
  document.querySelector('meta[name="theme-color"]').content = next === 'shadcn' ? '#0a0a0a' : '#0c1728';
  if (canvas) {
    stopConstellation?.();
    canvas.hidden = next !== 'original';
    stopConstellation = canvas.hidden ? undefined : startConstellation(canvas);
  }
  if (changed) {
    for (const image of site.querySelectorAll('.study-image img, .gallery-image')) {
      image.sizes = imageSizes[next][image.classList.contains('gallery-image') ? 'gallery' : 'thumbnail'];
    }
  }
}
applyShell(shell);

if (devPreview) {
  const galleryURL = `${url('case', projects[0].slug)}#showcase-title`;
  window.portfolioPreview = {project, imageMarkup, imageAttributes, galleryControls, savedGallery, shell, screen, applyShell, galleryURL};
}

function startConstellation() {
  const canvas = document.querySelector('.site-particles');
  if (!canvas) return;
  const context = canvas.getContext('2d', {alpha: true});
  if (!context) return;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let width = 0, height = 0, points = [], frame = 0;
  let lastTime = 0;
  let resizeFrame = 0;

  function resize() {
    cancelAnimationFrame(frame);
    const bounds = canvas.getBoundingClientRect();
    const ratio = Math.min(devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    context.lineWidth = .7;
    lastTime = 0;
    const count = Math.min(52, Math.max(18, Math.round(width * height / 29000)));
    points = Array.from({length: count}, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      dx: (Math.random() - .5) * .055,
      dy: (Math.random() - .5) * .055,
      size: .55 + Math.random() * .65
    }));
    draw();
  }

  function draw(time = 0) {
    const delta = lastTime ? Math.min((time - lastTime) / (1000 / 60), 3) : 1;
    lastTime = time;
    context.clearRect(0, 0, width, height);
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      if (!reduceMotion) {
        a.x += a.dx * delta;
        a.y += a.dy * delta;
        if (a.x < 0 || a.x > width) a.dx *= -1;
        if (a.y < 0 || a.y > height) a.dy *= -1;
      }
      for (let j = i + 1; j < points.length; j++) {
        const b = points[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const squaredDistance = dx * dx + dy * dy;
        if (squaredDistance > 36100) continue;
        const distance = Math.sqrt(squaredDistance);
        context.strokeStyle = `rgba(96, 165, 250, ${(1 - distance / 190) * .14})`;
        context.beginPath();
        context.moveTo(a.x, a.y);
        context.lineTo(b.x, b.y);
        context.stroke();
      }
      context.fillStyle = 'rgba(146, 193, 252, .32)';
      context.beginPath();
      context.arc(a.x, a.y, a.size, 0, Math.PI * 2);
      context.fill();
    }
    if (!reduceMotion && !document.hidden) frame = requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => {
    cancelAnimationFrame(resizeFrame);
    resizeFrame = requestAnimationFrame(resize);
  }, {passive: true});
  resize();
  document.addEventListener('visibilitychange', () => {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (!document.hidden && !reduceMotion) frame = requestAnimationFrame(draw);
  });
}
startConstellation();
