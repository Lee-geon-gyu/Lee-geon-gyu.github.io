import { useEffect, useId, useRef } from 'react';

function WaterFilter({ id, scale }) {
  return (
    <filter id={id} colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency=".009 .013" numOctaves="1" seed="7" result="surface">
        <animate attributeName="baseFrequency" values=".009 .013;.012 .01;.009 .013" dur="9s" repeatCount="indefinite" />
      </feTurbulence>
      <feDisplacementMap in="SourceGraphic" in2="surface" scale={scale} xChannelSelector="R" yChannelSelector="G" />
    </filter>
  );
}

export function ProjectWater({ src, position, pointer, enabled = true }) {
  const image = useRef(null);
  const canvas = useRef(null);
  const fallback = useRef(null);
  const filterId = useId();
  const hoverFilterId = `${filterId}-hover`;

  useEffect(() => {
    if (!enabled) return;
    const photo = image.current;
    const surface = canvas.current;
    const ripple = fallback.current;
    let cancelled = false;
    let dispose;
    let fallbackFrame;
    let previousPosition;

    function followPointer() {
      const { x, y, active } = pointer.current;
      ripple.toggleAttribute('data-water-hover', active);
      if (active) {
        const position = `${x * 100}% ${(1 - y) * 100}%`;
        if (position !== previousPosition) {
          ripple.style.setProperty('--project-water-hover-position', position);
          previousPosition = position;
        }
      }
      fallbackFrame = requestAnimationFrame(followPointer);
    }

    function syncFallback() {
      cancelAnimationFrame(fallbackFrame);
      if (!surface.hasAttribute('data-water-ready')) fallbackFrame = requestAnimationFrame(followPointer);
    }

    async function start() {
      if (!photo.naturalWidth) return;
      try {
        const [{ mountProjectWater }] = await Promise.all([import('./project-water.js'), photo.decode()]);
        if (!cancelled) dispose = mountProjectWater(surface, photo, pointer);
      } catch {
        if (!cancelled) surface.removeAttribute('data-water-ready');
      }
    }

    const observer = new MutationObserver(syncFallback);
    observer.observe(surface, { attributes: true, attributeFilter: ['data-water-ready'] });
    syncFallback();
    if (photo.complete) start();
    else photo.addEventListener('load', start, { once: true });

    return () => {
      cancelled = true;
      photo.removeEventListener('load', start);
      observer.disconnect();
      cancelAnimationFrame(fallbackFrame);
      dispose?.();
    };
  }, [enabled, pointer, src]);

  return (
    <div className="project-water-media">
      <img ref={image} className="project-detail-bg project-water-still" src={src} alt="" draggable={false}
        style={{ objectPosition: position, '--project-water-fallback': enabled ? `url("#${filterId}")` : undefined }} />
      {enabled && (
        <>
          <canvas ref={canvas} className="project-detail-bg project-detail-water" aria-hidden="true" />
          <img ref={fallback} className="project-detail-bg project-water-ripple" src={src} alt="" draggable={false}
            style={{ objectPosition: position, filter: `url("#${hoverFilterId}")` }} />
          <svg className="project-water-definitions" width="0" height="0" aria-hidden="true">
            <WaterFilter id={filterId} scale="8" />
            <WaterFilter id={hoverFilterId} scale="16" />
          </svg>
        </>
      )}
    </div>
  );
}
