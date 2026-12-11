import { RollButtonLabel } from './RollButtonLabel.jsx';

export function GitHubButton({ className }) {
  return (
    <a className={`${className} github-button roll-button`} href="https://github.com/Lee-geon-gyu">
      <RollButtonLabel>
        <img className="github-button-icon" src={import.meta.env.BASE_URL + 'images/github.svg'} alt="" width="20" height="20" />
        <span>GitHub</span>
      </RollButtonLabel>
    </a>
  );
}
