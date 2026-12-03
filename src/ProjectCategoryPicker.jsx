import { useLayoutEffect, useRef } from 'react';
import { AnimatedText } from './AnimatedText.jsx';
import { RollButtonLabel } from './RollButtonLabel.jsx';
import { projectCategoryOptions } from './project-data.js';
import './project-category-picker.css';

const categoryCount = projectCategoryOptions.length;
const formatNumber = (value) => String(value).padStart(2, '0');

export function ProjectCategoryPicker({ selected, revealed, onOpen, onSelectAdjacent, onStep }) {
  const list = useRef(null);
  const selectedButton = useRef(null);

  useLayoutEffect(() => {
    if (revealed && list.current.contains(document.activeElement)) {
      selectedButton.current?.focus({ preventScroll: true });
    }
  }, [revealed, selected]);

  function handleKey(event) {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const up = event.code === 'ArrowUp' || event.code === 'PageUp';
    const down = event.code === 'ArrowDown' || event.code === 'PageDown';
    if (!up && !down) return;
    event.preventDefault();
    if (!event.repeat) onStep(up ? -1 : 1);
  }

  return (
    <div className="project-category-picker"
      style={{ '--category-focused-last-letter': projectCategoryOptions[selected].name.length - 1 }}
      data-revealed={revealed} aria-hidden={!revealed} inert={!revealed} onKeyDown={handleKey}>
      <ul ref={list} className="project-category-list" aria-label="프로젝트 카테고리">
        {projectCategoryOptions.map(({ name, count, firstWorkIndex }, index) => {
          const offset = index - selected;
          const current = offset === 0;
          const visible = Math.abs(offset) <= 1;
          return (
            <li key={name} data-current={current} data-visible={visible}
              style={{ '--category-offset': offset, '--category-project-total': count }}
              aria-hidden={!visible || undefined} inert={!visible}>
              <button ref={current ? selectedButton : undefined} type="button" tabIndex={current ? 0 : -1}
                aria-label={`${name}, 작업물 ${count}개`} aria-current={current || undefined}
                onClick={() => onOpen(firstWorkIndex)}>
                <span className="project-category-title">
                  <RollButtonLabel><AnimatedText text={name} letterClassName="project-category-letter" /></RollButtonLabel>
                  <sup aria-hidden="true">[<span className="project-count-value" />]</sup>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <nav className="project-category-footer" aria-label="카테고리 탐색" lang="en">
        <button type="button" aria-label="이전 카테고리" aria-disabled={selected === 0}
          onClick={() => onSelectAdjacent(-1)}>
          <span className="project-category-footer-copy"><span aria-hidden="true">←</span> PREVIEW</span>
        </button>
        <p className="project-category-footer-status project-category-footer-copy">
          <span aria-label={`${categoryCount}개 중 ${selected + 1}번째 카테고리`}>
            {formatNumber(selected + 1)} / {formatNumber(categoryCount)}
          </span>
          <span>SELECT TO VIEW PROJECTS</span>
        </p>
        <button type="button" aria-label="다음 카테고리" aria-disabled={selected === categoryCount - 1}
          onClick={() => onSelectAdjacent(1)}>
          <span className="project-category-footer-copy">NEXT <span aria-hidden="true">→</span></span>
        </button>
      </nav>
    </div>
  );
}
