import { CalendarBlank } from "@phosphor-icons/react/dist/csr/CalendarBlank";
import { EnvelopeSimple } from "@phosphor-icons/react/dist/csr/EnvelopeSimple";
import { Phone } from "@phosphor-icons/react/dist/csr/Phone";
import { useLayoutEffect, useRef } from "react";
import { ProfilePortrait } from "./ProfilePortrait.jsx";
import "./profile.css";

const education = [
  ["UI/UX 웹디자이너 및 퍼블리셔 양성과정", "2025. 05 - 2025. 12"],
  ["선문대학교 졸업", "2018. 03 - 2025. 02"],
  ["세교고등학교 졸업", "2015. 03 - 2018. 02"],
];

const achievements = [
  ["학과 우수 장학금", "2023. 08"],
  ["학과 수석 장학금", "2023. 02"],
];

const licenses = [
  "웹디자인개발기능사",
  "ACP Photoshop",
  "ACP Illustrator",
  // "컴퓨터활용능력 2급", // 결과 발표 후 표시
  "자동차운전면허 1종 보통",
];

const skills = [
  ["Adobe Photoshop", "Adobe Illustrator", "Figma", "HTML 5", "CSS3", "SASS"],
  ["React", "VS Code", "CodePen", "Swiper", "Javascript", "Typescript"],
  [
    "Codex(GPT)",
    "Claude",
    "GSAP",
    "GitHub",
    "Microsoft Excel",
    "Microsoft PPT",
  ],
];

function ProfileGroup({ title, start, children }) {
  return (
    <div className="profile-group" style={{ "--profile-group-step": start }}>
      <h3 lang="en">
        <span className="profile-rise">{title}</span>
      </h3>
      {children}
    </div>
  );
}

function DatedRecords({ records }) {
  return (
    <dl className="profile-dates">
      {records.map(([label, date], index) => (
        <div key={label} style={{ "--profile-row-step": index }}>
          <dt>
            <span className="profile-rise">{label}</span>
          </dt>
          <dd>
            <span className="profile-rise">{date}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Profile({ revealed, exiting }) {
  const licenseStart = education.length + achievements.length;
  const sectionRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const layout = section.firstElementChild;
    const responsive = window.matchMedia("(width <= 1440px)");

    function fitSpacing() {
      delete section.dataset.spacing;
      if (!responsive.matches) return;

      const { paddingTop, paddingBottom } = getComputedStyle(section);
      const availableHeight = section.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
      if (layout.getBoundingClientRect().height <= availableHeight + 1) return;

      section.dataset.spacing = "minimum";
      if (layout.getBoundingClientRect().height > availableHeight + 1) section.dataset.spacing = "tight";
    }

    const resize = new ResizeObserver(fitSpacing);
    resize.observe(section);
    resize.observe(layout);
    responsive.addEventListener("change", fitSpacing);
    fitSpacing();
    return () => {
      resize.disconnect();
      responsive.removeEventListener("change", fitSpacing);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="profile"
      className="profile"
      aria-labelledby="profile-title"
      data-section-scroll
      data-revealed={revealed}
      data-exiting={exiting}
    >
      <div className="profile-layout" inert={!revealed || exiting}>
        <div className="profile-identity">
          <ProfilePortrait />
          <div className="profile-bio">
            <h2
              id="profile-title"
              className="profile-name"
              style={{ "--profile-left-step": 1 }}
            >
              이건규 <span lang="en">Lee geon-gyu</span>
            </h2>
            <ul className="profile-contact">
              <li style={{ "--profile-left-step": 2 }}>
                <CalendarBlank aria-hidden="true" />
                <time dateTime="2000-02-03">2000. 02. 03</time>
              </li>
              <li style={{ "--profile-left-step": 3 }}>
                <Phone aria-hidden="true" />
                <a href="tel:01087397139">010-8739-7139</a>
              </li>
              <li style={{ "--profile-left-step": 4 }}>
                <EnvelopeSimple aria-hidden="true" />
                <a href="mailto:gungyu0203@naver.com">gungyu0203@naver.com</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="profile-records">
          <ProfileGroup title="Education" start={0}>
            <DatedRecords records={education} />
          </ProfileGroup>
          <ProfileGroup title="Achievement" start={education.length}>
            <DatedRecords records={achievements} />
          </ProfileGroup>
          <ProfileGroup title="License" start={licenseStart}>
            <ul className="profile-licenses">
              {licenses.map((license, index) => (
                <li key={license} style={{ "--profile-row-step": index }}>
                  <span className="profile-rise">{license}</span>
                </li>
              ))}
            </ul>
          </ProfileGroup>
          <ProfileGroup
            title={<>Skills <span className="profile-skills-ampersand">&amp;</span> Tools</>}
            start={licenseStart + licenses.length}
          >
            <ul className="profile-skills" lang="en">
              {skills.map((row, index) => (
                <li key={row[0]} style={{ "--profile-row-step": index }}>
                  <ul>
                    {row.map((skill) => (
                      <li key={skill}>
                        <span className="profile-rise">{skill}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </ProfileGroup>
        </div>
      </div>
    </section>
  );
}
