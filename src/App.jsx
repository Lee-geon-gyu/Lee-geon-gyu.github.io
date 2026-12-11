import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatedText } from './AnimatedText.jsx';
import { Contact, ContactDiamondFallback } from './Contact.jsx';
import { Epilogue } from './Epilogue.jsx';
import { epilogueTiming, fractureTiming, reformTiming } from './epilogue-motion.js';
import { HeaderDiamond } from './HeaderDiamond.jsx';
import { PortfolioCursor } from './PortfolioCursor.jsx';
import { PortfolioLoader } from './PortfolioLoader.jsx';
import { Profile } from './Profile.jsx';
import { ProjectGallery, projectEntryTiming } from './ProjectGallery.jsx';
import { projectCategories, projectCategoryOptions, projectWorks } from './project-data.js';
import { ResponsiveMenu } from './ResponsiveMenu.jsx';
import { RollButtonLabel } from './RollButtonLabel.jsx';
import { StarField } from './StarField.jsx';
import { useParallax } from './useParallax.js';
import obsidianImage from './assets/obsidian.webp';
import { diamondSlotWidth, measureStoneFrame } from './stone/framing.js';
import { heroProjectTiming, profileEntryTiming, profileExitTiming, projectHeroExitTiming, projectPickerExitDuration, slideDuration, useSectionScroll } from './useSectionScroll.js';

const sectionIds = ['home', 'project', 'profile', 'epilogue', 'contact'];
const labels = ['Hero', 'Project', 'Profile', 'Epilogue', 'Contact'];
const subtitle = 'A story about my journey';
const title = 'PORTFOLIO';
const projectShift = 830;
const introSteps = {
  '--subtitle-last-letter': subtitle.length - 1,
  '--title-last-letter': title.length - 1,
  '--project-shift': `${projectShift}ms`,
  '--hero-copy-duration': `${heroProjectTiming.copy}ms`,
  '--hero-project-travel': `${heroProjectTiming.travel}ms`,
  '--profile-exit': `${profileEntryTiming.exit}ms`,
  '--profile-leave-duration': `${profileExitTiming.duration}ms`,
  '--profile-leave-max-delay': `${profileExitTiming.maxDelay}ms`,
  '--project-return-stagger': `${projectHeroExitTiming.stagger}ms`,
  '--project-return-logo-delay': `${projectHeroExitTiming.logoDelay}ms`,
  '--project-return-logo-duration': `${projectHeroExitTiming.logoDuration}ms`,
  '--hero-return-stone-delay': `${projectHeroExitTiming.stoneDelay}ms`,
  '--hero-return-stone-duration': `${projectHeroExitTiming.stoneDuration}ms`,
  '--category-exit': `${projectEntryTiming.exit}ms`,
  '--category-center': `${projectEntryTiming.center}ms`,
  '--detail-rise': `${projectEntryTiming.rise}ms`,
  '--showcase-mark-duration': `${projectEntryTiming.mark}ms`,
  '--project-picker-exit': `${projectPickerExitDuration}ms`,
  '--fracture-approach-duration': `${fractureTiming.approach}ms`,
  '--diamond-display-duration': `${fractureTiming.display}ms`,
  '--diamond-dock-duration': `${fractureTiming.dock}ms`,
  '--diamond-land-duration': `${fractureTiming.land}ms`,
  '--diamond-dock-fade': `${fractureTiming.overlap}ms`,
  '--diamond-undock-duration': `${reformTiming.undock}ms`,
  '--stone-reform-duration': `${reformTiming.shell}ms`,
  '--reformed-project-travel': `${reformTiming.projectTravel}ms`,
  '--diamond-departure-duration': `${epilogueTiming.headerDeparture}ms`,
  '--diamond-approach-duration': `${epilogueTiming.approach}ms`,
  '--diamond-approach-lead': `${slideDuration}ms`,
  '--ending-gem-fade': `${epilogueTiming.gemFade}ms`,
  '--epilogue-exit-duration': `${epilogueTiming.exit}ms`,
  '--contact-focus-duration': `${epilogueTiming.contactFocus}ms`,
  '--contact-break-duration': `${epilogueTiming.contactBreak}ms`,
  '--contact-shift-duration': `${epilogueTiming.contactShift}ms`,
};

