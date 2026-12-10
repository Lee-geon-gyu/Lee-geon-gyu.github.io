import { useEffect } from 'react';

const clamp = (value, limit = 1) => Math.max(-limit, Math.min(limit, value));

export function useParallax(root, view) {
  useEffect(() => {
    const element = root.current;
    const position = view.current;
    const scrollPositions = new WeakMap();
    let pointerX = 0;
    let pointerY = 0;
    let scrollPush = 0;
    let pageScroll = window.scrollY;
    let frame = 0;
    let lastTime = 0;

    function update(now) {
      frame = 0;
      const delta = lastTime ? Math.min(now - lastTime, 64) : 16;
      lastTime = now;
      const follow = 1 - Math.exp(-delta / 120);
      scrollPush *= Math.exp(-delta / 185);
      const y = clamp(pointerY * .78 + scrollPush * .72);
      position.x += (pointerX - position.x) * follow;
      position.y += (y - position.y) * follow;
      const moving = Math.abs(pointerX - position.x) > .001 || Math.abs(y - position.y) > .001 || Math.abs(scrollPush) > .001;
      if (!moving) {
        position.x = pointerX;
        position.y = pointerY * .78;
        scrollPush = 0;
        lastTime = 0;
      }
      element.style.setProperty('--parallax-x', position.x.toFixed(4));
      element.style.setProperty('--parallax-y', position.y.toFixed(4));
      if (moving) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    function resetPointer() {
      pointerX = pointerY = 0;
      schedule();
    }

    function trackPoint(point, target) {
      if (target.closest?.('dialog[open]')) return;
      pointerX = clamp(2 * point.clientX / window.innerWidth - 1);
      pointerY = clamp(2 * point.clientY / window.innerHeight - 1);
      schedule();
    }

    function onPointerMove(event) {
      if (event.pointerType !== 'touch') trackPoint(event, event.target);
    }

    function onTouchMove(event) {
      if (event.touches.length === 1) trackPoint(event.touches[0], event.target);
    }

    function onScroll(event) {
      const target = event.target;
      const isPage = target === document;
      if (!isPage && !target.hasAttribute?.('data-section-scroll')) return;
      const next = isPage ? window.scrollY : target.scrollTop;
      const previous = isPage ? pageScroll : scrollPositions.get(target) ?? 0;
      if (isPage) pageScroll = next;
      else scrollPositions.set(target, next);
      const distance = next - previous;
      if (!distance || Math.abs(distance) > window.innerHeight * .45) return;
      scrollPush = clamp(distance / Math.max(12, window.innerHeight * .026));
      schedule();
    }

    const listeners = [
      [window, 'pointermove', onPointerMove],
      [document.documentElement, 'pointerleave', resetPointer],
      [window, 'blur', resetPointer],
      [window, 'touchmove', onTouchMove],
      [window, 'touchend', resetPointer],
      [window, 'touchcancel', resetPointer],
    ];
    for (const [target, event, listener] of listeners) target.addEventListener(event, listener, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true, capture: true });
    return () => {
      cancelAnimationFrame(frame);
      for (const [target, event, listener] of listeners) target.removeEventListener(event, listener);
      window.removeEventListener('scroll', onScroll, true);
      position.x = position.y = 0;
      element.style.removeProperty('--parallax-x');
      element.style.removeProperty('--parallax-y');
    };
  }, [root, view]);
}
