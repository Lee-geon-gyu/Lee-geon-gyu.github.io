import { useEffect, useLayoutEffect, useRef } from 'react';
import { CursorLayer } from './PortfolioCursor.jsx';
import { ProjectCategoryPicker } from './ProjectCategoryPicker.jsx';
import { ProjectDetail } from './ProjectDetail.jsx';
import { ProjectShowcase } from './ProjectShowcase.jsx';
import { projectCategories } from './project-data.js';
import { RollButtonLabel } from './RollButtonLabel.jsx';
import './project-gallery.css';

export const projectEntryTiming = { exit: 580, center: 1050, pause: 230, rise: 1250, mark: 860 };

function ProjectCardPreview({ selected, onSelect, entry, onEntryChange, onNavigate, renderDetailHeader }) {
  const dialog = useRef(null);
  const titles = useRef(null);
  const category = projectCategories[selected];
  const count = category.projects.length;

  useLayoutEffect(() => {
    const animation = titles.current.animate([
      { '--project-count-current': 0 },
      { '--project-count-current': count },
    ], { duration: 400, delay: 100, fill: 'both' });
    return () => animation.cancel();
  }, [count, selected]);

  useLayoutEffect(() => {
    if (entry === 'leaving' && !dialog.current.open) dialog.current.showModal();
  }, [entry]);

  useEffect(() => {
    if (entry !== 'centered') return;
    const timer = window.setTimeout(() => {
      if (dialog.current.open) onEntryChange('opening');
    }, projectEntryTiming.pause);
    return () => window.clearTimeout(timer);
  }, [entry, onEntryChange]);

  function openProjects() {
    if (entry === 'idle') onEntryChange('leaving');
  }

  function navigateFromDetail(index) {
    dialog.current.close();
    onNavigate(index);
  }

  return (
    <>
      <div className="project-stage" onAnimationEnd={event => {
        if (event.animationName === 'project-category-exit' && entry === 'leaving' && dialog.current.open) onEntryChange('centering');
      }}>
        <button className="project-visual roll-button" type="button" onClick={openProjects} aria-label={`${category.name} 프로젝트 열기`}>
          {projectCategories.map(({ name, cover }, index) => (
            <img key={name} className="project-card-image" src={import.meta.env.BASE_URL + cover.image} alt=""
              loading="lazy" data-tone={cover.tone} data-current={index === selected} style={{ '--slide': index - selected }} />
          ))}
        </button>
        <div ref={titles} className="project-titles">
          {projectCategories.map(({ name }, index) => {
            const current = index === selected;
            const neighbor = Math.abs(index - selected) === 1;
            return (
              <div key={name} className="project-title" data-current={current} style={{ '--slide': index - selected }}>
                {current ? <span aria-hidden="true">{name}</span> : (
                  <button className="roll-button" type="button" aria-label={`${name} 카테고리`} tabIndex={neighbor ? 0 : -1}
                    aria-hidden={!neighbor} onClick={() => onSelect(index)}><RollButtonLabel>{name}</RollButtonLabel></button>
                )}
                <span className="project-title-count" aria-hidden="true">(<span className="project-count-value" />)</span>
              </div>
            );
          })}
        </div>
      </div>
      <div className="project-footer">
        <button className="roll-button" type="button" onClick={openProjects}>
          <RollButtonLabel>Click to enter <span aria-hidden="true">↗</span></RollButtonLabel>
        </button>
      </div>
      <dialog ref={dialog} className="project-detail" aria-label={`${category.name} 프로젝트`} onClose={() => onEntryChange('idle')}>
        <CursorLayer />
        {(entry === 'opening' || entry === 'covered') && (
          <ProjectDetail category={category} initialIndex={0} dialog={dialog} onBackgroundShown={() => onEntryChange('covered')}>
            {renderDetailHeader(navigateFromDetail)}
          </ProjectDetail>
        )}
      </dialog>
    </>
  );
}

export function ProjectGallery({ selected, onStep, onBack, preview, revealed, leavingForHero, leavingForProfile, categoryPicker, ...cardProps }) {
  const cardPreview = preview === 'card';

  return (
    <section id="project" className="project-gallery" aria-labelledby="project-title"
      data-variant={cardPreview ? 'card' : 'showcase'} data-leaving-for-hero={leavingForHero}
      data-leaving-for-profile={leavingForProfile} inert={leavingForHero || leavingForProfile}>
      <h2 id="project-title" className="visually-hidden">Project</h2>
      {categoryPicker && <ProjectCategoryPicker {...categoryPicker} onStep={onStep} />}
      {cardPreview
        ? <ProjectCardPreview selected={selected} {...cardProps} />
        : <ProjectShowcase selected={selected} interactive={revealed && !leavingForHero && !leavingForProfile} onStep={onStep} onBack={onBack} />}
      {preview && (
        <nav className="project-preview-options" aria-label="프로젝트 시안 비교">
          <a className="roll-button" href="?preview=card" aria-current={cardPreview ? 'page' : undefined}><RollButtonLabel>카드</RollButtonLabel></a>
          <a className="roll-button" href="?preview=stone" aria-current={!cardPreview ? 'page' : undefined}><RollButtonLabel>원석</RollButtonLabel></a>
        </nav>
      )}
    </section>
  );
}
