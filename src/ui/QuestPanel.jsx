import { Check, MoreHorizontal } from 'lucide-react';

const quests=[
  ['profile','프로필 살펴보기','왼쪽 방의 프로필 태블릿',1],
  ['portfolio','작업물 둘러보기','오른쪽 방의 작업 전시',0],
  ['contact','연락처 확인하기','2층 책상 위의 명함',1],
];

export function QuestPanel({totals,projectCount,scanIds,active,onScanEnd}) {
  return <aside className="quest-panel" aria-label="포트폴리오 둘러보기 진행">
    <div className="quest-fold"><div className="quest-fold__content"><ul className="quest-list">{quests.map(([id,title,label,total])=>{
      const max=id==='portfolio'?projectCount:total,done=max>0&&totals[id]===max;
      return <li key={id} data-quest-id={id} className={`quest-row${done?' is-complete':''}${active&&scanIds.includes(id)?' is-scanning':''}`} onAnimationEnd={event=>{if(event.animationName==='quest-scan')onScanEnd(id);}}>
        <span className="quest-mark" aria-hidden="true">
          <span className="quest-glyph"><MoreHorizontal size={13} strokeWidth={2}/></span>
          <span className="quest-check"><Check size={12} strokeWidth={2}/></span>
        </span>
        <div className="quest-copy">
          <strong>{title}</strong>
          <output aria-label={`${title} ${totals[id]}/${max}${done?' 완료':''}`}>
            <span className="quest-count">{done?'완료':`${totals[id]}/${max}`}</span>
            {' '}<span className="quest-objective">{label}</span>
          </output>
        </div>
      </li>;
    })}</ul></div></div>
  </aside>;
}
