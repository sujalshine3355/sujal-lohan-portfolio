import {useEffect, useRef} from "react";
import {createPortal} from "react-dom";
import {IconArrowLeft, IconArrowRight, IconClose} from "./Icons.jsx";

const pad = (n) => String(n).padStart(2, "0");

export default function Lightbox({images, index, onIndex, onClose}) {
  const closeRef = useRef(null);
  const touch = useRef(null);
  const opener = useRef(null);
  const open = index !== null && index >= 0;

  useEffect(() => {
    if (!open) return undefined;
    opener.current = document.activeElement;
    closeRef.current?.focus();
    document.body.classList.add("no-scroll");
    return () => {
      document.body.classList.remove("no-scroll");
      opener.current?.focus?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onIndex((index + 1) % images.length);
      if (e.key === "ArrowLeft") onIndex((index - 1 + images.length) % images.length);
      if (e.key === "Tab") {
        const f = [...document.querySelectorAll(".lightbox button")];
        const i = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length]?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, index, images.length, onClose, onIndex]);

  if (!open) return null;
  const img = images[index];

  // Portal to <body>: the blurred panel would otherwise become the
  // containing block for this fixed overlay and clip it.
  return createPortal(
    <div
      className="lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`Image ${index + 1} of ${images.length}`}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touch.current === null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 50) onIndex((index + (dx < 0 ? 1 : -1) + images.length) % images.length);
        touch.current = null;
      }}
    >
      <figure className="lightbox__figure">
        <img src={img.src} alt={img.alt} width={img.w} height={img.h} />
        <figcaption className="mono-label">
          {pad(index + 1)} / {pad(images.length)} · {img.alt}
        </figcaption>
      </figure>
      <button ref={closeRef} className="icon-btn lightbox__close" onClick={onClose} aria-label="Close">
        <IconClose />
      </button>
      {images.length > 1 && (
        <>
          <button className="icon-btn lightbox__prev" onClick={() => onIndex((index - 1 + images.length) % images.length)} aria-label="Previous image">
            <IconArrowLeft />
          </button>
          <button className="icon-btn lightbox__next" onClick={() => onIndex((index + 1) % images.length)} aria-label="Next image">
            <IconArrowRight />
          </button>
        </>
      )}
    </div>,
    document.body
  );
}
