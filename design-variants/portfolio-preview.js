import "@fontsource-variable/inter";
import "./toolbar-entry.css";
import "./gallery-variants.css";
import { mountDesignVariantsToolbar } from "./mount-toolbar";
import { readPreference, savePreference } from "./toolbar";
import { mountPortfolioGallery } from "./gallery-variants";
import { mountMorphGallery } from "./mount-morph-gallery";
import { quantSlug, quantArtwork, showQuantArtwork } from "./artwork/quant/showcase";

const storageKey = "portfolio.design-variants";
const original = { value: "original", label: "Original" };
const galleryKey = `${storageKey}:gallery`;
const artworkKey = `${storageKey}:quant-artwork`;
const shellKey = `${storageKey}:shell`;
const shellOptions = [original, { value: "shadcn", label: "Shadcn" }];
const options = [
  original,
  { value: "morph", label: "Morph Gallery" },
  { value: "filmstrip", label: "Filmstrip" },
  { value: "grid", label: "Contact sheet" },
  { value: "showcase", label: "Showcase" },
];

function mountPreview(portfolio) {
  const site = document.querySelector(".site");
  const originalGallery = site.querySelector(".project-showcase");
  const isQuantCase = originalGallery && portfolio.project.slug === quantSlug;
  const artworkOptions = [original, ...quantArtwork];
  const savedArtwork = readPreference(artworkKey);
  let artwork = artworkOptions.find(option => option.value === savedArtwork)?.value ?? original.value;
  let shell = portfolio.shell;
  let variant = options.find(option => option.value === portfolio.savedGallery)?.value ?? original.value;
  let gallery = originalGallery;
  let galleryIndex = 0;
  let unmountMorph;

  function updateArtwork() {
    if (isQuantCase) showQuantArtwork(gallery, artwork);
  }

  function updateGallery() {
    if (!gallery) return;
    unmountMorph?.();
    unmountMorph = undefined;
    if (variant === original.value) {
      if (gallery !== originalGallery) {
        gallery.replaceWith(originalGallery);
        gallery = originalGallery;
        portfolio.galleryControls?.select(galleryIndex);
      }
      updateArtwork();
      return;
    }
    if (gallery === originalGallery) {
      galleryIndex = portfolio.galleryControls?.index ?? 0;
    }
    const next = originalGallery.cloneNode(false);
    gallery.replaceWith(next);
    gallery = next;
    const props = {
      ...portfolio,
      index: galleryIndex,
      onSelect: index => { galleryIndex = index; },
    };
    if (variant === "morph") {
      gallery.append(originalGallery.querySelector("h2").cloneNode(true));
      const mount = document.createElement("div");
      gallery.append(mount);
      unmountMorph = mountMorphGallery(mount, props);
    } else {
      mountPortfolioGallery(gallery, variant, props);
    }
    updateArtwork();
  }

  function props() {
    return {
      accent: getComputedStyle(site).getPropertyValue("--accent").trim(),
      storageKey,
      scope: { current: isQuantCase ? ["case", quantSlug] : portfolio.screen, label: "Show variants for the current screen only" },
      groups: [
        {
          id: "shell",
          label: "Shell",
          options: shellOptions,
          value: shell,
          onChange(value) {
            if (value === shell) return;
            shell = value;
            savePreference(shellKey, value);
            portfolio.applyShell(value);
            toolbar.update(props());
          },
        },
        {
          id: "gallery",
          label: "Gallery",
          scope: "case",
          options,
          value: variant,
          onChange(value) {
            if (!originalGallery) {
              savePreference(galleryKey, value);
              location.assign(portfolio.galleryURL);
              return;
            }
            if (value === variant) return;
            variant = value;
            savePreference(galleryKey, value);
            updateGallery();
            toolbar.update(props());
          },
        },
        {
          id: "quant-artwork",
          label: "Artwork",
          scope: quantSlug,
          options: artworkOptions,
          value: artwork,
          onChange(value) {
            savePreference(artworkKey, value);
            if (!isQuantCase) {
              location.assign(`/projects/${quantSlug}#showcase-title`);
              return;
            }
            if (value === artwork) return;
            artwork = value;
            updateArtwork();
            toolbar.update(props());
          },
        },
      ],
    };
  }

  updateGallery();
  delete site.dataset.awaitingMorph;
  const container = document.createElement("div");
  container.dataset.portfolioVariants = "";
  document.body.append(container);
  const toolbar = mountDesignVariantsToolbar(container, props());
}

if (import.meta.env.DEV && window.portfolioPreview) {
  mountPreview(window.portfolioPreview);
}
