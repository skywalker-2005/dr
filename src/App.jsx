import React, { useCallback, useEffect, useRef, useState } from 'react';
import StoryBlocks from './components/StoryBlocks.jsx';
import { stories } from './data/stories.js';

export default function App() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const touchStart = useRef(null);
  const story = stories[activeIndex];
  const duration = story.duration || 0;
  const progress = duration ? Math.min((elapsed / duration) * 100, 100) : 0;

  const goTo = useCallback((index) => {
    setActiveIndex(Math.max(0, Math.min(stories.length - 1, index)));
    setElapsed(0);
    setIsPlaying(true);
  }, []);

  const next = useCallback(() => goTo(activeIndex + 1), [activeIndex, goTo]);
  const previous = useCallback(() => goTo(activeIndex - 1), [activeIndex, goTo]);

  useEffect(() => {
    if (!isPlaying || !duration) return undefined;
    const interval = window.setInterval(() => {
      setElapsed((time) => Math.min(time + 0.1, duration));
    }, 100);
    return () => window.clearInterval(interval);
  }, [duration, isPlaying]);

  useEffect(() => {
    if (duration && elapsed >= duration) goTo(activeIndex + 1);
  }, [activeIndex, duration, elapsed, goTo]);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.target instanceof HTMLElement && event.target.closest('button, a, input, textarea, video, [contenteditable="true"]')) return;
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
    if (event.target.closest('.match-game, button, a, video, input, textarea')) return;
    const midpoint = event.currentTarget.getBoundingClientRect().left + event.currentTarget.clientWidth / 2;
    event.clientX < midpoint ? previous() : next();
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Начать сначала" onClick={(event) => { event.preventDefault(); goTo(0); }}>
          <span className="brand-mark">♪</span> AFTERGLOW <span className="brand-dot">/</span> RECAP
        </a>
        <div className="topbar-right">
          <span className="edition-label">BIRTHDAY EDITION</span>
          <button type="button" className="sound-button" onClick={() => setIsPlaying((playing) => !playing)} aria-label={isPlaying ? 'Пауза' : 'Продолжить'}>
            <span>{isPlaying ? 'Ⅱ' : '▶'}</span>
          </button>
        </div>
      </header>

      <section
        className={`story-card theme-${story.theme}`}
        aria-label={`История ${activeIndex + 1} из ${stories.length}`}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onClick={handleStoryClick}
      >
        <div className="ambient ambient-one" />
        <div className="ambient ambient-two" />
        <div className="progress-row" aria-label="Прогресс историй">
          {stories.map((item, index) => (
            <button type="button" className="progress-segment" key={item.id} aria-label={`Перейти к истории ${index + 1}`} onClick={() => goTo(index)}>
              <span className="progress-track">
                <span
                  className={`progress-fill ${index < activeIndex ? 'is-complete' : ''}`}
                  style={{ width: index < activeIndex ? '100%' : index === activeIndex ? `${progress}%` : '0%' }}
                />
              </span>
            </button>
          ))}
        </div>

        <div className="story-index">{String(activeIndex + 1).padStart(2, '0')} <span>/</span> {String(stories.length).padStart(2, '0')}</div>

        <div className="story-content">
          <StoryBlocks blocks={story.blocks} storyKey={story.id} />
        </div>

        <div className="story-footer">
          <span>ПРОКРУТИ ВПЕЧАТЛЕНИЯ</span>
          <button type="button" className={`play-toggle ${isPlaying ? 'playing' : ''}`} onClick={() => setIsPlaying((playing) => !playing)} aria-label={isPlaying ? 'Поставить на паузу' : 'Продолжить просмотр'}>
            {isPlaying ? 'Ⅱ' : '▶'}
          </button>
          <span>{duration ? `${Math.max(0, Math.ceil(duration - elapsed))} СЕК` : 'ТВОЙ ТЕМП'}</span>
        </div>
      </section>

      <footer className="page-footer">
        <span>СОБРАНО ИЗ ВОСПОМИНАНИЙ</span>
        <span className="footer-heart">✳</span>
        <span>И НЕМНОГО МАГИИ</span>
      </footer>
      <span className="side-note side-note-left">A YEAR IN YOUR ORBIT</span>
      <span className="side-note side-note-right">EST. WITH LOVE · 2026</span>
    </main>
  );
}