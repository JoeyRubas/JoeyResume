import React, { useEffect, useRef } from 'react';
import './styles.css';

interface ImageComparisonProps {
  startPct?: number;
  animateOnFinish?: boolean;
}

const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

const ImageComparison: React.FC<ImageComparisonProps> = ({
  startPct = 98,
  animateOnFinish,
}) => {
  const widgetRef = useRef<HTMLDivElement>(null);
  const oldImgRef = useRef<HTMLImageElement>(null);
  const modernImgRef = useRef<HTMLImageElement>(null);
  const dividerRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const pctRef = useRef<number>(startPct);
  const animatingRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const applySplit = (v: number) => {
    const clamped = Math.max(0, Math.min(100, v));
    pctRef.current = clamped;
    if (oldImgRef.current) {
      oldImgRef.current.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    }
    if (modernImgRef.current) {
      modernImgRef.current.style.clipPath = `inset(0 0 0 ${clamped}%)`;
    }
    if (dividerRef.current) {
      dividerRef.current.style.left = `${clamped}%`;
      dividerRef.current.setAttribute('aria-valuenow', String(Math.round(clamped)));
    }
    if (labelRef.current) {
      labelRef.current.textContent = `${Math.round(clamped)}%`;
    }
  };

  const stopAnimation = () => {
    animatingRef.current = false;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => {
    applySplit(startPct);
    return () => stopAnimation();
  }, [startPct]);

  useEffect(() => {
    if (!animateOnFinish) return;
    animatingRef.current = true;
    const duration = 2500;

    const runSweep = () => {
      if (!animatingRef.current) return;
      const from = pctRef.current;
      const to = from < 50 ? 98 : 2;
      const startTime = performance.now();

      const step = (now: number) => {
        if (!animatingRef.current) return;
        const progress = Math.min(1, (now - startTime) / duration);
        const current = from + (to - from) * easeInOutCubic(progress);
        applySplit(current);
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(step);
        } else {
          timeoutRef.current = window.setTimeout(runSweep, 2500);
        }
      };

      rafRef.current = requestAnimationFrame(step);
    };

    runSweep();
    return () => stopAnimation();
  }, [animateOnFinish]);

  const moveTo = (clientX: number) => {
    const rect = widgetRef.current
      ?.querySelector('.image-comparison-inner')
      ?.getBoundingClientRect();
    if (!rect) return;
    stopAnimation();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    applySplit(pct);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    moveTo(e.clientX);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (e.buttons !== 1) return;
    moveTo(e.clientX);
  };

  const onTouchStart = (e: React.TouchEvent) => {
    if (e.touches[0]) moveTo(e.touches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    if (e.touches[0]) moveTo(e.touches[0].clientX);
  };

  return (
    <div className="image-comparison-widget" ref={widgetRef}>
      <div className="image-comparison-inner">
        <picture>
          <source srcSet="/old-site.avif" type="image/avif" />
          <source srcSet="/old-site.webp" type="image/webp" />
          <img
            ref={oldImgRef}
            src="/old-site.jpg"
            alt="Old site"
            className="old-site-image"
            width={900}
            height={1076}
            fetchPriority="high"
            decoding="async"
            style={{ clipPath: `inset(0 ${100 - startPct}% 0 0)` }}
            draggable={false}
          />
        </picture>
        <picture>
          <source srcSet="/modern-site.avif" type="image/avif" />
          <source srcSet="/modern-site.webp" type="image/webp" />
          <img
            ref={modernImgRef}
            src="/modern-site.jpg"
            alt="Modern site"
            className="modern-site-image"
            width={900}
            height={1076}
            fetchPriority="high"
            decoding="async"
            style={{ clipPath: `inset(0 0 0 ${startPct}%)` }}
            draggable={false}
          />
        </picture>
        <div
          ref={dividerRef}
          className="image-comparison-divider"
          style={{ left: `${startPct}%` }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onTouchStart={onTouchStart}
          onTouchMove={onTouchMove}
          role="slider"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(startPct)}
          aria-label="Before/after slider"
        >
          <span className="handle" />
        </div>
        <div ref={labelRef} className="image-comparison-label">
          {Math.round(startPct)}%
        </div>
      </div>
    </div>
  );
};

export default ImageComparison;
