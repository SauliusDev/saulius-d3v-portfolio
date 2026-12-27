import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

// Gallery layout adapted from kedhareswer's Morph Gallery (see morph-gallery.LICENSE).
type MorphItem = { src: string; thumb: string; alt: string };

type MorphGalleryProps = {
  items: MorphItem[];
  defaultIndex: number;
  onIndexChange: (index: number) => void;
};

export default function MorphGallery({ items, defaultIndex, onIndexChange }: MorphGalleryProps) {
  const stage = useRef<HTMLElement>(null);
  const swipe = useRef<number | null>(null);
  const [requested, setRequested] = useState(defaultIndex);
  const [frames, setFrames] = useState<{ current: number | null; previous: number | null }>({
    current: null,
    previous: null,
  });
  const [failedIndex, setFailedIndex] = useState<number | null>(null);

  useEffect(() => {
    const image = stage.current?.querySelector<HTMLImageElement>(`[data-slide="${requested}"]`);
    if (!image) return;
    let cancelled = false;
    void image.decode().then(() => {
      if (cancelled) return;
      setFrames(({ current, previous }) => requested === current
        ? { current, previous }
        : { current: requested, previous: current });
      setFailedIndex(null);
      onIndexChange(requested);
    }, () => {
      if (!cancelled) setFailedIndex(requested);
    });
    return () => { cancelled = true; };
  }, [requested, onIndexChange]);

  function step(offset: number) {
    setRequested(index => (index + offset + items.length) % items.length);
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (items.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    step(event.key === "ArrowLeft" ? -1 : 1);
  }

  function onPointerDown(event: PointerEvent<HTMLElement>) {
    if (items.length < 2 || !event.isPrimary || event.button !== 0 ||
        (event.target as Element).closest("button, ul")) return;
    swipe.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerUp(event: PointerEvent<HTMLElement>) {
    if (swipe.current === null) return;
    const delta = event.clientX - swipe.current;
    swipe.current = null;
    if (Math.abs(delta) > 48) step(delta < 0 ? 1 : -1);
  }

  const visibleFrames = new Set([frames.previous, frames.current, requested]);
  const active = frames.current;
  const status = failedIndex === requested
    ? "Image unavailable"
    : active === null ? "" : `${items[active].alt} — ${active + 1} of ${items.length}`;
  const arrowClass = "absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center " +
    "rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md " +
    "transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 " +
    "focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <section
      ref={stage}
      className="portfolio-morph-gallery relative w-full overflow-hidden"
      aria-roledescription="carousel"
      aria-label="Image gallery"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => { swipe.current = null; }}
    >
      {items.map((item, index) => visibleFrames.has(index) && (
        <img
          key={item.src}
          data-slide={index}
          data-layer={index === frames.current ? "current" : index === frames.previous ? "previous" : "loading"}
          className="morph-slide absolute inset-0 block h-full w-full object-cover"
          src={item.src}
          alt={item.alt}
          aria-hidden={index !== frames.current}
          decoding="async"
          draggable={false}
        />
      ))}

      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-56 bg-gradient-to-b from-transparent to-black/65"
        aria-hidden="true"
      />
      {items.length > 1 && (
        <>
          <button type="button" className={`${arrowClass} left-4 sm:left-8`} onClick={() => step(-1)} aria-label="Previous image">
            <ChevronLeft size={20} strokeWidth={2.5} aria-hidden="true" />
          </button>
          <button type="button" className={`${arrowClass} right-4 sm:right-8`} onClick={() => step(1)} aria-label="Next image">
            <ChevronRight size={20} strokeWidth={2.5} aria-hidden="true" />
          </button>
          <ul className="absolute inset-x-0 bottom-8 z-10 mx-auto flex w-max max-w-[calc(100%-2rem)] list-none gap-2 overflow-x-auto p-0 pb-2.5 max-sm:hidden [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:rounded [&::-webkit-scrollbar-track]:bg-white/10 [&::-webkit-scrollbar-thumb]:rounded [&::-webkit-scrollbar-thumb]:bg-white/30">
            {items.map((item, index) => (
              <li key={item.src} className="shrink-0 list-none">
                <button
                  type="button"
                  onClick={() => setRequested(index)}
                  aria-current={index === frames.current}
                  aria-label={`Show ${item.alt}`}
                  className={"block cursor-pointer overflow-hidden rounded border-2 bg-transparent p-0 transition-opacity " +
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white " +
                    (index === frames.current ? "border-white opacity-100" : "border-transparent opacity-55 hover:opacity-85")}
                >
                  <img src={item.thumb} alt="" width={80} height={50} loading="lazy" decoding="async"
                    className="block object-cover" style={{ maxWidth: "none", width: 80, height: 50 }} />
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {active === null && failedIndex === requested && (
        <p className="absolute inset-0 z-[6] grid place-items-center text-sm" aria-hidden="true">Image unavailable</p>
      )}
      <span className="sr-only" aria-live="polite">{status}</span>
    </section>
  );
}
