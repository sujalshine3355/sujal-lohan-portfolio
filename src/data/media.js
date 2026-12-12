// Responsive image helpers. scripts/images.mjs writes <name>-640.webp and
// <name>-1024.webp next to every media image narrower variants exist for.
export const WIDTHS = [640, 1024];

export const srcSet = (src, w) => {
  const base = src.replace(/\.webp$/, "");
  return [...WIDTHS.filter((x) => x < w).map((x) => `${base}-${x}.webp ${x}w`), `${src} ${w}w`].join(", ");
};

// Layout-specific `sizes` hints (match the CSS grid breakpoints).
export const SIZES = {
  card: "(max-width: 760px) calc(100vw - 48px), (max-width: 1180px) 44vw, 480px",
  hero: "(max-width: 1024px) calc(100vw - 32px), 960px",
  gallery: "(max-width: 760px) calc(100vw - 48px), 46vw",
  service: "(max-width: 760px) calc(100vw - 48px), 260px",
  thumb: "60px"
};

export const portraitSet = "/brand/portrait-160.webp 160w, /brand/portrait-560.webp 560w, /brand/portrait.webp 1065w";
