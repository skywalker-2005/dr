import { PhotoPile } from './Photos.jsx';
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

function PhotoGrid({ items, onView }) {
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
          {item.src && <button className="zoom-art" aria-label="Увеличить фото" onClick={() => onView({ items, index })}>⛶</button>}
          <MediaPlaceholder label="Твоё фото" className="photo-fallback" hidden={Boolean(item.src)} />
          <figcaption>{item.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function VideoMessage({ src, poster, from }) {
  const player = React.useRef(null);
  const [fallback, setFallback] = React.useState(null);
  React.useLayoutEffect(() => {
    const video = player.current;
    if (!video) return;
    let active = true;
    async function play() {
      try {
        await video.play();
      } catch (error) {
        if (!active || error.name !== 'NotAllowedError') return;
        video.muted = true;
        try {
          await video.play();
          if (active) setFallback('muted');
        } catch {
          if (active) setFallback('blocked');
        }
      }
    }
    play();
    return () => {
      active = false;
      video.pause();
    };
  }, [src]);
  const [unavailable, setUnavailable] = React.useState(false);
  return (
    <figure className="clip">
      <figcaption><strong>{from}</strong></figcaption>
      {src && !unavailable ? (
        <div className="video-stage"><video ref={player} controls playsInline preload="auto"
          onVolumeChange={e => { if (!e.currentTarget.muted) setFallback(null); }}
          onPlaying={() => setFallback(value => value === 'blocked' ? null : value)} poster={poster || undefined}
          onLoadedMetadata={({ currentTarget: video }) => {
            video.style.setProperty('--ratio', video.videoWidth / video.videoHeight);
          }}
          src={src} aria-label={`Поздравление от ${from}`} onError={() => setUnavailable(true)} />
          {fallback && <button className="enable-video" onClick={() => {
            player.current.muted = false;
            player.current.play().catch(() => setFallback('blocked'));
          }}>{fallback === 'muted' ? 'Включить звук' : 'Смотреть видео'}</button>}
        </div>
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

function Photo({ onView, src, alt, label, ratio = '1', tilt = 0, fit = 'contain', focus, radius }) {
  const [missing, setMissing] = React.useState(false);
  return (
    <figure className="photo-tile single-photo" style={{ aspectRatio: ratio, transform: `rotate(${tilt}deg)`, borderRadius: radius }}>
      {src && !missing
        ? <img src={src} alt={alt || ''} style={{ objectFit: fit, objectPosition: focus }} onError={() => setMissing(true)} />
        : <MediaPlaceholder label={alt} />}
      {src && !missing && <button className="zoom-art" aria-label="Увеличить фото" onClick={() => onView({ items: [{src,label,alt}], index:0 })}>⛶</button>}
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
      return <ul className="fan-list">{block.items.filter(item => item.trim()).map((item, i) =>
        <li key={i} style={{ '--i': i }}>{block.quotes ? '«' + item + '»' : item}</li>
      )}</ul>;
    case 'back-cover':
      return <div className="back-cover">
        <span>Итоги GO, да? · № 22</span>
        <img src={block.src} alt="" />
        <h1>Новый выпуск <em>в следующем году</em></h1>
        <div className="barcode" aria-hidden="true">18 12 2004 · 2026</div>
      </div>;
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
      return <Photo {...block} onView={options.onView} />;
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
          {block.words.filter(word => word.text.trim()).map((word, index) => (
            <span className={`word word-${word.size || 'md'}`} style={{ '--i': index, '--chip': word.color, '--tilt': `${word.tilt || 0}deg` }} key={index}>
              {word.text}{word.count != null && <small> ×{word.count}</small>}
            </span>
          ))}
        </div>
      );
    case 'photo-pile':
      return <PhotoPile layoutRef={options.photoLayout} items={block.items} onView={options.onView} />;
    case 'photo-grid':
      return <PhotoGrid items={block.items} onView={options.onView} />;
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
