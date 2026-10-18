import {useLayoutEffect,useRef,useState} from 'react';
import {X,ArrowLeft,ArrowRight,UserRound,Layers,GraduationCap,Award,Trophy,FileText,Image as ImageIcon} from 'lucide-react';
import {readerMotion} from './contentMotion.js';
import {tabletWakeState} from '../scene/tabletWake.js';
import {createContactBinding} from './contactBinding.js';

const base=import.meta.env.BASE_URL;
const url=path=>`${base}${path}`;
const profileTabs=[['mission-identity','소개',UserRound],['mission-modules','스킬',Layers],['mission-log','학력',GraduationCap],['mission-certification','자격',Award],['mission-achievement','수상',Trophy]];

function preservedHtml(html,{profile=false,role='',contact=false}={}){
 const doc=new DOMParser().parseFromString(html,'text/html');
 doc.querySelectorAll('[src]').forEach(el=>el.setAttribute('src',url(el.getAttribute('src'))));
 doc.querySelectorAll('a[href="#"]').forEach(el=>{if(el.textContent.includes('010-'))el.href='tel:01087397139';else if(el.textContent.includes('@'))el.href='mailto:gungyu0203@naver.com';});
 if(profile){
  const identity=doc.querySelector('.mission-identity__data');
  if(identity&&role){const caption=doc.createElement('p');caption.className='profile-role';caption.textContent=role;identity.prepend(caption);}
  const label=doc.querySelector('.mission-identity .status');
  if(label){label.querySelector('dt').textContent='Name';label.querySelector('dd')?.remove();}
  doc.querySelectorAll('.mission-log time').forEach(time=>{time.textContent=time.textContent.replace(/(\d{4})\.\s+(\d{2})/g,'$1.\u00a0$2');});
 }
 if(contact){
  doc.querySelector('.footer-contact-title-position')?.remove();
  doc.querySelectorAll('a.footer-contact__item').forEach(link=>{
   const item=doc.createElement('div');item.className=link.className;item.append(...link.childNodes);link.replaceWith(item);
  });
 }
 return doc.body.innerHTML;
}

function Profile({profile}){
 const [active,setActive]=useState(profileTabs[0][0]);
 return <>
  <nav className="profile-tabs" role="tablist" aria-label="프로필 항목">{profileTabs.map(([key,label,Icon],index)=><button key={key} role="tab" id={`profile-tab-${key}`} aria-label={label} aria-selected={active===key} aria-controls={`profile-panel-${key}`} tabIndex={active===key?0:-1} onClick={()=>setActive(key)} onKeyDown={event=>{
   if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
   event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?profileTabs.length-1:(index+(event.key==='ArrowRight'?1:-1)+profileTabs.length)%profileTabs.length;
   setActive(profileTabs[next][0]);event.currentTarget.parentElement.children[next].focus();
  }}><Icon size={18}/><span>{label}</span></button>)}</nav>
  <div className="preserved-profile">{profile.sections.map(section=><div key={section.key} id={`profile-panel-${section.key}`} className={`profile-section${active===section.key?' is-active':''}`} role="tabpanel" aria-labelledby={`profile-tab-${section.key}`} dangerouslySetInnerHTML={{__html:preservedHtml(section.originalHtml,{profile:true,role:profile.role})}}/>)}</div>
 </>;
}

function Project({project}){
 const [pane,setPane]=useState('intro');
 return <>
  <nav className="project-view-tabs" aria-label="작업물 보기 방식">{[['intro','소개',FileText],['details','정보',Layers],['artwork','디자인',ImageIcon]].map(([key,label,Icon])=><button key={key} aria-label={`작업물 ${label}`} aria-pressed={pane===key} onClick={()=>setPane(key)}><Icon size={17}/><span>{label}</span></button>)}</nav>
  <div id="sec-project-list" className={`legacy-project legacy-project--${pane}`}><div className="project-list-wrapper" dangerouslySetInnerHTML={{__html:preservedHtml(project.originalHtml)}}/></div>
 </>;
}

