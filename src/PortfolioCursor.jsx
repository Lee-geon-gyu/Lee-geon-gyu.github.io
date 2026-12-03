import { useEffect, useRef } from 'react';

export function CursorLayer({ layerRef }) {
  return <span ref={layerRef} className="portfolio-cursor" aria-hidden="true"><span /></span>;
}

export function PortfolioCursor() {
  const layerRef = useRef(null);

  useEffect(() => {
    const pageLayer = layerRef.current;
    const portfolio = pageLayer.parentElement;
    const pointerEvents = ['pointerover', 'pointermove', 'pointerdown', 'pointerup'];

    function hide() {
      portfolio.removeAttribute('data-cursor-active');
    }

    function update(event) {
      if (event.pointerType !== 'mouse') {
        hide();
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const hovered = Boolean(target?.closest('a[href], button:enabled'));
      const dialogLayer = target?.closest('dialog[open]')?.querySelector(':scope > .portfolio-cursor');
      const pressed = Boolean(event.buttons & 1);
      for (const layer of dialogLayer ? [pageLayer, dialogLayer] : [pageLayer]) {
        layer.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0)`;
        layer.toggleAttribute('data-hover', hovered);
        layer.toggleAttribute('data-pressed', pressed);
      }
      portfolio.setAttribute('data-cursor-active', '');
    }

    function leave(event) {
      if (!event.relatedTarget) hide();
    }

    for (const type of pointerEvents) document.addEventListener(type, update, { passive: true });
    document.addEventListener('pointerout', leave);
    document.addEventListener('pointercancel', hide);
    window.addEventListener('blur', hide);

    return () => {
      for (const type of pointerEvents) document.removeEventListener(type, update);
      document.removeEventListener('pointerout', leave);
      document.removeEventListener('pointercancel', hide);
      window.removeEventListener('blur', hide);
      hide();
    };
  }, []);

  return <CursorLayer layerRef={layerRef} />;
}
