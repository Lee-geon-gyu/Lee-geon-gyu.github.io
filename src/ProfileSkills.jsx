import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const logoDirectory = import.meta.env.BASE_URL + "images/Logo/";
const skillGroups = [
  {
    label: "Design",
    items: [
      ["Adobe Photoshop", "photoshop", "wide"],
      ["Adobe Illustrator", "illustrator", "wide"],
      ["Figma", "figma"],
    ],
  },
  {
    label: "Frontend",
    items: [
      ["HTML 5", "html"],
      ["CSS3", "css"],
      ["SASS", "sass", "wide"],
      ["Javascript", "javascript"],
      ["Typescript", "typescript"],
      ["React", "react"],
      ["GSAP", "gsap", "wide mono"],
      ["Swiper", "swiper"],
    ],
  },
  {
    label: "Workflow",
    items: [
      ["VS Code", "vscode"],
      ["CodePen", "codepen", "mono"],
      ["GitHub", "github", "mono"],
      ["Codex(GPT)", "codex", "mono"],
      ["Microsoft Excel", "excel", "wide"],
      ["Microsoft PPT", "powerpoint", "wide"],
    ],
  },
];

function positionTooltip(tooltip, button, pointer) {
  const viewportMargin = 8;
  const gap = 14;
  const buttonBounds = pointer ? null : button.getBoundingClientRect();
  const x = pointer?.x ?? buttonBounds.right;
  const y = pointer?.y ?? (buttonBounds.top + buttonBounds.bottom) / 2;
  const rightLimit = innerWidth - viewportMargin - tooltip.offsetWidth;
  const bottomLimit = innerHeight - viewportMargin - tooltip.offsetHeight;
  const left = x + gap <= rightLimit ? x + gap : x - gap - tooltip.offsetWidth;
  const top = y + gap <= bottomLimit ? y + gap : y - gap - tooltip.offsetHeight;
  tooltip.style.transform = `translate3d(${Math.max(viewportMargin, Math.min(rightLimit, left))}px, ${Math.max(viewportMargin, Math.min(bottomLimit, top))}px, 0)`;
}

export function ProfileSkills({ enabled }) {
  const [trigger, setTrigger] = useState(null);
  const pointer = useRef(null);
  const tooltip = useRef(null);

  useLayoutEffect(() => {
    if (!enabled) {
      if (trigger) setTrigger(null);
      return;
    }
    if (!trigger) return;

    const position = () => positionTooltip(tooltip.current, trigger, pointer.current);
    const hideOnEscape = (event) => {
      if (event.key === "Escape") setTrigger(null);
    };
    const hideOutside = (event) => {
      if (!trigger.contains(event.target)) setTrigger(null);
    };
    const followScroll = () => {
      if (pointer.current) setTrigger(null);
      else position();
    };

    position();
    document.addEventListener("keydown", hideOnEscape);
    document.addEventListener("pointerdown", hideOutside);
    window.addEventListener("resize", position);
    window.addEventListener("scroll", followScroll, true);
    return () => {
      document.removeEventListener("keydown", hideOnEscape);
      document.removeEventListener("pointerdown", hideOutside);
      window.removeEventListener("resize", position);
      window.removeEventListener("scroll", followScroll, true);
    };
  }, [enabled, trigger]);

  function show(button, point = null) {
    pointer.current = point;
    setTrigger(button);
    if (trigger === button && tooltip.current) positionTooltip(tooltip.current, button, point);
  }

  function dismiss(event) {
    const button = event.currentTarget;
    setTrigger((current) => current === button ? null : current);
  }

  return (
    <>
      <ul className="profile-skills" lang="en">
        {skillGroups.map(({ label, items }, index) => (
          <li key={label} style={{ "--profile-row-step": index }}>
            <p className="profile-skill-category"><span className="profile-rise">{label}</span></p>
            <ul>
              {items.map(([name, logo, variant]) => (
                <li key={name}>
                  <button
                    type="button"
                    className="profile-skill-icon profile-rise"
                    data-variant={variant}
                    aria-label={name}
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") show(event.currentTarget, { x: event.clientX, y: event.clientY });
                    }}
                    onPointerMove={(event) => {
                      if (event.pointerType !== "mouse" || trigger !== event.currentTarget || !tooltip.current) return;
                      pointer.current = { x: event.clientX, y: event.clientY };
                      positionTooltip(tooltip.current, trigger, pointer.current);
                    }}
                    onPointerLeave={(event) => {
                      if (event.pointerType !== "mouse") return;
                      if (event.currentTarget.matches(":focus-visible")) show(event.currentTarget);
                      else dismiss(event);
                    }}
                    onFocus={(event) => {
                      if (event.currentTarget.matches(":focus-visible")) show(event.currentTarget);
                    }}
                    onBlur={dismiss}
                    onClick={(event) => {
                      if (event.nativeEvent.pointerType !== "mouse") show(event.currentTarget);
                    }}
                  >
                    <img src={`${logoDirectory}${logo}.svg`} alt="" width="32" height="32" draggable={false} />
                  </button>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {enabled && trigger && createPortal(
        <span ref={tooltip} className="profile-skill-tooltip" aria-hidden="true" lang="en">
          {trigger.getAttribute("aria-label")}
        </span>,
        document.body,
      )}
    </>
  );
}
