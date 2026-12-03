import { AnimatedText } from './AnimatedText.jsx';
import { epilogueLines } from './epilogue-motion.js';
import './epilogue.css';

function LetterLines({ lines }) {
  let offset = 0;
  return lines.map((line, index) => {
    const lineTiming = { '--epilogue-prior-letters': offset, '--epilogue-prior-lines': index };
    offset += Array.from(line).length;
    return (
      <span key={line} className="epilogue-line" style={lineTiming}>
        <AnimatedText text={line} letterClassName="epilogue-letter" wordClassName="epilogue-word" />
      </span>
    );
  });
}

export function Epilogue({ revealed, exiting, returning }) {
  return (
    <section id="epilogue" className="epilogue" aria-label="Epilogue" data-revealed={revealed} data-exiting={exiting} data-returning={returning}>
      <div className="epilogue-content" inert={!revealed || exiting}>
        <h2 className="epilogue-title" lang="en">
          <LetterLines lines={epilogueLines} />
        </h2>
      </div>
    </section>
  );
}
