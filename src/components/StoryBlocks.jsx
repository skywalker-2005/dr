import React from 'react';
import MatchGame from './MatchGame.jsx';

function MediaPlaceholder({ label = 'Твоё фото', emoji = '✳', className = '' }) {
  return (
    <div className={`media-placeholder ${className}`} aria-label={label}>
      <span className="placeholder-spark" aria-hidden="true">{emoji}</span>
      <span>{label}</span>
    </div>
  );
}

function PhotoGrid({ items }) {
  return (
    <div className="photo-grid">
      {items.map((item, index) => (
        <figure className={`photo-tile photo-${item.shape || 'square'}`} key={`${item.src}-${index}`}>
          <img
            src={item.src}
            alt={item.alt || ''}
            onError={(event) => {
              event.currentTarget.hidden = true;
              event.currentTarget.nextElementSibling.hidden = false;
            }}
          />
          <MediaPlaceholder label="Твоё фото" className="photo-fallback" />
          <figcaption>{item.label}</figcaption>
        </figure>
      ))}
    </div>
  );
}

function VideoMessage({ src, poster, from }) {
  const [unavailable, setUnavailable] = React.useState(false);

  if (unavailable) {
    return (
      <div className="video-card">
        <MediaPlaceholder label="Видео-поздравление" emoji="▶" className="video-fallback" />
        <span className="video-from">{from}</span>
      </div>
    );
  }

  return (
    <div className="video-card">
      <video controls playsInline preload="metadata" poster={poster} onError={() => setUnavailable(true)}>
        <source src={src} type="video/mp4" />
        Ваш браузер не поддерживает видео.
      </video>
      <span className="video-from">{from}</span>
    </div>
  );
}

export default function StoryBlocks({ blocks, storyKey }) {
  return (
    <div className="story-blocks" key={storyKey}>
      {blocks.map((block, index) => {
        const key = `${storyKey}-${block.type}-${index}`;
        switch (block.type) {
          case 'eyebrow':
            return <p className="eyebrow" key={key}>{block.text}</p>;
          case 'title':
            return (
              <div className="title-block" key={key}>
                <h1>{block.text.split('\n').map((line, lineIndex) => <span key={lineIndex}>{line}</span>)}</h1>
                {block.accent && <p className="title-accent">{block.accent}</p>}
              </div>
            );
          case 'caption':
            return <p className="story-caption" key={key}>{block.text}</p>;
          case 'paragraph':
            return <p className="story-paragraph" key={key}>{block.text}</p>;
          case 'cover-art':
            return (
              <div className={`cover-art ${block.emoji === '♥' ? 'cover-art-heart' : ''}`} key={key}>
                <span>{block.emoji}</span>
                <small>{block.label}</small>
              </div>
            );
          case 'stat-grid':
            return (
              <div className="stat-grid" key={key}>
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
              <div className="word-cloud" key={key}>
                {block.words.map((word) => (
                  <span className={`word word-${word.size || 'md'}`} style={{ '--tilt': `${word.tilt || 0}deg` }} key={word.text}>
                    {word.text}
                  </span>
                ))}
              </div>
            );
          case 'photo-grid':
            return <PhotoGrid items={block.items} key={key} />;
          case 'video-message':
            return <VideoMessage {...block} key={key} />;
          case 'match-game':
            return <MatchGame pairs={block.pairs} key={key} />;
          default:
            return null;
        }
      })}
    </div>
  );
}