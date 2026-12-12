// Product photos for the fictional shops: original generated images, not real shop inventory.
// Static imports let the build check the files and size each one. `Art` and `ArtName` keep this path.

import Image, { type StaticImageData } from "next/image";
import birthdayCake from "../../../public/products/birthday-cake.webp";
import gardenBouquet from "../../../public/products/garden-bouquet.webp";
import petiteBouquet from "../../../public/products/petite-bouquet.webp";

export type ArtName = "cake" | "garden" | "petite";

const art: Record<ArtName, { src: StaticImageData; alt: string }> = {
  cake: { src: birthdayCake, alt: "Pecan birthday cake with three lit candles on a stand" },
  garden: { src: gardenBouquet, alt: "Full bouquet of peach, cream and plum flowers in kraft paper" },
  petite: { src: petiteBouquet, alt: "Small bouquet of three peach-toned blooms in kraft paper" },
};

type Slot = "hero" | "review" | "thumb";

// Rendered widths in CSS px, mirroring the .art-frame rules in globals.css. In a square frame,
// object-fit: cover draws a landscape photo `k` times wider than the frame (the cake's center square).
function sizesFor(slot: Slot, k: number): string {
  const px = (frame: number) => `${Math.round(frame * k)}px`;
  switch (slot) {
    case "thumb": // Shop terms: a 5.5rem square.
      return px(88);
    case "review": // A 7.5rem square beside the text on a phone, half the pair column (at most ~270px) from 56rem.
      return `(min-width: 56rem) ${px(270)}, ${px(120)}`;
    // A square beside the text from 56rem (at most ~454px). Below, a 3:2 frame: the full column, up to
    // 37rem, when the screen is at least 46rem tall; otherwise at most 24rem wide.
    case "hero":
      return [
        `(min-width: 72rem) ${px(454)}`,
        `(min-width: 56rem) calc(${Math.round(43 * k)}vw - ${px(38)})`,
        "(min-width: 39.5rem) and (min-height: 46rem) 37rem",
        "(min-height: 46rem) calc(100vw - 2.5rem)",
        "(min-width: 26.5rem) 24rem",
        "calc(100vw - 2.5rem)",
      ].join(", ");
  }
}

// `hero` is the storefront's above-the-fold photo. `decorative` marks the shop-terms thumbnails,
// which sit beside the product name, so they render with alt="".
export function Art({ name, decorative = false, hero = false }: { name: ArtName; decorative?: boolean; hero?: boolean }) {
  const { src, alt } = art[name];
  const slot: Slot = hero ? "hero" : decorative ? "thumb" : "review";
  return (
    <Image
      className={`art art--${name}`}
      src={src}
      alt={decorative ? "" : alt}
      fill
      sizes={sizesFor(slot, src.width / src.height)}
      loading={hero ? "eager" : undefined}
      fetchPriority={hero ? "high" : undefined}
    />
  );
}
