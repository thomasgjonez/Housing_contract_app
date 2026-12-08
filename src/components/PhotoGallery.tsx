"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ListingPhoto } from "./ListingPhoto";
import { IconChevronLeft, IconChevronRight, IconExpand, IconX } from "./Icons";

const SWIPE_THRESHOLD = 60;

/**
 * A listing's photos: the grid on the listing page, and a fullscreen,
 * swipeable viewer when one is clicked. Falls back to the plain mountain-scene
 * placeholder (no viewer) when there are no photos.
 */
export function PhotoGallery({ photos, complex, id }: { photos: string[]; complex: string; id: number }) {
  const [open, setOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [mounted, setMounted] = useState(false);
  const count = photos.length;

  // Portal straight to <body>: the page layout's header sits in its own,
  // higher stacking context than <main>, so a merely-high z-index here would
  // still render behind it without a portal.
  useEffect(() => setMounted(true), []);

  const openAt = (i: number) => {
    setIndex(i);
    setOpen(true);
  };
  const go = (delta: number) => setIndex((i) => (i + delta + count) % count);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (count === 0) {
    return <ListingPhoto photo={null} complex={complex} id={id} className="h-72 w-full rounded-[20px] sm:h-96" />;
  }

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -SWIPE_THRESHOLD) go(1);
    else if (info.offset.x > SWIPE_THRESHOLD) go(-1);
  }

  return (
    <>
      <div className={`grid gap-2 overflow-hidden rounded-[28px] bg-white p-2.5 shadow-soft ${count > 1 ? "sm:grid-cols-[2fr_1fr]" : ""}`}>
        <button type="button" onClick={() => openAt(0)} className="group relative overflow-hidden rounded-[20px]">
          <ListingPhoto photo={photos[0]} complex={complex} id={id} className="h-72 w-full transition duration-300 group-hover:scale-[1.03] sm:h-96" />
          <ExpandHint />
        </button>
        {count > 1 && (
          <div className="hidden grid-rows-2 gap-2 sm:grid">
            {photos.slice(1, 3).map((p, i) => (
              <button key={p} type="button" onClick={() => openAt(i + 1)} className="group relative overflow-hidden rounded-[20px]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p} alt="" className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
                <ExpandHint />
              </button>
            ))}
          </div>
        )}
      </div>
      {count > 3 && (
        <div className="flex gap-2 overflow-x-auto">
          {photos.slice(3).map((p, i) => (
            <button key={p} type="button" onClick={() => openAt(i + 3)} className="h-24 w-32 shrink-0 overflow-hidden rounded-2xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}

      {mounted &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                className="fixed inset-0 z-[1100] flex flex-col bg-brand-900/95 backdrop-blur-sm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18 }}
                onClick={() => setOpen(false)}
                role="dialog"
                aria-modal="true"
                aria-label={`${complex} photos`}
              >
                <div className="flex items-center justify-between p-4">
                  <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white">
                    {index + 1} / {count}
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setOpen(false);
                    }}
                    className="rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20"
                    aria-label="Close"
                  >
                    <IconX className="h-5 w-5" />
                  </button>
                </div>

                <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 pb-4 sm:px-16" onClick={(e) => e.stopPropagation()}>
                  <AnimatePresence initial={false} mode="wait">
                    <motion.img
                      key={index}
                      src={photos[index]}
                      alt={`${complex} photo ${index + 1}`}
                      className="max-h-full max-w-full touch-none select-none rounded-2xl object-contain shadow-lift"
                      drag="x"
                      dragSnapToOrigin
                      dragElastic={0.6}
                      onDragEnd={onDragEnd}
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                    />
                  </AnimatePresence>

                  {count > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          go(-1);
                        }}
                        className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:left-6"
                        aria-label="Previous photo"
                      >
                        <IconChevronLeft className="h-6 w-6" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          go(1);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-2.5 text-white transition hover:bg-white/20 sm:right-6"
                        aria-label="Next photo"
                      >
                        <IconChevronRight className="h-6 w-6" />
                      </button>
                    </>
                  )}
                </div>

                {count > 1 && (
                  <div className="flex justify-center gap-1.5 pb-5" onClick={(e) => e.stopPropagation()}>
                    {photos.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setIndex(i)}
                        className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-sunset-500" : "w-1.5 bg-white/30 hover:bg-white/50"}`}
                        aria-label={`Go to photo ${i + 1}`}
                      />
                    ))}
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}

function ExpandHint() {
  return (
    <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-brand-900/60 px-2.5 py-1 text-xs font-medium text-white opacity-0 shadow-soft backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100">
      <IconExpand className="h-3.5 w-3.5" /> View
    </span>
  );
}
