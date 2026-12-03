import { ArrowRight } from '@phosphor-icons/react/dist/csr/ArrowRight';
import { EnvelopeSimple } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { List } from '@phosphor-icons/react/dist/csr/List';
import { Phone } from '@phosphor-icons/react/dist/csr/Phone';
import { useEffect, useId, useRef, useState } from 'react';
import { CursorLayer } from './PortfolioCursor.jsx';
import { ProjectWater } from './ProjectWater.jsx';
import { StarField } from './StarField.jsx';
import diamondMark from './assets/header-diamond.svg';
import menuArt from './assets/menu-space.webp';
import './responsive-menu.css';

const imageDirectory = import.meta.env.BASE_URL + 'images/';

export function ResponsiveMenu({ subtitle, title, children }) {
  const id = useId();
  const dialog = useRef(null);
  const reveal = useRef(null);
  const afterClose = useRef(null);
  const water = useRef({ x: .5, y: .5, active: false });
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const desktop = window.matchMedia('(width > 1280px)');
    const menu = dialog.current;
    const closeOnDesktop = () => {
      if (desktop.matches && menu.open) menu.close();
    };
    desktop.addEventListener('change', closeOnDesktop);
    return () => desktop.removeEventListener('change', closeOnDesktop);
  }, []);

  function openMenu() {
    if (closing) return;
    water.current.active = false;
    dialog.current.showModal();
    setOpen(true);
  }

  function closeMenu(onClosed) {
    if (!dialog.current.open || closing) return;
    afterClose.current = onClosed;
    const panel = reveal.current;
    panel.style.setProperty('--menu-exit-start', getComputedStyle(panel).clipPath);
    setClosing(true);
  }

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
      <button className="menu-toggle" type="button" aria-label="메뉴 열기"
        aria-haspopup="dialog" aria-expanded={open} aria-controls={id} onClick={openMenu}>
        <List aria-hidden="true" />
      </button>
      <dialog ref={dialog} id={id} className="responsive-menu" aria-label="전체 메뉴" data-closing={closing}
        onCancel={event => { event.preventDefault(); closeMenu(); }}
        onClose={finishClose}>
        <CursorLayer />
        <div ref={reveal} className="responsive-menu-reveal" inert={closing}
          onAnimationEnd={event => {
            if (event.target === event.currentTarget && event.animationName === 'responsive-menu-out') dialog.current.close();
          }}>
          {open && <StarField />}
          <div className="responsive-menu-layout">
            <button className="responsive-menu-close" type="button" aria-label="메뉴 닫기" onClick={() => closeMenu()}>
              <span className="responsive-menu-exit-icon" aria-hidden="true"><ArrowRight /></span>
            </button>
            <div className="responsive-menu-art" onPointerMove={trackWater}
              onPointerLeave={() => { water.current.active = false; }}>
              {open && <ProjectWater src={menuArt} position="0% var(--menu-art-focus, 50%)" pointer={water} />}
              <div className="responsive-menu-brand">
                <span className="responsive-menu-subtitle" lang="en">{subtitle}</span>
                <span className="responsive-menu-title" lang="en">{title}</span>
              </div>
            </div>
            <div className="responsive-menu-panel">
              <nav className="responsive-menu-nav" aria-label="주 메뉴">
                <p className="responsive-menu-label" lang="en">Main</p>
                <ul>{children(closeMenu)}</ul>
              </nav>
              <address className="responsive-menu-details">
                <p><Phone aria-hidden="true" /><span>010-8739-7139</span></p>
                <p><EnvelopeSimple aria-hidden="true" /><span>gungyu0203@naver.com</span></p>
                <div className="responsive-menu-socials">
                  <a href="https://velog.io/@gungyu0203/posts" aria-label="Velog"><img className="responsive-menu-velog" src={imageDirectory + 'velog.svg'} alt="" width="24" height="24" /></a>
                  <a href="https://github.com/Lee-geon-gyu" aria-label="GitHub"><img src={imageDirectory + 'github.svg'} alt="" width="24" height="24" /></a>
                </div>
              </address>
            </div>
            <img className="responsive-menu-diamond" src={diamondMark} alt="" />
          </div>
        </div>
      </dialog>
    </>
  );
}
