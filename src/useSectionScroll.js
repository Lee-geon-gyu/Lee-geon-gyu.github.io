import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { epilogueTiming, fractureTiming, reformTiming } from './epilogue-motion.js';

export const slideDuration = 670;
export const projectPickerExitDuration = 880;
export const profileEntryTiming = { exit: 440 };
export const profileExitTiming = { duration: 350, maxDelay: 165 };
export const heroProjectTiming = { copy: 840, focusPause: 110, travel: 1220 };
export const projectHeroExitTiming = { stagger: 55, logoDelay: 620, logoDuration: 900, stoneDelay: 410, stoneDuration: 1270 };

function canScrollWithin(section, direction, scrollTop = section?.scrollTop) {
  if (!section?.hasAttribute('data-section-scroll')) return false;
  return direction < 0 ? scrollTop > 1 : scrollTop + section.clientHeight < section.scrollHeight - 1;
}

export function useSectionScroll(sectionIds, stepInSection, {
  initialIndex = 0, reverseProjectExit = true, enabled = true, onSectionChange, isChoosingProject, onProjectTravel,
} = {}) {
  const [active, setActive] = useState(initialIndex);
  const [settled, setSettled] = useState(initialIndex);
  const [focused, setFocused] = useState(initialIndex !== 0);
  const [leavingForProfile, setLeavingForProfile] = useState(false);
  const [leavingForHero, setLeavingForHero] = useState(false);
  const [leavingProfile, setLeavingProfile] = useState(false);
  const [journeyPhase, setJourneyPhase] = useState(null);
  const [returningToEpilogue, setReturningToEpilogue] = useState(false);
  const [epilogueApproach, setEpilogueApproach] = useState(false);
  const [endingExit, setEndingExit] = useState(false);
  const [directArrival, setDirectArrival] = useState(false);
  const current = useRef(initialIndex);
  const transition = useRef(false);
  const timer = useRef(0);
  const frame = useRef(0);
  const prompt = useRef(null);
  const pulse = useRef(null);

  const select = useCallback((index) => {
    if (index === current.current) return;
    current.current = index;
    setActive(index);
    onSectionChange?.(sectionIds[index]);
  }, [onSectionChange, sectionIds]);

  const settleAt = useCallback((index) => {
    select(index);
    setSettled(index);
    setFocused(index !== 0);
    setLeavingForProfile(false);
    setLeavingForHero(false);
    setLeavingProfile(false);
    setEndingExit(false);
    setJourneyPhase(null);
    window.history.replaceState(window.history.state, '', '#' + sectionIds[index]);
    transition.current = false;
  }, [sectionIds, select]);

  const jumpTo = useCallback((index) => {
    if (!enabled || (index === current.current && !transition.current)) return;
    const target = document.getElementById(sectionIds[index]);
    if (!target) return;

    window.clearTimeout(timer.current);
    cancelAnimationFrame(frame.current);
    pulse.current?.cancel();
    if (target.hasAttribute('data-section-scroll')) target.scrollTop = 0;
    setDirectArrival(true);
    setReturningToEpilogue(false);
    setEpilogueApproach(sectionIds[index] === 'epilogue');
    window.scrollTo({ top: target.offsetTop, behavior: 'instant' });
    settleAt(index);
  }, [enabled, sectionIds, settleAt]);

  const nudgePrompt = useCallback((direction) => {
    if (pulse.current?.playState === 'running') return;
    const label = prompt.current;
    const height = label?.getBoundingClientRect().height;
    if (!height) return;
    const distance = height * (direction < 0 ? -.2 : .5);
    pulse.current = label.animate([
      { transform: 'translateY(0)', easing: 'cubic-bezier(.22,.64,.38,1)' },
      { transform: `translateY(${distance}px)`, offset: 0.43, easing: 'cubic-bezier(.42,0,.27,1)' },
      { transform: 'translateY(0)' },
    ], { duration: 560 });
  }, []);

  const goTo = useCallback((index) => {
    if (!enabled || transition.current || index === current.current) return;
    nudgePrompt(Math.sign(index - current.current));
    const target = document.getElementById(sectionIds[index]);
    if (!target) return;
    if (target.hasAttribute('data-section-scroll')) target.scrollTop = 0;

    const leavingHero = current.current === 0 && index > 0;
    const origin = sectionIds[current.current];
    const destination = sectionIds[index];
    const leavingProject = origin === 'project';
    const leavingCategoryPicker = leavingProject && isChoosingProject?.();
    if (destination === 'project') onProjectTravel?.(origin);
    const arrivingCategoryPicker = destination === 'project' && isChoosingProject?.();
    const fromProfile = origin === 'profile';
    const fromEpilogue = origin === 'epilogue';
    const revealingDiamond = (origin === 'home' || leavingProject) && destination === 'profile';
    const restoringStone = (fromProfile || fromEpilogue || origin === 'contact')
      && (destination === 'home' || (destination === 'project' && !arrivingCategoryPicker));
    const arrivingProject = leavingHero && destination === 'project';
    const returningToProject = restoringStone && destination === 'project';
    const returningToHero = leavingProject && destination === 'home';
    const gentleTravel = arrivingProject || returningToProject || returningToHero;
    const fromEpilogueToContact = fromEpilogue && destination === 'contact';
    const fromContactToEpilogue = origin === 'contact' && destination === 'epilogue';
    const betweenEndings = fromEpilogueToContact || fromContactToEpilogue;
    const arrivingEnding = !betweenEndings && (destination === 'epilogue' || destination === 'contact');
    let travelTime = slideDuration;
    if (arrivingProject || returningToHero) travelTime = heroProjectTiming.travel;
    if (returningToProject) travelTime = reformTiming.projectTravel;
    if (revealingDiamond) travelTime = fractureTiming.dock + fractureTiming.land + 50;
    if (betweenEndings) travelTime = epilogueTiming.contactShift;
    transition.current = true;
    setDirectArrival(false);
    if (leavingHero) setFocused(true);
    if (leavingProject && !leavingCategoryPicker && revealingDiamond) setLeavingForProfile(true);
    if (fromProfile) setLeavingProfile(true);
    if (fromEpilogue) setJourneyPhase(fromEpilogueToContact ? 'contact-focus' : 'epilogue-exit');
    if (!betweenEndings && (fromEpilogue || origin === 'contact')) setEndingExit(true);
    if (destination === 'epilogue') setReturningToEpilogue(fromContactToEpilogue);
    if (fromContactToEpilogue) setEpilogueApproach(false);

    function completeNavigation() {
      if (!betweenEndings) setEpilogueApproach(arrivingEnding);
      settleAt(index);
    }

    if (returningToHero && reverseProjectExit && !leavingCategoryPicker) {
      setLeavingForHero(true);
      const { logoDelay, logoDuration } = projectHeroExitTiming;
      timer.current = window.setTimeout(() => {
        window.scrollTo({ top: target.offsetTop, behavior: 'instant' });
        completeNavigation();
      }, logoDelay + logoDuration + 34);
      return;
    }

    function slide() {
      if (arrivingEnding) {
        setEpilogueApproach(true);
        setJourneyPhase('ending-arrival');
      } else if (arrivingProject) {
        setJourneyPhase('project-arrival');
      } else if (returningToHero && leavingCategoryPicker) {
        setJourneyPhase('category-return-home');
      } else if (restoringStone) {
        setJourneyPhase(destination === 'project' ? 'project-return' : 'hero-return');
      }

      const start = window.scrollY;
      const began = performance.now();

      function tick(now) {
        const duration = Math.min(1, (now - began) / travelTime);
        const ease = gentleTravel
          ? duration * duration * (3 - 2 * duration)
          : (duration < 0.5 ? 4 * duration ** 3 : 1 - (-2 * duration + 2) ** 3 / 2);
        const destination = target.offsetTop;
        window.scrollTo({ top: start + (destination - start) * ease, behavior: 'instant' });
        if (duration < 1) {
          frame.current = requestAnimationFrame(tick);
          return;
        }
        completeNavigation();
      }
      frame.current = requestAnimationFrame(tick);
    }

    function restoreStone() {
      setJourneyPhase('undocking');
      timer.current = window.setTimeout(() => {
        if (returningToProject && reverseProjectExit) {
          slide();
          return;
        }
        setJourneyPhase('reforming');
        const settle = returningToProject ? reformTiming.projectHold : 0;
        timer.current = window.setTimeout(slide, reformTiming.shell + settle);
      }, reformTiming.undock);
    }

    function revealDiamond() {
      function dockDiamond() {
        setJourneyPhase('docking');
        slide();
        timer.current = window.setTimeout(() => setJourneyPhase('landed'), fractureTiming.dock);
      }

      setJourneyPhase(leavingCategoryPicker ? 'category-fracture' : 'fracture');
      timer.current = window.setTimeout(() => {
        // Commit the exposed diamond before starting its hold.
        flushSync(() => setJourneyPhase('diamond-preview'));
        timer.current = window.setTimeout(dockDiamond, fractureTiming.display);
      }, fractureTiming.approach);
    }

    if (leavingCategoryPicker) {
      setJourneyPhase('category-picker-exit');
      timer.current = window.setTimeout(revealingDiamond ? revealDiamond : slide, projectPickerExitDuration);
    } else if (revealingDiamond) {
      revealDiamond();
    } else if (restoringStone) {
      const exitWait = fromProfile ? profileExitTiming.duration + profileExitTiming.maxDelay : fromEpilogue ? epilogueTiming.exit : epilogueTiming.gemFade;
      timer.current = window.setTimeout(restoreStone, exitWait);
    } else if (fromEpilogueToContact) {
      timer.current = window.setTimeout(() => {
        setJourneyPhase('contact-break');
        timer.current = window.setTimeout(() => {
          setJourneyPhase('contact-slide');
          slide();
        }, epilogueTiming.contactBreak);
      }, epilogueTiming.contactFocus + epilogueTiming.contactHold);
    } else if (fromEpilogue) {
      timer.current = window.setTimeout(slide, epilogueTiming.exit);
    } else if (fromContactToEpilogue) {
      setJourneyPhase('epilogue-return');
      slide();
    } else if (leavingHero) {
      timer.current = window.setTimeout(slide, heroProjectTiming.copy + heroProjectTiming.focusPause);
    } else if (fromProfile) {
      const copyExit = profileExitTiming.duration + profileExitTiming.maxDelay;
      const headerDeparture = destination === 'epilogue' ? epilogueTiming.headerDeparture : 0;
      if (headerDeparture) setJourneyPhase('epilogue-departure');
      timer.current = window.setTimeout(slide, Math.max(copyExit, headerDeparture));
    } else {
      slide();
    }
  }, [enabled, isChoosingProject, nudgePrompt, onProjectTravel, reverseProjectExit, sectionIds, settleAt]);

  const step = useCallback((direction, distance) => {
    if (!enabled || transition.current) return;
    const index = current.current;
    const section = document.getElementById(sectionIds[index]);
    if (canScrollWithin(section, direction)) {
      if (direction < 0) nudgePrompt(direction);
      section.scrollBy({ top: direction * (distance ?? section.clientHeight * .8), behavior: 'smooth' });
      return;
    }
    if (stepInSection(sectionIds[index], direction)) {
      nudgePrompt(direction);
    } else goTo(index + direction);
  }, [enabled, goTo, nudgePrompt, sectionIds, stepInSection]);

  useEffect(() => {
    let lastWheel = -Infinity;
    let wheelAmount = 0;
    let wheelConsumed = false;
    let touchStart;
    let touchScroller;
    let touchScrollTop;

    function syncScroll() {
      let index = 0;
      for (const [candidate, id] of sectionIds.entries()) {
        if (document.getElementById(id).getBoundingClientRect().top <= window.innerHeight / 2) index = candidate;
      }
      select(index);
      if (!transition.current) {
        setSettled(index);
        setFocused(index !== 0);
      }
    }

    function syncViewport() {
      if (transition.current) return;
      const section = document.getElementById(sectionIds[current.current]);
      window.scrollTo({ top: section.offsetTop, behavior: 'instant' });
    }

    function wheel(event) {
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const section = sectionIds[current.current];
      if (event.ctrlKey || event.target.closest?.('dialog[open]') || (horizontal && section !== 'project')) return;
      const delta = (horizontal ? event.deltaX : event.deltaY)
        * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? window.innerHeight : 1);
      if (!delta) return;
      const now = performance.now();
      if (now - lastWheel > 155) {
        wheelAmount = 0;
        wheelConsumed = false;
      }
      lastWheel = now;
      if (!transition.current && !horizontal) {
        const scroller = document.getElementById(section);
        if (canScrollWithin(scroller, Math.sign(delta))) {
          // A single wheel gesture should not both reach the edge and leave the section.
          wheelConsumed = true;
          if (delta < 0) nudgePrompt(-1);
          if (event.target.closest?.('[data-section-scroll]') !== scroller) {
            event.preventDefault();
            scroller.scrollBy({ top: delta, behavior: 'instant' });
          }
          return;
        }
      }
      event.preventDefault();
      wheelAmount += delta;
      if (wheelConsumed || Math.abs(wheelAmount) < 20) return;
      wheelConsumed = true;
      if (horizontal) {
        if (!transition.current) stepInSection(section, Math.sign(wheelAmount));
      } else step(Math.sign(wheelAmount));
    }

    function key(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented || event.repeat) return;
      if (event.target.closest?.('dialog[open]')) return;
      if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
        if (!transition.current && stepInSection(sectionIds[current.current], event.code === 'ArrowLeft' ? -1 : 1)) event.preventDefault();
        return;
      }
      if (event.target.closest?.('input, select, textarea, button, [contenteditable]')) return;
      if (event.code === 'Space' && event.target.closest?.('a')) return;
      const down = event.code === 'ArrowDown' || event.code === 'PageDown' || (event.code === 'Space' && !event.shiftKey);
      const up = event.code === 'ArrowUp' || event.code === 'PageUp' || (event.code === 'Space' && event.shiftKey);
      if (!down && !up && event.code !== 'Home' && event.code !== 'End') return;
      event.preventDefault();
      if (down || up) {
        step(down ? 1 : -1, event.code.startsWith('Arrow') ? 48 : undefined);
      } else goTo(event.code === 'Home' ? 0 : sectionIds.length - 1);
    }

    function touchstart(event) {
      touchStart = event.touches.length === 1 && !event.target.closest?.('dialog[open]') ? event.touches[0] : undefined;
      const section = touchStart && enabled && !transition.current ? document.getElementById(sectionIds[current.current]) : null;
      touchScroller = section?.hasAttribute('data-section-scroll') ? section : undefined;
      touchScrollTop = touchScroller?.scrollTop;
    }

    function touchmove(event) {
      if (!touchStart || !touchScroller || !event.cancelable || event.touches.length !== 1) return;
      const touch = event.touches[0];
      const dx = touchStart.clientX - touch.clientX;
      const dy = touchStart.clientY - touch.clientY;
      // Keep boundary swipes available to section navigation while content scrolls natively.
      if (Math.abs(dy) > Math.abs(dx) && !canScrollWithin(touchScroller, Math.sign(dy), touchScrollTop)) event.preventDefault();
    }

    function touchcancel() {
      touchStart = undefined;
    }

    function touchend(event) {
      if (!touchStart || event.touches.length) return;
      const touch = event.changedTouches[0];
      const dx = touchStart.clientX - touch.clientX;
      const dy = touchStart.clientY - touch.clientY;
      touchStart = undefined;
      if (touchScroller && touchScroller.scrollTop !== touchScrollTop) return;
      if (Math.abs(dy) > 35 && Math.abs(dy) > Math.abs(dx)) step(Math.sign(dy), Math.abs(dy));
      else if (!transition.current && Math.abs(dx) > 35 && Math.abs(dx) > Math.abs(dy)) stepInSection(sectionIds[current.current], Math.sign(dx));
    }

    window.addEventListener('scroll', syncScroll, { passive: true });
    window.addEventListener('resize', syncViewport);
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('keydown', key);
    window.addEventListener('touchstart', touchstart, { passive: true });
    window.addEventListener('touchmove', touchmove, { passive: false });
    window.addEventListener('touchend', touchend, { passive: true });
    window.addEventListener('touchcancel', touchcancel, { passive: true });
    return () => {
      window.removeEventListener('scroll', syncScroll);
      window.removeEventListener('resize', syncViewport);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('keydown', key);
      window.removeEventListener('touchstart', touchstart);
      window.removeEventListener('touchmove', touchmove);
      window.removeEventListener('touchend', touchend);
      window.removeEventListener('touchcancel', touchcancel);
      window.clearTimeout(timer.current);
      cancelAnimationFrame(frame.current);
      pulse.current?.cancel();
      transition.current = false;
    };
  }, [enabled, goTo, nudgePrompt, sectionIds, select, step, stepInSection]);

  return { active, settled, focused, leavingForProfile, leavingForHero, leavingProfile, journeyPhase, returningToEpilogue, epilogueApproach, endingExit, directArrival, jumpTo, step, prompt };
}
