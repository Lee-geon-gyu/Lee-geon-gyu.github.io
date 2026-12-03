import { useCallback, useEffect, useRef, useState } from 'react';
import { ProjectActions, ProjectBackButton, ProjectInfo, ProjectMark, ProjectTagline } from './ProjectContent.jsx';
import { ProjectWater } from './ProjectWater.jsx';
import './project-detail.css';

const assetBase = import.meta.env.BASE_URL;
const slideDuration = 1380;

function ProjectSlide({ project, current, entering, first, waterPointer, onBack }) {
  return (
    <article className="project-detail-slide" data-current={current} aria-hidden={!current} inert={!current}>
      <ProjectWater src={assetBase + project.image} pointer={waterPointer} position={project.photoPosition} />
      <ProjectMark project={project} split={first} />
      <ProjectTagline project={project} split={first} />
      <ProjectActions project={project} entering={entering} />
      <ProjectInfo project={project} split={first} />
      <ProjectBackButton entering={entering} onBack={onBack} />
    </article>
  );
}

export function ProjectDetail({ category, initialIndex, dialog, children, onBackgroundShown }) {
  const [selected, setSelected] = useState(initialIndex);
  const [entering, setEntering] = useState(true);
  const deck = useRef(null);
  const current = useRef(initialIndex);
  const position = useRef(initialIndex);
  const waterPointer = useRef({ x: .5, y: .5, active: false });
  const pointer = useRef(null);
  const slideFrame = useRef(0);
  const scrollEnd = useRef(0);
  const { projects } = category;
  const lastIndex = projects.length - 1;

  const seek = useCallback(value => {
    const page = Math.max(0, Math.min(lastIndex, value));
    position.current = page;
    const direction = page < current.current ? -1 : 1;
    const start = direction === 1 ? Math.floor(page) : Math.ceil(page);
    const progress = Math.abs(page - start);
    const seam = direction === 1 ? 1 - progress : progress;
    const gap = .027 * Math.sin(progress * Math.PI);
    const leftEdge = Math.max(0, seam - gap);
    const rightEdge = Math.min(1, seam + gap);
    const radius = `${22 * Math.sin(progress * Math.PI)}px`;

    Array.from(deck.current.children).forEach((card, index) => {
      const outgoing = index === start;
      const incoming = progress > 0 && index === start + direction;
      card.style.visibility = outgoing || incoming ? 'visible' : 'hidden';
      if (!outgoing && !incoming) return;

      const onLeft = direction === 1 ? outgoing : incoming;
      card.style.clipPath = progress === 0 ? 'none' : onLeft
        ? `inset(0 ${(1 - leftEdge) * 100}% 0 0 round 0 ${radius} ${radius} 0)`
        : `inset(0 0 0 ${rightEdge * 100}% round ${radius} 0 0 ${radius})`;
    });
  }, [lastIndex]);

  const stopScroll = useCallback(() => {
    cancelAnimationFrame(slideFrame.current);
    clearTimeout(scrollEnd.current);
    slideFrame.current = 0;
    scrollEnd.current = 0;
  }, []);

  const goTo = useCallback(index => {
    const next = Math.max(0, Math.min(lastIndex, index));
    const start = position.current;
    const delta = next - start;
    const duration = slideDuration * Math.max(.35, Math.min(1, Math.abs(delta)));
    stopScroll();

    function commit() {
      current.current = next;
      seek(next);
      setSelected(next);
      slideFrame.current = 0;
    }

    if (Math.abs(delta) < .001) {
      commit();
      return;
    }

    let started;
    function slide(now) {
      started ??= now;
      const progress = Math.min(1, (now - started) / duration);
      const eased = progress * progress * (3 - 2 * progress);
      seek(start + delta * eased);
      if (progress < 1) slideFrame.current = requestAnimationFrame(slide);
      else commit();
    }

    slideFrame.current = requestAnimationFrame(slide);
  }, [lastIndex, seek, stopScroll]);

  const move = useCallback(direction => {
    if (entering || slideFrame.current || scrollEnd.current) return;
    goTo(current.current + direction);
  }, [entering, goTo]);

  useEffect(() => {
    if (!projects.length) return;
    const viewport = dialog.current;
    const trackViewport = deck.current;
    let lastWheel = -Infinity;
    let distance = 0;
    let consumed = false;
    seek(current.current);

    function handleWheel(event) {
      if (event.ctrlKey || lastIndex < 1) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      if (!horizontal && (window.innerWidth < 768 || viewport.scrollHeight > viewport.clientHeight + 1)) return;
      event.preventDefault();
      if (entering) return;

      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? trackViewport.clientWidth : 1;
      if (horizontal) {
        stopScroll();
        const displacement = event.deltaX * unit / trackViewport.clientWidth * .58;
        seek(position.current + displacement);
        scrollEnd.current = window.setTimeout(() => {
          const offset = position.current - current.current;
          const nearest = Math.round(position.current);
          goTo(nearest === current.current && Math.abs(offset) > 0.08
            ? current.current + Math.sign(offset)
            : nearest);
        }, 140);
        return;
      }

      if (event.timeStamp - lastWheel > 160) {
        distance = 0;
        consumed = false;
      }
      lastWheel = event.timeStamp;
      distance += event.deltaY * unit;
      if (consumed || Math.abs(distance) < 24) return;
      consumed = true;
      move(Math.sign(distance));
    }

    function handleKey(event) {
      if (lastIndex < 1 || !viewport.open || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || event.repeat) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      event.preventDefault();
      move(event.key === 'ArrowLeft' ? -1 : 1);
    }

    viewport.addEventListener('wheel', handleWheel, { passive: false });
    document.addEventListener('keydown', handleKey, true);
    return () => {
      viewport.removeEventListener('wheel', handleWheel);
      document.removeEventListener('keydown', handleKey, true);
      stopScroll();
    };
  }, [dialog, entering, goTo, lastIndex, move, projects.length, seek, stopScroll]);

  function startSwipe(event) {
    if (entering || lastIndex < 1 || !event.isPrimary || event.button !== 0 || event.target.closest('a, button')) return;
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
  }

  function dragCards(event) {
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
      const bounds = deck.current.getBoundingClientRect();
      const next = waterPointer.current;
      next.x = (event.clientX - bounds.left) / bounds.width;
      next.y = 1 - (event.clientY - bounds.top) / bounds.height;
      next.active = next.x >= 0 && next.x <= 1 && next.y >= 0 && next.y <= 1;
    }

    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (!start.dragging) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(event.clientY - start.y)) return;
      stopScroll();
      start.dragging = true;
      start.page = position.current;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    seek(start.page - dx / deck.current.clientWidth * .8);
  }

  function endSwipe(event) {
    const start = pointer.current;
    if (!start || start.id !== event.pointerId) return;
    pointer.current = null;
    if (!start.dragging) return;
    const dx = start.x - event.clientX;
    const direction = event.type === 'pointerup' && Math.abs(dx) > 40 ? Math.sign(dx) : 0;
    goTo(direction ? current.current + direction : Math.round(position.current));
  }

  function finishEntrance(event) {
    if (event.target === event.currentTarget && event.animationName === 'project-detail-panel-in') {
      onBackgroundShown();
    }
    if (event.animationName === 'project-detail-buttons-in' && event.target.classList.contains('project-detail-actions')) setEntering(false);
    if (!projects.length && event.animationName === 'project-detail-header-in') setEntering(false);
  }

  function closeDetail() {
    dialog.current.close();
  }

  return (
    <>
      <div className="project-detail-header" data-entering={entering} onAnimationEnd={finishEntrance}>{children}</div>
      <div className="project-detail-panel" data-entering={entering} onAnimationEnd={finishEntrance}
        style={{ '--tagline-length': projects[initialIndex]?.tagline.length ?? 0 }}>
        <h2 id="project-detail-title" className="visually-hidden">{category.name} 프로젝트</h2>
        {projects.length ? (
          <>
            <div className="project-deck" ref={deck} onPointerDown={startSwipe}
              onPointerMove={dragCards} onPointerLeave={() => { waterPointer.current.active = false; }}
              onPointerUp={endSwipe} onPointerCancel={endSwipe} onLostPointerCapture={endSwipe}>
              {projects.map((project, index) => (
                <ProjectSlide key={project.name} project={project} current={index === selected} entering={entering}
                  first={index === initialIndex} waterPointer={waterPointer} onBack={closeDetail} />
              ))}
            </div>
            {lastIndex > 0 && (
              <p className="project-detail-progress" aria-live="polite">
                <span className="visually-hidden">{projects[selected].name}, </span>{selected + 1} / {projects.length}
              </p>
            )}
          </>
        ) : (
          <div className="project-detail-empty">
            <p>{category.name}</p>
            <p>등록된 프로젝트가 없습니다.</p>
            <ProjectBackButton entering={entering} onBack={closeDetail} />
          </div>
        )}
      </div>
    </>
  );
}