export function Detail({id,content,onClose,onOpened,closing,connectMotion}){
 const dialogRef=useRef(null),openedRef=useRef(false);
 const profile=id==='profile',contact=id==='contact';
 const [projectIndex,setProjectIndex]=useState(()=>Math.max(0,content.projects.findIndex(p=>p.id===id)));
 const project=content.projects[projectIndex],title=profile?'PROFILE':contact?'CONTACT':project?.title;
 const selectProject=index=>{if(index===projectIndex)return;setProjectIndex(index);onOpened(content.projects[index].id);};
 useLayoutEffect(()=>{
  if(!title)return;
  const previous=document.activeElement,dialog=dialogRef.current;dialog.showModal();
  const sheet=dialog.querySelector('.detail-sheet'),display=profile?dialog.querySelector('.tablet-display'):null;
  const binding=contact?createContactBinding(dialog,sheet):null;
  let box,viewport,lastFrame;
  const apply=frame=>{
   lastFrame=frame;if(!frame){sheet.style.opacity='0';binding?.hide();return;}
   const motion=readerMotion(frame,box,viewport);
   sheet.style.transform=motion.transform;sheet.style.opacity=String(motion.opacity);
   if(binding?.apply(frame,box,motion))sheet.style.opacity='1';
   sheet.inert=frame.phase!=='reading';dialog.dataset.motion=frame.phase;
   dialog.style.setProperty('--content-backdrop',String(motion.expansion));
   if(display){
    const wake=tabletWakeState(frame.power);
    display.style.clipPath=`inset(${(1-wake.height)*50}% ${(1-wake.width)*50}%)`;
    sheet.style.setProperty('--tablet-line-opacity',String(wake.line));
    sheet.style.setProperty('--tablet-line-width',String(wake.width));
   }
   if(frame.phase==='reading'&&!openedRef.current){openedRef.current=true;onOpened(profile||contact?id:project.id);dialog.querySelector('.close-button')?.focus({preventScroll:true});}
  };
  const measure=()=>{
   box={x:sheet.offsetLeft,y:sheet.offsetTop,width:sheet.offsetWidth,height:sheet.offsetHeight};
   viewport={width:dialog.clientWidth,height:dialog.clientHeight};if(lastFrame)apply(lastFrame);
  };
  measure();
  const disconnect=connectMotion?.(apply);
  if(!connectMotion)apply({phase:'reading',progress:1,power:1,corners:[]});
  const observer=new ResizeObserver(measure);observer.observe(dialog);observer.observe(sheet);
  const onKey=event=>{
   if(event.key==='Escape'){event.preventDefault();onClose();}
   if(event.key==='Tab'){
    const items=[...dialog.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')].filter(el=>el.getClientRects().length&&el.tabIndex>=0),first=items[0],last=items.at(-1);
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last?.focus();}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first?.focus();}
   }
  };
  dialog.addEventListener('keydown',onKey);
  return()=>{disconnect?.();observer.disconnect();binding?.dispose();dialog.removeEventListener('keydown',onKey);dialog.close();if(previous?.isConnected)previous.focus();else document.querySelector('canvas')?.focus();};
 },[id,onClose,onOpened,connectMotion]);
 if(!title)return null;
 return <dialog ref={dialogRef} className={`detail-dialog detail-dialog--tracked detail-dialog--${profile?'tablet':contact?'card':'artwork'}${closing?' is-closing':''}`} aria-labelledby="detail-title" onCancel={event=>{event.preventDefault();onClose();}} onClick={event=>{if(event.target===event.currentTarget)onClose();}}>
  <div className="detail-sheet">
   <div className={profile?'tablet-display':'detail-display'}>
   <header className="detail-header"><div>{!profile&&!contact?<p className="eyebrow">LEE GEON-GYU / AFTERNOON ATELIER</p>:null}<h2 id="detail-title">{title}</h2></div>
    {!profile&&!contact?<nav className="project-switcher" aria-label="작업물 선택"><button onClick={()=>selectProject(projectIndex-1)} disabled={projectIndex===0} aria-label="이전 작업물"><ArrowLeft size={17}/></button><span aria-live="polite">{String(projectIndex+1).padStart(2,'0')} / {String(content.projects.length).padStart(2,'0')}</span><button onClick={()=>selectProject(projectIndex+1)} disabled={projectIndex===content.projects.length-1} aria-label="다음 작업물"><ArrowRight size={17}/></button></nav>:null}
    <button className="close-button" onClick={onClose} aria-label="상세 내용 닫기"><X size={22}/></button>
   </header>
   <div className="detail-body">
    {profile?<Profile profile={content.profile}/>:contact?<div className="preserved-contact" dangerouslySetInnerHTML={{__html:preservedHtml(content.contact.originalHtml,{contact:true})}}/>:<Project key={project.id} project={project}/>}
   </div>
   </div>
  </div>
 </dialog>;
}