function SectionLink({ index, active, goTo, tabIndex, children }) {
  const id = sectionIds[index];

  function navigate(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    goTo(index);
  }

  return (
    <a href={'#' + id} onClick={navigate} aria-current={active === index ? 'location' : undefined} tabIndex={tabIndex}>
      {children ?? labels[index]}
    </a>
  );
}

function Header({ active, goTo, markRef, gemRef, mounted = false, landed = false }) {
  function home(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    goTo(0);
  }

  return (
    <header className="site-header">
      <a href="#home" onClick={home} className="wordmark" aria-label="Portfolio 홈">
        <HeaderDiamond markRef={markRef} gemRef={gemRef} mounted={mounted} landed={landed} />
        <span className="wordmark-label">Portfolio</span>
      </a>
      <nav className="desktop-nav" aria-label="주 메뉴">
        <ul className="header-menu">
          {labels.slice(1).map((label, index) => (
            <li key={label}>
              <SectionLink index={index + 1} active={active} goTo={goTo}>
                <span className="header-menu-label"><RollButtonLabel>{label}</RollButtonLabel></span>
              </SectionLink>
            </li>
          ))}
        </ul>
      </nav>
      <ResponsiveMenu subtitle={subtitle} title={title}>
        {closeMenu => labels.slice(1).map((label, index) => (
          <li key={label}>
            <SectionLink index={index + 1} active={active} goTo={destination => closeMenu(() => goTo(destination))}>
              <span className="header-menu-label"><RollButtonLabel>{label}</RollButtonLabel></span>
            </SectionLink>
          </li>
        ))}
      </ResponsiveMenu>
    </header>
  );
}

