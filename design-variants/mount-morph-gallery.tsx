import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import MorphGallery from "./morph-gallery";
import "./morph-gallery.css";

type GalleryProps = {
  project: { title: string; gallery: string[] };
  imageAttributes: (source: string) => { src: string };
  index: number;
  onSelect: (index: number) => void;
};

export function mountMorphGallery(container: HTMLElement, props: GalleryProps) {
  const { project, imageAttributes, index, onSelect } = props;
  const items = project.gallery.map((source, position) => {
    const { src } = imageAttributes(source);
    return {
      src,
      thumb: src.replace(/\.webp$/, "-320.webp"),
      alt: `${project.title} — screenshot ${position + 1}`,
    };
  });
  const root = createRoot(container);
  flushSync(() => root.render(
    <MorphGallery
      items={items}
      defaultIndex={index}
      onIndexChange={onSelect}
    />,
  ));
  return () => root.unmount();
}
