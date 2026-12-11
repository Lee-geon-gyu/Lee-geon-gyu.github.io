import { EnvelopeSimple } from '@phosphor-icons/react/dist/csr/EnvelopeSimple';
import { List } from '@phosphor-icons/react/dist/csr/List';
import { Phone } from '@phosphor-icons/react/dist/csr/Phone';
import { MenuOverlay } from './MenuOverlay.jsx';
import { RollButtonLabel } from './RollButtonLabel.jsx';

export function ResponsiveMenu({ subtitle, title, children }) {
  return (
    <MenuOverlay
      label="전체 메뉴"
      artTitle={<>
        <span className="responsive-menu-subtitle" lang="en">{subtitle}</span>
        <span className="responsive-menu-title" lang="en">{title}</span>
      </>}
      renderTrigger={props => (
        <button className="menu-toggle" type="button" aria-label="메뉴 열기" {...props}>
          <List aria-hidden="true" />
        </button>
      )}>
      {closeMenu => <>
        <nav className="responsive-menu-nav" aria-label="주 메뉴">
          <p className="responsive-menu-label" lang="en">Main</p>
          <ul>{children(closeMenu)}</ul>
        </nav>
        <address className="responsive-menu-details">
          <p><Phone aria-hidden="true" /><span>010-8739-7139</span></p>
          <p><EnvelopeSimple aria-hidden="true" /><span>gungyu0203@naver.com</span></p>
          <a className="responsive-menu-github github-button roll-button" href="https://github.com/Lee-geon-gyu">
            <RollButtonLabel>GitHub</RollButtonLabel>
          </a>
        </address>
      </>}
    </MenuOverlay>
  );
}
