import { useState } from 'react';
import { AnimatedText } from './AnimatedText';
import diamondMark from './assets/header-diamond.svg?raw';
import wordmark from './assets/loader-wordmark.svg?raw';
import './portfolio-loader.css';

const diamondMarkup = { __html: diamondMark };
const wordmarkMarkup = { __html: wordmark };

export function PortfolioLoader({ ready, onExit }) {
  const [assembled, setAssembled] = useState(false);

  function finishAssembly(event) {
    if (event.animationName === 'caption-rise' && !event.target.nextElementSibling) setAssembled(true);
  }

  return (
    <div className="portfolio-loader" data-exiting={ready && assembled} onAnimationEnd={event => {
      if (event.animationName === 'portfolio-loader-fold') onExit();
    }}>
      <span className="visually-hidden" role="status">포트폴리오를 불러오는 중입니다.</span>
      <div className="portfolio-loader-brand" lang="en" aria-hidden="true">
        <span className="portfolio-loader-mark" dangerouslySetInnerHTML={diamondMarkup} />
        <div className="portfolio-loader-wordmark">
          <span className="portfolio-loader-title" dangerouslySetInnerHTML={wordmarkMarkup} />
        </div>
        <p className="portfolio-loader-subtitle" onAnimationEnd={finishAssembly}>
          <AnimatedText text="The Portfolio Session" letterClassName="portfolio-loader-subtitle-letter" />
        </p>
      </div>
    </div>
  );
}
