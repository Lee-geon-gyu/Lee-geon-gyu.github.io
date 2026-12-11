import { useEffect, useRef } from 'react';
import { RollButtonLabel } from './RollButtonLabel.jsx';

const assetBase = import.meta.env.BASE_URL;

export function ProjectBackButton({ entering, onBack, label = '프로젝트 목록으로 돌아가기' }) {
  return (
    <button className="project-detail-back roll-button" type="button" aria-label={label}
      disabled={entering} onClick={onBack}>
      <RollButtonLabel>←</RollButtonLabel>
    </button>
  );
}

function DetailText({ text, split }) {
  if (!split) return text;
  let index = 0;

  return <>
    <span className="visually-hidden">{text}</span>
    <span aria-hidden="true">
      {text.split(/(\s+)/).map((word, wordIndex) => !word || /^\s+$/.test(word) ? word : (
        <span className="project-detail-word" key={wordIndex}>
          {Array.from(word, letter => {
            const letterIndex = index++;
            return <span key={letterIndex} className="project-detail-letter" style={{ '--letter-index': letterIndex }}>{letter}</span>;
          })}
        </span>
      ))}
    </span>
  </>;
}

export function ProjectMark({ project, split = false }) {
  return (
    <h3 className="project-detail-mark" data-title-style={project.titleStyle}
      style={{ '--project-mark-font-size': project.titleFontSize }}>
      <span>{project.mark ? <img src={assetBase + project.mark} alt={project.name} draggable={false} />
        : <DetailText text={project.name} split={split} />}</span>
    </h3>
  );
}

export function ProjectTagline({ project, split = false }) {
  return <p className="project-detail-tagline" lang="en"><DetailText text={project.tagline} split={split} /></p>;
}

export function ProjectActions({ project, entering }) {
  return (
    <div className="project-detail-actions" inert={entering}>
      {project.urls.map(([label, url]) => (
        <a key={label} className="roll-button" href={url} target="_blank" rel="noreferrer">
          <RollButtonLabel>{label}</RollButtonLabel>
        </a>
      ))}
    </div>
  );
}

export function ProjectInfo({ project, split = false }) {
  const description = useRef(null);
  const descriptionLines = useRef(null);

  useEffect(() => {
    const paragraph = description.current;
    const lines = descriptionLines.current;
    const fitDescription = () => {
      if (!paragraph.clientWidth || !lines.offsetWidth) return;
      const scale = Math.min(1, paragraph.clientWidth / lines.offsetWidth);
      lines.style.setProperty('--description-width-scale', scale);
    };

    const observer = new ResizeObserver(fitDescription);
    observer.observe(paragraph);
    observer.observe(lines);
    fitDescription();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="project-detail-info">
      <dl>
        {Object.entries(project.metadata).map(([label, value]) => {
          const qualifier = label === 'Unit' && project.unitQualifier;
          return (
            <div key={label}>
              <dt><DetailText text={label} split={split} /></dt>
              <dd>
                {qualifier ? (
                  <span className="project-detail-qualified-unit">
                    <DetailText text={value} split={split} />{' '}
                    <span className="project-detail-unit-qualifier"><DetailText text={qualifier} split={split} /></span>
                  </span>
                ) : <DetailText text={value} split={split} />}
              </dd>
            </div>
          );
        })}
      </dl>
      <p ref={description} className="project-detail-description">
        <span ref={descriptionLines} className="project-detail-description-lines">
          <DetailText text={project.description} split={split} />
        </span>
      </p>
    </div>
  );
}
