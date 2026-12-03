export function AnimatedText({ text, letterClassName, wordClassName }) {
  function renderLetters(word, start = 0) {
    return Array.from(word, (letter, index) => letter === ' ' ? letter : (
      <span key={index} className={letterClassName} style={{ '--letter-index': start + index }}>{letter}</span>
    ));
  }

  let offset = 0;
  return (
    <>
      <span className="visually-hidden">{text}</span>
      <span aria-hidden="true">
        {wordClassName ? text.split(/(\s+)/u).map(part => {
          const start = offset;
          offset += Array.from(part).length;
          return /^\s*$/u.test(part) ? part : (
            <span key={start} className={wordClassName}>{renderLetters(part, start)}</span>
          );
        }) : renderLetters(text)}
      </span>
    </>
  );
}
