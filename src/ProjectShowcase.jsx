import { useRef } from 'react';
import { ProjectActions, ProjectBackButton, ProjectInfo, ProjectMark, ProjectTagline } from './ProjectContent.jsx';
import { ProjectWater } from './ProjectWater.jsx';
import { projectCategories, projectWorks } from './project-data.js';
import './project-showcase.css';

export function ProjectShowcase({ selected, interactive, onStep, onBack }) {
  const drag = useRef(null);
  const photo = useRef(null);
  const water = useRef({ x: .5, y: .5, active: false });
  const { categoryIndex, projectIndex } = projectWorks[selected];
  const { name: categoryName, projects } = projectCategories[categoryIndex];

  function startDrag(event) {
    if (!interactive || event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a, button')) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moving: false };
  }

  function trackWater(event) {
    if (interactive && photo.current && event.pointerType !== 'touch') {
      const bounds = photo.current.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = 1 - (event.clientY - bounds.top) / bounds.height;
      Object.assign(water.current, { x, y, active: x >= 0 && x <= 1 && y >= 0 && y <= 1 });
    }
  }

  function trackPointer(event) {
    trackWater(event);
    const start = drag.current;
    if (!start || start.id !== event.pointerId || start.moving) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8) return;
    start.moving = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishDrag(event) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    drag.current = null;
    if (event.type !== 'pointerup' || !start.moving) return;
    const dx = start.x - event.clientX;
    const dy = start.y - event.clientY;
    const distance = Math.abs(dx) > Math.abs(dy) ? dx : dy;
    if (Math.abs(distance) >= 40) onStep(Math.sign(distance));
  }

  function leaveShowcase(event) {
    water.current.active = false;
    if (!drag.current?.moving) finishDrag(event);
  }

  return (
    <div className="project-showcase" data-interactive={interactive} onPointerEnter={trackWater} onPointerMove={trackPointer}
      onPointerDown={startDrag} onPointerUp={finishDrag} onPointerCancel={finishDrag}
      onLostPointerCapture={finishDrag} onPointerLeave={leaveShowcase}>
      <div className="project-showcase-backgrounds" aria-hidden="true">
        {projects.map((project, index) => {
          const current = index === projectIndex;
          if (Math.abs(index - projectIndex) > 1) return null;
          return (
            <div key={project.name} className="project-showcase-photo" data-current={current} ref={current ? photo : undefined}>
              <ProjectWater src={import.meta.env.BASE_URL + project.image} pointer={water}
                position={project.photoPosition} enabled={current && interactive} />
            </div>
          );
        })}
      </div>
      <div className="project-showcase-content">
        {interactive && <ProjectBackButton label="카테고리 목록으로 돌아가기" onBack={onBack} />}
        <p className="visually-hidden" aria-live="polite">{interactive ? categoryName + ' · ' + projects[projectIndex].name : ''}</p>
        {projects.map((project, index) => {
          const current = index === projectIndex;
          return (
            <article key={project.name} className="project-showcase-slide" data-current={current}
              data-offset={Math.sign(index - projectIndex)} aria-hidden={!current || !interactive} inert={!current || !interactive}>
              <ProjectMark project={project} />
              <ProjectTagline project={project} />
              <ProjectActions project={project} />
              <ProjectInfo project={project} />
            </article>
          );
        })}
      </div>
    </div>
  );
}
