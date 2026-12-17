import React, { useState } from 'react';

function shuffleNames(pairs) {
  const order = pairs.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.length > 1 && order.every((v, i) => v === i)) order.push(order.shift());
  return order;
}

function PhotoChoice({ pair, index, state, onClick }) {
  return (
    <button
      type="button"
      className={`match-photo ${state}`}
      onClick={(event) => {
        event.stopPropagation();
        onClick();
      }}
      aria-label={`Выбрать рисунок ${index + 1}`}
      aria-pressed={state === 'selected'}
      disabled={state === 'matched'}
    >
      {pair.image && (
        <img
          src={pair.image}
          alt={pair.alt || `Рисунок ${index + 1}`}
          onError={(event) => {
            event.currentTarget.hidden = true;
            event.currentTarget.nextElementSibling.hidden = false;
          }}
        />
      )}
      <span className="match-photo-placeholder" hidden={Boolean(pair.image)}>{pair.symbol || '✳'}</span>
      {state === 'matched' && <span className="match-check">✓</span>}
    </button>
  );
}

export default function MatchGame({ pairs }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [matched, setMatched] = useState([]);
  const [wrongName, setWrongName] = useState(null);
  const [order, setOrder] = useState(() => shuffleNames(pairs));
  const [usedNames, setUsedNames] = useState([]);
  React.useEffect(() => {
    if (wrongName === null) return;
    const timer = setTimeout(() => setWrongName(null), 650);
    return () => clearTimeout(timer);
  }, [wrongName]);
  const complete = matched.length === pairs.length;

  function choosePerson(index) {
    if (selectedPhoto === null || matched.includes(selectedPhoto)) return;
    if (pairs[selectedPhoto].person === pairs[index].person) {
      setUsedNames(current => [...current, index]);
      setMatched((current) => [...current, selectedPhoto]);
      setSelectedPhoto(null);
      setWrongName(null);
    } else {
      setWrongName(index);
    }
  }

  function reset() {
    setSelectedPhoto(null);
    setMatched([]);
    setUsedNames([]);
    setOrder(shuffleNames(pairs));
    setWrongName(null);
  }

  return (
    <section className="match-game" aria-label="Игра: соедини рисунок и автора" onClick={(event) => event.stopPropagation()}>
      <div className="match-column">
        <p className="match-label">РИСУНОК</p>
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
              key={`${pairs[index].person}-${index}`}
            />
          ))}
        </div>
      </div>
      <div className="match-column">
        <p className="match-label">АВТОР</p>
        <div className="match-names">
          {order.map((index) => (
            <button
              type="button"
              className={`match-name ${usedNames.includes(index) ? 'matched' : ''} ${wrongName === index ? 'wrong' : ''}`}
              onClick={(event) => {
                event.stopPropagation();
                choosePerson(index);
              }}
              disabled={complete || usedNames.includes(index)}
              key={index}
            >
              {pairs[index].person}
              {usedNames.includes(index) && <span>✓</span>}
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
        <p className="game-hint">{selectedPhoto === null ? 'Выбери рисунок' : 'Теперь выбери автора'} · {matched.length}/{pairs.length}</p>
      )}
    </section>
  );
}
