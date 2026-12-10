import { AnimatedText } from './AnimatedText.jsx';
import { RollButtonLabel } from './RollButtonLabel.jsx';
import { compactContactFragmentX, contactFleckLayout, contactFragmentLayout } from './stone/contact-fragments.js';
import './contact.css';

const fallbackLayout = [...contactFragmentLayout].sort((a, b) =>
  Math.atan2(a.y, a.x) - Math.atan2(b.y, b.x));
const fallbackFragments = [...fallbackLayout, ...contactFleckLayout].map((target, index) => {
  const step = Math.PI * 2 / fallbackLayout.length;
  const angle = -Math.PI + step * (index % fallbackLayout.length);
  const point = (t) => `${50 + Math.cos(t) * 100}% ${50 + Math.sin(t) * 100}%`;
  const facing = Math.cos(target.tilt * Math.PI / 180) * Math.cos(target.turn * Math.PI / 180);
  const frontLight = Math.max(0, (Math.abs(facing) - .55) / .45);
  return {
    '--fragment-clip': `polygon(50% 50%, ${point(angle)}, ${point(angle + step)})`,
    '--fragment-x': `${target.x * 100}vw`,
    '--fragment-mobile-x': `${compactContactFragmentX(target) * 100}vw`,
    '--fragment-y': `${target.y * 100}svh`,
    '--fragment-rotation': `${target.roll}deg`,
    '--fragment-tilt': `${target.tilt}deg`,
    '--fragment-turn': `${target.turn}deg`,
    '--fragment-parallax-depth': target.parallaxDepth,
    '--fragment-width': target.width * 6.4,
    '--fragment-height': target.height * 10,
    '--fragment-opacity': .78 + target.depth * .13,
    '--fragment-reflection-opacity': (.46 * facing ** 2 + .23 * frontLight ** 2) * (.6 + .4 * target.depth),
    '--fragment-reflection-brightness': 1 + 1.65 * frontLight,
    '--fragment-start-size': index < fallbackLayout.length ? 1 : .001,
    '--fragment-drift': `${5 + index % 4}s`,
  };
});

export function ContactDiamondFallback() {
  return <div className="contact-diamond-fallback">
    {fallbackFragments.map((style) => (
      <span key={`${style['--fragment-x']}:${style['--fragment-y']}`} className="contact-fragment" style={style}>
        <span className="contact-fragment-piece">
          <span className="contact-fragment-reflection" />
        </span>
      </span>
    ))}
  </div>;
}

export function Contact({ revealed }) {
  return (
    <footer id="contact" className="contact" aria-labelledby="contact-title" data-section-scroll data-revealed={revealed}>
      <div className="contact-main" inert={!revealed}>
        <h2 id="contact-title" className="contact-title" lang="en">
          <AnimatedText text="CONTACT" letterClassName="contact-letter" />
        </h2>
        <div className="contact-details">
          <dl>
            <div className="contact-row contact-mask">
              <dt lang="en"><span className="contact-rise">Mobile</span></dt>
              <dd><a className="contact-rise" href="tel:01087397139">010-8739-7139</a></dd>
            </div>
            <div className="contact-row contact-mask" style={{ '--contact-row-order': 1 }}>
              <dt lang="en"><span className="contact-rise">E-mail</span></dt>
              <dd><a className="contact-rise" href="mailto:gungyu0203@naver.com">gungyu0203@naver.com</a></dd>
            </div>
          </dl>
          <div className="contact-mask" style={{ '--contact-row-order': 2 }}>
            <nav className="contact-links contact-rise" aria-label="외부 프로필">
              <a className="roll-button" href="https://github.com/Lee-geon-gyu"><RollButtonLabel>GitHub</RollButtonLabel></a>
              <a className="roll-button" href="https://velog.io/@gungyu0203/posts"><RollButtonLabel>Velog</RollButtonLabel></a>
            </nav>
          </div>
        </div>
      </div>
      <div className="contact-legal" inert={!revealed}>
        <div className="contact-legal-panel">
          <p>상업적 목적이 아닌 개인 포트폴리오용으로 제작된 사이트입니다.</p>
          <p lang="en">© 2026 Lee geon-gyu Portfolio. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
