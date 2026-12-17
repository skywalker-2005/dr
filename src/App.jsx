import React, { useCallback, useEffect, useRef, useState } from 'react';
import { PhotoViewer } from './components/Photos.jsx';
import StoryBlocks from './components/StoryBlocks.jsx';
import useMusic from './useMusic.js';
import { stories, palette } from './data/stories.js';

function Panels({ story, groupIndex, onView }) {
  const group = story.groups?.[groupIndex];
  const photos = story.gallery ?? (group
    ? story.groups.map(item => ({ src: item.image, label: item.city }))
    : [{ src: story.image, label: story.art.replaceAll('_', ' ') }]);
  if (story.extraImage) photos.push({ src: story.extraImage, label: story.extraArt });
  return (
    <div className="panels" style={{ '--focus': group?.focus || story.focus }}>
      <div className="panel-label">
        {story.id === 'cover' && <span className="spider-seal" aria-label="Эмблема паука" role="img"
          style={{backgroundImage: `url("${story.image}")`}} />}
        {story.label}
      </div>
      <div className={`frames ${story.extraImage ? 'pair' : ''}`}>
        {(group ? [groupIndex] : photos.map((_, i) => i)).map(index =>
          <button key={photos[index].src} className="frame" aria-label={`Увеличить фото — ${photos[index].label}`}
            onClick={() => onView({ items: photos, index })}>
            <img src={photos[index].src} alt={photos[index].label} />
          </button>
        )}
      </div>
      {(story.bubble || group) && <p className="panel-line">{group?.tag || group?.city || story.bubble}</p>}
    </div>
  );
}

