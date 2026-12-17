import Places from './Places.jsx';
import React from 'react';
import MatchGame from './MatchGame.jsx';

function MediaPlaceholder({ label = 'Твоё фото', emoji = '✳', className = '', hidden = false }) {
  return (
    <div className={`media-placeholder ${className}`} aria-label={label} hidden={hidden}>
      <span className="placeholder-spark" aria-hidden="true">{emoji}</span>
      <span>{label}</span>
    </div>
  );
}

function PhotoGrid({ items }) {
  return (
    <div className="photo-grid">
      {items.map((item, index) => (
        <figure className={`photo-tile photo-${item.shape || 'square'}`} key={`${item.src || item.label}-${index}`}>
          {item.src && (
            <img
              src={item.src}
              alt={item.alt || ''}
              onError={(event) => {
                event.currentTarget.hidden = true;
                event.currentTarget.nextElementSibling.hidden = false;
              }}
            />
          )}
          <MediaPlaceholder label="Твоё фото" className="photo-fallback" hidden={Boolean(item.src)} />
          <figcaption>{item.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function VideoMessage({ src, poster, from, index, total }) {
  const [unavailable, setUnavailable] = React.useState(false);
  return (
    <figure className="clip">
      <figcaption>
        {total && <small>Поздравление {index + 1} / {total}</small>}
        <strong>{from}</strong>
      </figcaption>
      {src && !unavailable ? (
        <video controls playsInline preload="metadata" poster={poster || undefined}
          src={src} aria-label={`Поздравление от ${from}`} onError={() => setUnavailable(true)} />
      ) : (
        <p>Видео недоступно. {src && <a href={src}>Открыть файл</a>}</p>
      )}
    </figure>
  );
}

function Artists() {
  return <div className="artists">
    <h1>Ваш топ-исполнителей этого года,</h1>
    <div className="sound-wave" aria-hidden="true">
      {Array.from({ length: 25 }, (_, i) => <i key={i} style={{ '--i': i }} />)}
      <span>?</span>
    </div>
    <p>Кто же это?</p>
  </div>;
}

function Photo({ src, alt, label, ratio = '1', tilt = 0, fit = 'cover', focus, radius }) {
  const [missing, setMissing] = React.useState(false);
  return (
    <figure className="photo-tile single-photo" style={{ aspectRatio: ratio, transform: `rotate(${tilt}deg)`, borderRadius: radius }}>
      {src && !missing
        ? <img src={src} alt={alt || ''} style={{ objectFit: fit, objectPosition: focus }} onError={() => setMissing(true)} />
        : <MediaPlaceholder label={alt} />}
      {label && <figcaption>{label}</figcaption>}
    </figure>
  );
}

function Totem({ date, src }) {
  const [progress, setProgress] = React.useState(0);
  const [ready, setReady] = React.useState(false);
  const [run, setRun] = React.useState(0);
  React.useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(100);
      return;
    }
    const start = performance.now();
    const timer = setInterval(() => {
      const value = Math.min(100, Math.floor((performance.now() - start) / 38));
      setProgress(value);
      if (value === 100) clearInterval(timer);
    }, 50);
    return () => clearInterval(timer);
  }, [run]);
  const done = ready && progress === 100;
  const stage = ['Читаем дату рождения', 'Плетём паутину', 'Ищем созвездие', 'Проявляем тотем'][Math.min(3, Math.floor(progress / 25))];
  return (
    <div className={done ? 'totem done' : 'totem'}>
      <b>Код рождения · {date}</b>
      <div className="scanner">
        <div className="orbit" />
        <img src={src} onLoad={() => setReady(true)} alt="Тотемный паук со знаком Стрельца" />
        {!done && <strong>{Math.min(99,progress)}%</strong>}
      </div>
      <div role="status">{done ? 'Паук-Стрелец!' : stage + '…'}</div>
      {done && <button onClick={() => { setProgress(0); setRun(run + 1); }}>Ещё раз ↻</button>}
    </div>
  );
}

function Ranking({ items }) {
  return <ol className="ranking">{items.map(([word,count],i) =>
    <li key={word} style={{ '--i': i }}><small>#{i+1}</small>{word}<b>{count.toLocaleString('ru-RU')}</b></li>
  )}</ol>;
}

function renderBlock(block, options) {
  switch (block.type) {
    case 'artists':
      return <Artists />;
    case 'fan-list':
      return <ol className="fan-list">{block.items.map((item, i) =>
        <li key={i} style={{ '--i': i }}><b>{i+1}</b>{block.quotes ? '«' + item + '»' : item}</li>
      )}</ol>;
    case 'masthead':
      return <h1 className="masthead">Итоги <em>GO,</em> да?</h1>;
    case 'totem':
      return <Totem {...block} />;
    case 'places':
      return <Places {...options} />;
    case 'ranking':
      return <Ranking {...block} />;
    case 'stickers':
      return <ol className="stickers">{block.items.map((item,i) =>
        <li key={item.name}><img src={item.src} alt={'Стикер №' + (i+1)} /><b>#{i+1} · {item.count}×</b></li>
      )}</ol>;
    case 'photo':
      return <Photo {...block} />;
    case 'eyebrow':
      return <p className="eyebrow">{block.text}</p>;
    case 'title':
      return (
        <div className="title-block">
          <h1>{block.text.split('\n').map((line, lineIndex) => <span key={lineIndex}>{line}</span>)}</h1>
          {block.accent && <p className="title-accent">{block.accent}</p>}
        </div>
      );
    case 'caption':
      return <p className="story-caption">{block.text}</p>;
    case 'paragraph':
      return <p className="story-paragraph">{block.text}</p>;
    case 'cover-art':
      return (
        <div className={`cover-art ${block.emoji === '♥' ? 'cover-art-heart' : ''}`}>
          <span>{block.emoji}</span>
          <small>{block.label}</small>
        </div>
      );
    case 'stat-grid':
      return (
        <div className="stat-grid">
          {block.items.map((item) => (
            <article className={`stat-card tone-${item.tone || 'lime'}`} key={item.label}>
              <strong>{item.value}<small>{item.unit}</small></strong>
              <span>{item.label}</span>
            </article>
          ))}
        </div>
      );
    case 'word-cloud':
      return (
        <div className="word-cloud">
          {block.words.map((word, index) => (
            <span className={`word word-${word.size || 'md'}`} style={{ '--chip': word.color, '--i': index, '--tilt': `${word.tilt || 0}deg` }} key={index}>
              {word.text}{word.count != null && <small> ×{word.count}</small>}
            </span>
          ))}
        </div>
      );
    case 'photo-grid':
      return <PhotoGrid items={block.items} />;
    case 'video-message':
      return <VideoMessage {...block} />;
    case 'match-game':
      return <MatchGame pairs={block.pairs} />;
    default:
      return null;
  }
}

export default function StoryBlocks({ blocks, ...options }) {
  return (
    <div className="story-blocks">
      {blocks.map((block, index) => {
        const { position, width, align, color, effect = 'rise', delay = index * 85 } = block;
        return (
          <div key={index} className={`block ${color ? 'has-color' : ''} block-${block.type} effect-${effect} ${position ? 'overlay' : ''}`}
            style={{ width, alignSelf: align, color, '--delay': `${delay}ms`, ...position }}>
            {renderBlock(block, options)}
          </div>
        );
      })}
    </div>
  );
}
