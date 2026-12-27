"""Generate responsive, lossless WebP assets. Requires Pillow (pip install Pillow)."""

from pathlib import Path

from PIL import Image


def main():
    assets = Path(__file__).resolve().parents[1] / "web" / "assets"
    before = after = 0
    for source in sorted(assets.glob("*.png")):
        with Image.open(source) as original:
            image = original.convert("RGBA" if "A" in original.getbands() else "RGB")
            output = source.with_suffix(".webp")
            image.save(output, "WEBP", lossless=True, method=6)
            with Image.open(output) as decoded:
                if decoded.convert(image.mode).tobytes() != image.tobytes():
                    raise ValueError(f"Lossless verification failed: {source.name}")
            for width in (320, 640, 960):
                thumbnail = image.copy()
                thumbnail.thumbnail(
                    (width, round(image.height * width / image.width)),
                    Image.Resampling.LANCZOS,
                )
                thumbnail.save(
                    source.with_name(f"{source.stem}-{width}.webp"),
                    "WEBP", lossless=True, method=6,
                )
            before += source.stat().st_size
            after += output.stat().st_size
    print(f"Verified lossless full-size images: {before:,} -> {after:,} bytes")


if __name__ == "__main__":
    main()