function SectionIndex({ active, goTo }) {
  const first = Math.min(active, sectionIds.length - 2);
  return (
    <nav className="hero-index" aria-label="섹션 이동" style={{ '--active-section': first }}>
      <span className="hero-index-line" aria-hidden="true" />
      <ol className="section-index-track">
        {labels.map((label, index) => {
          const visible = index === first || index === first + 1;
          return (
            <li key={label} aria-hidden={!visible || undefined} data-visible={visible} data-active={index === active}>
              <SectionLink index={index} active={active} goTo={goTo} tabIndex={visible ? undefined : -1} />
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Stone({ headerMark, headerGem, onReady, onIntroComplete, pose, motion, parallax, onCentered, onProjectViewMotionComplete, centerFromProject, litProject, approaching, endingExit, bursting, returning }) {
  const stage = useRef(null);
  const lighting = useRef(null);

  useLayoutEffect(() => {
    const now = performance.now();
    if (motion.current.pose !== pose) {
      if (pose === 'contact-shards') {
        motion.current.contactBurstAt = now - (bursting ? 0 : epilogueTiming.contactBreak);
        stage.current.dataset.bursting = String(bursting);
      }
      if (pose === 'contact-reform') motion.current.contactReformAt = now;
    }
    motion.current.pose = pose;
    motion.current.dockedAt = pose === 'diamond-docked' ? now : null;
    motion.current.fractureStart = pose === 'fracture' || pose === 'category-fracture' ? now : null;
    motion.current.reformStart = pose === 'reforming' || pose === 'project-reforming' ? now : null;
  }, [bursting, motion, pose]);

  useLayoutEffect(() => {
    const container = stage.current;
    const from = getComputedStyle(container).filter;
    lighting.current?.cancel();

    if (litProject === null) {
      lighting.current = from === 'none' ? null : container.animate([
        { filter: from }, { filter: 'brightness(1)' },
      ], { duration: 280, easing: 'ease-out' });
      return;
    }

    const markArrival = projectEntryTiming.mark;
    const duration = markArrival + 500;
    lighting.current = container.animate([
      { filter: from, easing: 'ease-out' },
      { filter: 'brightness(1)', offset: 220 / duration },
      { filter: 'brightness(1)', offset: markArrival / duration, easing: 'ease-in-out' },
      { filter: 'brightness(.65)' },
    ], { duration, fill: 'forwards' });
  }, [litProject]);

  useLayoutEffect(() => () => lighting.current?.cancel(), []);

  useLayoutEffect(() => {
    const container = stage.current;

    function fitProjectStone() {
      const { clientWidth: width, clientHeight: height } = container;
      if (width > 1440 || !width || !height) {
        container.style.removeProperty('--stone-project-scale');
        container.style.removeProperty('--stone-project-fallback-scale');
        return;
      }

      const frame = measureStoneFrame(width, height);
      const wideFrame = measureStoneFrame(1440, height);
      const projectScale = Math.min(wideFrame.scale * .76, width * .275);
      const fallbackSize = width <= 700 ? width * .92 : Math.min(width * .46, height * .83);
      const wideFallbackSize = Math.min(1440 * .46, height * .83);
      const projectFallbackSize = Math.min(wideFallbackSize * .76, width * .82);

      container.style.setProperty('--stone-project-scale', projectScale / frame.scale);
      container.style.setProperty('--stone-project-fallback-scale', projectFallbackSize / fallbackSize);
    }

    const resize = new ResizeObserver(fitProjectStone);
    resize.observe(container);
    fitProjectStone();
    return () => resize.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (pose !== 'diamond-docking' && pose !== 'diamond-undocking' && pose !== 'diamond-departing') return;
    const container = stage.current;
    const mark = headerMark.current;
    const anchor = pose === 'diamond-departing' ? mark.querySelector('.wordmark-stone') : mark;

    function alignWithMark() {
      const { left, top, width: markWidth, height: markHeight } = anchor.getBoundingClientRect();
      const width = container.clientWidth;
      const height = container.clientHeight;
      const frame = measureStoneFrame(width, height);
      const x = left + (markWidth - width) / 2;
      const y = top + (markHeight - height) / 2;
      const scale = markWidth / (frame.scale * diamondSlotWidth);
      const fallbackWidth = width < 768 ? width * .51 : Math.min(width * .254, height * .60);
      const fallbackScale = markWidth / fallbackWidth;

      container.style.setProperty('--diamond-dock-transform',
        `translate(${x - frame.x * scale}px, ${y + frame.y * scale}px) scale(${scale})`);
      container.style.setProperty('--diamond-dock-fallback-transform',
        `translate(${x}px, ${y - height * .04 * fallbackScale}px) scale(${fallbackScale})`);
    }

    const resize = new ResizeObserver(alignWithMark);
    resize.observe(container);
    resize.observe(mark);
    alignWithMark();
    return () => resize.disconnect();
  }, [headerMark, pose]);

  useEffect(() => {
    const container = stage.current;
    let dispose;
    let cancelled = false;

    async function revealStone() {
      if (container.dataset.scene === 'fallback') {
        const image = new Image();
        image.src = obsidianImage;
        await image.decode().catch(() => {});
      }
      if (!cancelled) onReady();
    }

    import('./stone/scene.js').then(({ mountStone }) => {
      if (!cancelled) dispose = mountStone(container, { onReady: revealStone, motion, parallax, headerGem });
    }).catch((error) => {
      if (!cancelled) {
        console.error('Unable to initialize the stone scene', error);
        container.dataset.scene = 'fallback';
        void revealStone();
      }
    });

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [headerGem, motion, onReady, parallax]);

  return <div ref={stage} className="stone-stage" data-pose={pose} aria-hidden="true"
    data-center-from-project={centerFromProject} data-approaching={approaching} data-ending-exit={endingExit}
    data-returning={returning}
    onAnimationEnd={event => {
      if (event.animationName === 'hero-stone-fall') onIntroComplete();
      if (event.animationName === 'stone-to-detail') onCentered();
      if (event.animationName === 'stone-drop-into-project') onProjectViewMotionComplete();
    }}>
    {(pose === 'contact-shards' || pose === 'contact-reform') && <ContactDiamondFallback />}
  </div>;
}

export function App({ projectPreview, playLoader = !projectPreview }) {
  const portfolio = useRef(null);
  const parallax = useRef({ x: 0, y: 0 });
  useParallax(portfolio, parallax);
  const headerMark = useRef(null);
  const headerGem = useRef(null);
  const [intro, setIntro] = useState('loading');
  const [selectedProjectItem, setSelectedProjectItem] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState(0);
  const [projectView, setProjectView] = useState('showcase');
  const [projectEntry, setProjectEntry] = useState('idle');
  const currentProjectItem = useRef(0);
  const currentCategory = useRef(0);
  const currentProjectView = useRef('showcase');
  const stoneMotion = useRef({ pose: 'hero', turns: 0, fractureStart: null, reformStart: null, dockedAt: null });
  const sceneReadyPhase = projectPreview ? 'hero' : playLoader ? 'loader-out' : 'falling';
  const onReady = useCallback(() => {
    setIntro(phase => phase === 'loading' ? sceneReadyPhase : phase);
  }, [sceneReadyPhase]);
  const onLoaderExit = useCallback(() => {
    setIntro(phase => phase === 'loader-out' ? 'falling' : phase);
  }, []);
  const onIntroComplete = useCallback(() => setIntro('hero'), []);
  const ready = intro === 'falling' || intro === 'hero';
  const navigationReady = intro === 'hero' || Boolean(projectPreview);
  const projectUsesStone = projectPreview !== 'card';
  const projectItemCount = projectUsesStone ? projectWorks.length : projectCategories.length;

  const selectProjectItem = useCallback((index) => {
    if (index < 0 || index >= projectItemCount) return false;
    stoneMotion.current.turns += Math.sign(index - currentProjectItem.current);
    currentProjectItem.current = index;
    setSelectedProjectItem(index);
    return true;
  }, [projectItemCount]);

  const showProjectView = useCallback((view) => {
    currentProjectView.current = view;
    setProjectView(view);
  }, []);

  const selectCategory = useCallback((index) => {
    if (index < 0 || index >= projectCategoryOptions.length) return false;
    currentCategory.current = index;
    setSelectedCategory(index);
    return true;
  }, []);

  const prepareProjectTravel = useCallback((origin) => {
    if (!projectUsesStone) {
      showProjectView('showcase');
      return;
    }
    selectCategory(origin === 'profile' ? projectCategoryOptions.length - 1 : 0);
    showProjectView('categories');
  }, [projectUsesStone, selectCategory, showProjectView]);

  const stepCategory = useCallback((direction) => (
    currentProjectView.current === 'categories' && selectCategory(currentCategory.current + direction)
  ), [selectCategory]);

  const backToProjectCategories = useCallback(() => {
    if (currentProjectView.current !== 'showcase') return false;
    const category = projectWorks[currentProjectItem.current].categoryIndex;
    const pickerIndex = projectCategoryOptions.findIndex(({ categoryIndex }) => categoryIndex === category);
    if (!selectCategory(pickerIndex)) return false;
    showProjectView('closing');
    return true;
  }, [selectCategory, showProjectView]);

  const stepInSection = useCallback((section, direction) => {
    if (section !== 'project') return false;
    if (currentProjectView.current === 'opening' || currentProjectView.current === 'closing') return true;
    if (currentProjectView.current === 'categories') return stepCategory(direction);
    const current = currentProjectItem.current;
    const next = current + direction;
    if (!projectUsesStone || projectWorks[next]?.categoryIndex === projectWorks[current].categoryIndex) {
      return selectProjectItem(next);
    }
    return backToProjectCategories();
  }, [backToProjectCategories, projectUsesStone, selectProjectItem, stepCategory]);

  const isChoosingProject = useCallback(() => currentProjectView.current !== 'showcase', []);

  const resetOnProjectEntry = useCallback((section) => {
    if (section !== 'project') return;
    currentProjectItem.current = 0;
    setSelectedProjectItem(0);
  }, []);

  const { active, settled, focused, leavingForProfile, leavingForHero, leavingProfile, journeyPhase, returningToEpilogue, epilogueApproach, endingExit, directArrival, jumpTo, step, prompt } = useSectionScroll(
    sectionIds, stepInSection, {
      initialIndex: projectPreview ? sectionIds.indexOf('project') : 0,
      reverseProjectExit: projectUsesStone,
      enabled: navigationReady,
      onSectionChange: resetOnProjectEntry,
      isChoosingProject,
      onProjectTravel: prepareProjectTravel,
    }
  );

  function navigateToSection(index) {
    if (!navigationReady) return;
    if (sectionIds[index] === 'project') prepareProjectTravel();
    else if (currentProjectView.current === 'opening' || currentProjectView.current === 'closing') showProjectView('showcase');
    if (index === active) resetOnProjectEntry(sectionIds[index]);
    jumpTo(index);
  }

  useLayoutEffect(() => {
    if (projectPreview) window.scrollTo({ top: document.getElementById('project').offsetTop, behavior: 'instant' });
  }, [projectPreview]);

  const projectActive = sectionIds[active] === 'project';
  const settledSection = sectionIds[settled];
  const sectionVisible = ready && active === settled;
  const profileRevealed = sectionVisible && settledSection === 'profile';
  const epilogueExiting = journeyPhase === 'epilogue-exit' || journeyPhase === 'contact-focus';
  const epilogueRevealed = sectionVisible && settledSection === 'epilogue' && (journeyPhase === null || epilogueExiting);
  const contactRevealed = sectionVisible && settledSection === 'contact' && journeyPhase !== 'epilogue-return';
  const projectVisible = projectActive && settledSection === 'project' && ready;
  const categoryRevealed = projectVisible && projectView === 'categories' && journeyPhase === null;
  const projectRevealed = projectUsesStone && projectVisible && projectView === 'showcase';
  const litProject = projectRevealed && !leavingForHero && !leavingForProfile ? selectedProjectItem : null;
  const headerGemLeaving = journeyPhase === 'undocking' || journeyPhase === 'reforming'
    || journeyPhase === 'project-return' || journeyPhase === 'hero-return'
    || journeyPhase === 'epilogue-departure' || journeyPhase === 'ending-arrival';
  const headerGemMounted = journeyPhase === 'landed' || (settledSection === 'profile' && !headerGemLeaving);

  let stonePose = profileRevealed ? 'diamond-docked' : 'hidden';
  if (active === 0) stonePose = focused ? 'hold' : 'hero';
  if (projectUsesStone && projectView === 'showcase' && (projectActive || journeyPhase === 'project-arrival')) {
    stonePose = projectRevealed || journeyPhase === 'project-arrival' ? 'project' : 'hold';
  }
  if (projectView === 'categories' && journeyPhase === 'project-arrival') stonePose = 'category-exit';
  if (projectVisible && projectView === 'opening' && journeyPhase === null) stonePose = 'category-drop';
  if (projectVisible && projectView === 'closing' && journeyPhase === null) stonePose = 'category-lift';
  if (journeyPhase === 'category-return-home') stonePose = 'category-home';
  if (leavingForHero) stonePose = 'hero';
  if (epilogueRevealed || endingExit || journeyPhase === 'ending-arrival') stonePose = 'ending-diamond';
  if (journeyPhase === 'contact-focus') stonePose = 'contact-focus';
  if (contactRevealed || (settledSection === 'contact' && endingExit) ||
      journeyPhase === 'contact-break' || journeyPhase === 'contact-slide') stonePose = 'contact-shards';
  if (journeyPhase === 'epilogue-return') stonePose = 'contact-reform';
  if (journeyPhase === 'fracture' || journeyPhase === 'category-fracture') stonePose = journeyPhase;
  if (journeyPhase === 'diamond-preview') stonePose = 'diamond-preview';
  if (journeyPhase === 'docking') stonePose = 'diamond-docking';
  if (journeyPhase === 'landed') stonePose = 'diamond-docked';
  if (journeyPhase === 'epilogue-departure') stonePose = 'diamond-departing';
  if (journeyPhase === 'undocking') stonePose = 'diamond-undocking';
  if (journeyPhase === 'reforming') stonePose = 'reforming';
  if (journeyPhase === 'project-return') stonePose = projectUsesStone ? 'project-reforming' : 'hidden';
  if (journeyPhase === 'hero-return') stonePose = 'hero';
  if (projectEntry === 'centering') stonePose = 'detail-centering';
  if (projectEntry === 'centered') stonePose = 'detail-center';
  if (projectEntry === 'opening') stonePose = 'detail-rising';
  if (projectEntry === 'covered') stonePose = 'hidden';
  // Prepare the first frame, then leave the stone idle while the loader covers it.
  if (!ready && !projectPreview) stonePose = 'hidden';

  function openProjectCategory(index) {
    if (!categoryRevealed || currentProjectView.current !== 'categories') return;
    currentProjectItem.current = index;
    setSelectedProjectItem(index);
    showProjectView('opening');
  }

  function completeProjectViewMotion() {
    if (currentProjectView.current === 'opening') showProjectView('showcase');
    else if (currentProjectView.current === 'closing') showProjectView('categories');
  }

  return (
    <div ref={portfolio} className="portfolio" data-ready={navigationReady} data-intro={projectPreview ? undefined : intro}
      data-project-preview={Boolean(projectPreview)} data-active-section={sectionIds[active]} data-leaving-for-hero={leavingForHero}
      data-project-entry={projectEntry} data-journey-phase={journeyPhase} data-direct-arrival={directArrival} style={introSteps}>
      {playLoader && intro !== 'hero' && (
        <PortfolioLoader ready={intro !== 'loading'} onExit={onLoaderExit} />
      )}
      <PortfolioCursor />
      <Header active={active} goTo={navigateToSection} markRef={headerMark} gemRef={headerGem}
        mounted={headerGemMounted} landed={journeyPhase === 'landed'} />
      <SectionIndex active={active} goTo={navigateToSection} />
      <StarField />
      <Stone headerMark={headerMark} headerGem={headerGem} onReady={onReady} onIntroComplete={onIntroComplete}
        pose={stonePose} motion={stoneMotion} parallax={parallax} centerFromProject={projectUsesStone} litProject={litProject}
        approaching={stonePose === 'ending-diamond' && epilogueApproach} endingExit={endingExit}
        bursting={journeyPhase === 'contact-break'} returning={returningToEpilogue}
        onCentered={() => setProjectEntry(entry => entry === 'centering' ? 'centered' : entry)}
        onProjectViewMotionComplete={completeProjectViewMotion} />
      <button className="hero-scroll" type="button" onClick={() => step(1)} disabled={active === sectionIds.length - 1}>
        <span ref={prompt} className="roll-button"><RollButtonLabel>Scroll down</RollButtonLabel></span>
      </button>
      <main>
        <section id="home" className="hero" aria-labelledby="hero-title" data-ready={intro === 'hero'} data-focused={focused}>
          <div className="hero-sky" aria-hidden="true">
            {['orbit-first', 'orbit-second'].map((orbit) => (
              <svg key={orbit} className={`hero-orbit ${orbit}`} viewBox="0 0 1000 1000" fill="none">
                <circle cx="500" cy="500" r="498" vectorEffect="non-scaling-stroke" />
              </svg>
            ))}
          </div>
          <div className="hero-copy-group">
            <p className="hero-subtitle hero-copy" lang="en">
              <AnimatedText text={subtitle} letterClassName="hero-letter" />
            </p>
            <h1 id="hero-title" className="hero-title hero-copy" lang="en">
              <AnimatedText text={title} letterClassName="hero-letter" />
            </h1>
          </div>
        </section>
        <ProjectGallery selected={selectedProjectItem} onSelect={selectProjectItem} onStep={step} onBack={backToProjectCategories}
          preview={projectPreview} revealed={projectRevealed} categoryPicker={!projectUsesStone ? undefined : {
            selected: selectedCategory, revealed: categoryRevealed, onOpen: openProjectCategory, onSelectAdjacent: stepCategory,
          }}
          entry={projectEntry} onEntryChange={setProjectEntry} onNavigate={navigateToSection} leavingForProfile={leavingForProfile} leavingForHero={leavingForHero}
          renderDetailHeader={(navigate) => <Header active={active} goTo={navigate} />} />
        <Profile revealed={profileRevealed} exiting={leavingProfile} />
        <Epilogue revealed={epilogueRevealed} exiting={epilogueExiting} returning={returningToEpilogue} />
      </main>
      <Contact revealed={contactRevealed} />
    </div>
  );
}
