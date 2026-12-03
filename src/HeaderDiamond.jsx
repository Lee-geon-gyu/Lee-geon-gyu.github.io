import diamondMark from './assets/header-diamond.svg';
import brilliantImage from './assets/brilliant-cut.webp';

export function HeaderDiamond({ markRef, gemRef, mounted, landed }) {
  return (
    <span ref={markRef} className="wordmark-mark" data-landed={landed} aria-hidden="true">
      <span className="wordmark-stone">
        <img className="wordmark-vector" src={diamondMark} width="64" height="38" alt="" />
        {mounted && (
          <span className="wordmark-gem">
            <canvas ref={gemRef} />
            <img className="wordmark-gem-fallback" src={brilliantImage} alt="" />
          </span>
        )}
      </span>
    </span>
  );
}
