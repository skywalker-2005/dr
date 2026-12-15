import React, { useState } from 'react';

function PhotoChoice({ pair, index, state, onClick }) {
  return (
    <button
      type="button"
      className={`match-photo ${state}`}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={`Выбрать фото ${index + 1}`}
      aria-pressed={state === 'selected'}
      disabled={state === 'matched'}
    >
      <img
        src={pair.image}
        alt={pair.alt || `Фото ${index + 1}`}
        onError={(event) => {
          event.currentTarget.hidden = true;
          event.currentTarget.nextElementSibling.hidden = false;
        }}
      />
      <span className="match-photo-placeholder" hidden>✳</span>
      {state === 'matched' && <span className="match-check">✓</span>}
    </button>
  );
}

export default function MatchGame({ pairs }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrongName, setWrongName] = useState(null);
  const complete = matched.length === pairs.length;

  function choosePerson(index) {
    if (selectedPhoto === null || matched.includes(selectedPhoto)) return;
    if (pairs[selectedPhoto].person === pairs[index].person) {
      setMatched((current) => [...current, selectedPhoto]);
      setSelectedPhoto(null);
      setWrongName(null);
    } else {
      setWrongName(index);
      window.setTimeout(() => setWrongName(null), 650);
    }
  }

  function reset() {
    setSelectedPhoto(null);
    setMatched([]);
    setWrongName(null);
  }

  return (
    <section className="match-game" aria-label="Игра: соедини фото и автора" onClick={(event) => event.stopPropagation()}>
      <div className="match-column">
        <p className="match-label">ФОТО</p>
        <div className="match-photos">
          {pairs.map((pair, index) => (
            <PhotoChoice
              pair={pair}
              index={index}
              state={matched.includes(index) ? 'matched' : selectedPhoto === index ? 'selected' : ''}
              onClick={() => {
                if (!matched.includes(index)) {
                  setSelectedPhoto(index);
                  setWrongName(null);
                }
              }}
              key={pair.image}
            />
          ))}
        </div>
      </div>
      <div className="match-column">
        <p className="match-label">АВТОР</p>
        <div className="match-names">
          {pairs.map((pair, index) => (
            <button
              type="button"
              className={`match-name ${matched.some((photoIndex) => pairs[photoIndex].person === pair.person) ? 'matched' : ''} ${wrongName === index ? 'wrong' : ''}`}
              onClick={(event) => {
                event.stopPropagation();
                choosePerson(index);
              }}
              disabled={complete || matched.some((photoIndex) => pairs[photoIndex].person === pair.person)}
              key={pair.person}
            >
              {pair.person}
              {matched.some((photoIndex) => pairs[photoIndex].person === pair.person) && <span>✓</span>}
            </button>
          ))}
        </div>
      </div>
      {complete ? (
        <div className="game-result">
          <span>ВСЁ СОШЛОСЬ ✨</span>
          <button type="button" onClick={reset}>Сыграть ещё</button>
        </div>
      ) : (
        <p className="game-hint">{selectedPhoto === null ? 'Выбери фото' : 'Теперь выбери автора'} · {matched.length}/{pairs.length}</p>
      )}
    </section>
  );
}