export default function App() {
  const [opening, setOpening] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [viewer, setViewer] = useState(null);
  const [turn, setTurn] = useState(null);
  const spread = useRef(null);
  const photoLayout = useRef(null);
  const touchStart = useRef(null);
  const story = stories[activeIndex];
  const theme = story.theme || story.id;
  const [groupIndex, setGroupIndex] = useState(0);
  const colors = { ...palette, ...story.colors };
  const [direction, setDirection] = useState(1);
  const [visible, setVisible] = useState(!document.hidden);
  const [videoPlaying, setVideoPlaying] = useState(false);
  const playing = isPlaying && visible && !videoPlaying && !viewer;
  const [music, setMusic] = useState(stories[0].music);
  const playMusic = isPlaying && visible && !videoPlaying && theme !== 'greeting' && story.music !== null;
  const { enabled, blocked, failed, toggleSound } = useMusic(music, playMusic);

  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  useEffect(() => {
    if (!stories[activeIndex + 1]?.image || navigator.connection?.saveData) return;
    const nextImage = new Image();
    nextImage.fetchPriority = 'low';
    nextImage.src = stories[activeIndex + 1].image;
  }, [activeIndex]);

  const duration = story.duration || 0;
  const progress = duration ? Math.min((elapsed / duration) * 100, 100) : 0;

  const goTo = useCallback((index) => {
    setOpening(false);
    if (index < 0 || index >= stories.length || index === activeIndex) return;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      // Снимок сохраняет выбранные пары и позицию прокрутки на уходящей странице.
      const page = spread.current.cloneNode(true);
      page.querySelectorAll('video').forEach(video => video.remove());
      const scroll = spread.current.querySelector('.story-content').scrollTop;
      page.inert = true;
      setTurn({ page, scroll, id: activeIndex });
    }
    setDirection(index < activeIndex ? -1 : 1);
    setVideoPlaying(false);
    setGroupIndex(0);
    if (stories[index].music) setMusic(stories[index].music);
    setActiveIndex(index);
    setElapsed(0);
    setIsPlaying(true);
  }, [activeIndex]);

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const previous = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!playing || !duration) return undefined;
    const interval = window.setInterval(() => {
      setElapsed((time) => Math.min(time + 0.1, duration));
    }, 100);
    return () => window.clearInterval(interval);
  }, [duration, playing, activeIndex]);

  useEffect(() => {
    if (duration && elapsed >= duration && activeIndex < stories.length - 1) goTo(activeIndex + 1);
  }, [activeIndex, duration, elapsed, goTo]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.target.closest('dialog, input, textarea, video, [contenteditable="true"]')) return;
      if (event.key === ' ' && event.target.closest('button, a')) return;
      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        previous();
      } else if (event.key === 'Escape') {
        setIsPlaying((playing) => !playing);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, previous]);

  function handleTouchStart(event) {
    touchStart.current = null;
    if (event.target.closest('.pile, video, button:not(.frame), a, input, textarea')) return;
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }

  function handleTouchEnd(event) {
    if (!touchStart.current) return;
    const deltaX = event.changedTouches[0].clientX - touchStart.current.x;
    const deltaY = event.changedTouches[0].clientY - touchStart.current.y;
    if (Math.abs(deltaX) > 55 && Math.abs(deltaX) > Math.abs(deltaY)) {
      deltaX < 0 ? next() : previous();
    }
    touchStart.current = null;
  }

  function handleStoryClick(event) {
    if (event.target.closest('.match-game, .pile, .places, button, a, video, input, textarea')) return;
    const midpoint = event.currentTarget.getBoundingClientRect().left + event.currentTarget.clientWidth / 2;
    if (activeIndex === 0) next();
    else event.clientX < midpoint ? previous() : next();
  }

  return (
    <main className={`app-shell scene-${theme}`} style={{
      '--page': colors.page, '--paper': colors.text, '--lime': colors.accent,
      '--pink': colors.secondary, '--direction': direction,
    }}>
      <header className="topbar">
        <button className="brand" onClick={() => goTo(0)}>Итоги <b>GO,</b> да?</button>
        {theme !== 'greeting' && <div className="tools">
          <button className="sound-button" onClick={toggleSound} aria-pressed={enabled && !blocked && !failed}>
            <span className="equalizer" aria-hidden="true"><i/><i/><i/><i/></span>
            {failed ? 'Повторить' : blocked ? 'Включить звук' : enabled ? 'Звук вкл' : 'Звук выкл'}
          </button>
          <button className="play-toggle" onClick={() => setIsPlaying(!isPlaying)} aria-label={isPlaying ? 'Пауза' : 'Продолжить'}>
            {isPlaying ? 'Ⅱ' : '▶'}
          </button>
        </div>}
      </header>
      <section className={`book ${direction > 0 ? 'forward' : 'backward'}`}
        style={{ '--sheet': colors.background }}
        aria-label={`Страница ${activeIndex+1} из ${stories.length}`}
        onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd} onClick={handleStoryClick}>
        <div ref={spread} className={`spread theme-${theme}`} key={story.id}>
          {story.image && <Panels story={story} groupIndex={groupIndex} onView={setViewer} />}
          <div className="story-content"
            onPlay={() => setVideoPlaying(true)}
            onPause={event => setVideoPlaying([...event.currentTarget.querySelectorAll('video')].some(video => !video.paused))}>
            <StoryBlocks photoLayout={photoLayout} blocks={story.blocks} onView={setViewer} groups={story.groups} groupIndex={groupIndex} onGroup={setGroupIndex} />
            {theme === 'artists' && <button className="action" onClick={next}>Узнать →</button>}
            {activeIndex === 0 && <button className="action" onClick={next}>Открыть комикс →</button>}
            {activeIndex === stories.length-1 && <button className="action" onClick={() => goTo(0)}>С начала ↻</button>}
          </div>
        </div>
        {opening && <button type="button" className="opening" aria-label="Пропустить заставку"
          onClick={() => setOpening(false)} onAnimationEnd={event => {
            if (event.animationName === 'unfold') setOpening(false);
          }}>
          <span className="jacket">
            <img src={stories[0].image} alt="" />
            <span className="jacket-title">Итоги <b>GO,</b> да?</span>
            <span className="jacket-date">{stories[0].label}</span>
            <span className="spider-seal" style={{backgroundImage: `url("${stories[0].image}")`}} />
          </span>
        </button>}
        {turn && <div key={turn.id} className="leaf" aria-hidden="true" onAnimationEnd={() => setTurn(null)}>
          <div className="leaf-front" ref={node => {
            if (!node || node.firstChild) return;
            node.append(turn.page);
            turn.page.querySelector('.story-content').scrollTop = turn.scroll;
          }} />
        </div>}
      </section>
      <footer className="controls">
        <button disabled={!activeIndex} onClick={previous} aria-label="Назад">←</button>
        <div className="progress-row">
          {stories.map((item,index) => <button key={item.id} className="progress-segment"
            aria-label={`Страница ${index+1}`} aria-current={activeIndex === index ? 'page' : undefined}
            onClick={() => goTo(index)}>
            <span style={{width: index===activeIndex && duration ? progress+'%' : '100%'}} />
          </button>)}
        </div>
        <span>{String(activeIndex+1).padStart(2,'0')} / {stories.length}</span>
        <button disabled={activeIndex===stories.length-1} onClick={next} aria-label="Вперёд">→</button>
      </footer>
      {viewer && <PhotoViewer {...viewer} onClose={() => setViewer(null)} />}
    </main>
  );
}
