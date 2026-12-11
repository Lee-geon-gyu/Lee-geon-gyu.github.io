import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { CursorLayer } from './PortfolioCursor.jsx';
import { ProjectWater } from './ProjectWater.jsx';
import { StarField } from './StarField.jsx';
import diamondMark from './assets/header-diamond.svg';
import menuArt from './assets/menu-space.webp';
import './responsive-menu.css';

export function MenuOverlay({ label, closeLabel = '메뉴 닫기', artTitle, renderTrigger, children, credits = false, available = true }) {
  const id = useId();
  const dialog = useRef(null);
  const reveal = useRef(null);
  const afterClose = useRef(null);
  const historyEntry = useRef(null);
  const goingBack = useRef(false);
  const water = useRef({ x: .5, y: .5, active: false });
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (credits) return;
    const desktop = window.matchMedia('(width > 1280px)');
    const menu = dialog.current;
    const closeOnDesktop = () => {
      if (desktop.matches && menu.open) menu.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, [credits]);

  function show() {
    if (!dialog.current.open) {
      water.current.active = false;
      dialog.current.showModal();
      reveal.current.scrollTop = 0;
      setOpen(true);
    }
    setClosing(false);
  }

  function openMenu() {
    if (!available || dialog.current.open || closing) return;
    if (credits) {
      historyEntry.current = id;
      window.history.pushState({ ...window.history.state, portfolioCredits: id }, '');
    }
    show();
  }

  function animateClose(onClosed) {
    if (!dialog.current.open || closing) return;
    afterClose.current = onClosed;
    const panel = reveal.current;
    panel.style.setProperty('--menu-exit-start', getComputedStyle(panel).clipPath);
    setClosing(true);
  }

  function closeMenu(onClosed) {
    if (goingBack.current || !dialog.current.open || closing) return;
    if (credits && window.history.state?.portfolioCredits === historyEntry.current) {
      goingBack.current = true;
      window.history.back();
    } else {
      animateClose(onClosed);
    }
  }

  const syncHistory = useEffectEvent((event) => {
    goingBack.current = false;
    if (available && historyEntry.current && event.state?.portfolioCredits === historyEntry.current) {
      show();
    } else {
      animateClose();
    }
  });

  useEffect(() => {
    if (!credits) return;
    const onPopState = (event) => syncHistory(event);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [credits]);

  function finishClose() {
    const navigate = afterClose.current;
    afterClose.current = null;
    setOpen(false);
    setClosing(false);
    navigate?.();
  }

  function trackWater(event) {
    if (event.pointerType === 'touch') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    water.current.x = (event.clientX - bounds.left) / bounds.width;
    water.current.y = 1 - (event.clientY - bounds.top) / bounds.height;
    water.current.active = true;
  }

  return (
    <>
      {renderTrigger({ 'aria-haspopup': 'dialog', 'aria-expanded': open, 'aria-controls': id, onClick: openMenu })}
      <dialog ref={dialog} id={id} className={credits ? 'responsive-menu logo-credits' : 'responsive-menu'}
        aria-label={label} lang={credits ? 'en' : undefined} data-closing={closing}
        onCancel={event => { event.preventDefault(); closeMenu(); }} onClose={finishClose}>
        <CursorLayer />
        <div ref={reveal} className="responsive-menu-reveal" inert={closing}
          onAnimationEnd={event => {
            if (event.target === event.currentTarget && event.animationName === 'responsive-menu-out') dialog.current.close();
          }}>
          {open && <StarField />}
          <div className="responsive-menu-layout">
            <button className="responsive-menu-close" type="button" aria-label={closeLabel} onClick={() => closeMenu()}>
              <span className="responsive-menu-exit-icon" aria-hidden="true"><ArrowRight /></span>
            </button>
            <div className="responsive-menu-art" onPointerMove={trackWater} onPointerLeave={() => { water.current.active = false; }}>
              {open && <ProjectWater src={menuArt} position="0% var(--menu-art-focus, 50%)" pointer={water} />}
              <div className="responsive-menu-brand">{artTitle}</div>
            </div>
            <div className="responsive-menu-panel">{children(closeMenu)}</div>
            <img className="responsive-menu-diamond" src={diamondMark} alt="" />
          </div>
        </div>
      </dialog>
    </>
  );
}
