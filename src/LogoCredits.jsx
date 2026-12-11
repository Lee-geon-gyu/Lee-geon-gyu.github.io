import { MenuOverlay } from './MenuOverlay.jsx';
import { RollButtonLabel } from './RollButtonLabel.jsx';

function CreditLink({ href, children }) {
  return (
    <a className="credit-roll" href={href} target="_blank" rel="noreferrer">
      {children.split(/(\s+)/).map((part, index) => part.trim() ? <RollButtonLabel key={index}>{part}</RollButtonLabel> : part)}
    </a>
  );
}

export function LogoCredits({ available }) {
  return (
    <MenuOverlay credits available={available} label="Logo Credits" closeLabel="Back to Contact"
      artTitle={<h2 className="responsive-menu-title">Logo Credits</h2>}
      renderTrigger={props => (
        <button className="contact-logo-credits credit-roll" type="button" lang="en" {...props}>
          <RollButtonLabel>Logo Credits</RollButtonLabel>
        </button>
      )}>
      {() => (
        <ol className="logo-credits-list" role="list">
          <li><span>White Figma icon from the <CreditLink href="https://www.figma.com/using-the-figma-brand/">Figma brand assets</CreditLink>.</span></li>
          <li><span><CreditLink href="https://www.w3.org/html/logo/">HTML5 logo by W3C</CreditLink>, <CreditLink href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</CreditLink>. Adapted to white with a transparent numeral.</span></li>
          <li><span><CreditLink href="https://commons.wikimedia.org/wiki/File:CSS3_logo.svg">CSS3 logo by daPhyre, Elfi and ExE Boss</CreditLink>, <CreditLink href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</CreditLink>. Adapted to white with a transparent numeral.</span></li>
          <li><span><CreditLink href="https://sass-lang.com/styleguide/brand/">White Sass logo</CreditLink>, <CreditLink href="https://creativecommons.org/licenses/by-nc-sa/3.0/">CC BY-NC-SA 3.0</CreditLink>. Reproduced in SVG.</span></li>
          <li><span><CreditLink href="https://github.com/voodootikigod/logo.js">JS Logo by the Community and Christopher Williams</CreditLink>, <CreditLink href={import.meta.env.BASE_URL + 'images/Logo/LICENSE-JavaScript.txt'}>MIT License</CreditLink>. The original letter paths are shown in white on a transparent canvas.</span></li>
          <li><span>White single-color TypeScript mark from the <CreditLink href="https://www.typescriptlang.org/branding/">TypeScript brand assets</CreditLink>.</span></li>
          <li><span><CreditLink href="https://github.com/reactjs/react.dev/blob/main/public/images/brand/logo_dark.svg">React logo from react.dev</CreditLink>, <CreditLink href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</CreditLink>. Adapted to white.</span></li>
          <li><span><CreditLink href="https://gsap.com/">GSAP</CreditLink> logo and <CreditLink href="https://blog.codepen.io/2014/03/07/codepen-icon/">CodePen</CreditLink> mark from <CreditLink href="https://github.com/gilbarbara/logos">SVG Logos</CreditLink>, displayed in white.</span></li>
          <li><span>Swiper logo from the <CreditLink href="https://github.com/nolimits4web/swiper-website/blob/master/public/images/swiper-logo.svg">Swiper website repository</CreditLink>, displayed in white.</span></li>
          <li><span>White Visual Studio Code icon from the <CreditLink href="https://code.visualstudio.com/brand">VS Code brand assets</CreditLink>.</span></li>
          <li><span>White GitHub Invertocat from the <CreditLink href="https://brand.github.com/foundations/logo">GitHub brand assets</CreditLink>.</span></li>
          <li><span>Codex logo by <CreditLink href="https://openai.com/brand/">OpenAI</CreditLink>, sourced from <CreditLink href="https://github.com/agentsmd/agents.md/blob/main/public/logos/codex.svg">AGENTS.md</CreditLink>, displayed in white.</span></li>
        </ol>
      )}
    </MenuOverlay>
  );
}
