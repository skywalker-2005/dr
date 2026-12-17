import { useEffect, useRef, useState } from 'react';

// Меняем громкость уже играющего трека без перезапуска и полной декодировки MP3.
function fade(audio, target, seconds, onEnd) {
  const initial = audio.volume;
  const start = performance.now();
  let frame;
  function update(now) {
    const t = seconds > 0 ? Math.min(1, Math.max(0, (now - start) / (seconds * 1000))) : 1;
    audio.volume = initial + (target - initial) * t;
    if (t < 1) frame = requestAnimationFrame(update);
    else onEnd?.();
  }
  update(start);
  return () => cancelAnimationFrame(frame);
}

export default function useMusic(music, playing) {
  const [enabled, setEnabled] = useState(true);
  const [blocked, setBlocked] = useState(false);
  const [failed, setFailed] = useState(false);
  const current = useRef(null);
  const outgoing = useRef(null);
  const retry = useRef(null);
  const { src, start = 0, loop = true, volume = .7, fade: seconds = .8 } = music || {};

  useEffect(() => {
    if (!src) return;
    // Подхватываем звук, уже запущенный браузером до загрузки React.
    const cover = document.getElementById('cover-music');
    const preloaded = cover && cover.src === new URL(src, document.baseURI).href;
    if (cover) {
      cover.removeAttribute('autoplay');
      cover.removeAttribute('id');
      if (!preloaded) cover.pause();
    }
    const audio = preloaded ? cover : new Audio(src);
    audio.loop = loop;
    audio.volume = preloaded ? Math.max(0, Math.min(1, volume)) : .001;
    if (start > 0) audio.currentTime = start;
    current.current = audio;
    setFailed(false);
    setBlocked(false);
    return () => {
      current.current = null;
      outgoing.current?.();
      if (audio.paused) return;
      const stop = () => {
        audio.pause();
        outgoing.current = null;
      };
      const cancel = fade(audio, 0, seconds, stop);
      outgoing.current = () => { cancel(); stop(); };
    };
  }, [src, start, loop, seconds]);

  useEffect(() => () => outgoing.current?.(), []);

  useEffect(() => {
    const audio = current.current;
    if (!audio) return;
    if (!enabled || !playing) {
      outgoing.current?.();
      audio.pause();
      return;
    }

    let active = true;
    let cancelFade;
    const events = ['pointerdown', 'touchend', 'keydown', 'click'];
    function stopListening() {
      events.forEach(name => document.removeEventListener(name, unlock, true));
    }
    function unlock(event) {
      if (event.target.closest?.('.sound-button') || !audio.paused) return;
      play();
    }
    async function play() {
      try {
        await audio.play();
        if (!active) return;
        stopListening();
        setBlocked(false);
        setFailed(false);
        cancelFade?.();
        cancelFade = fade(audio, Math.max(0, Math.min(1, volume)), seconds);
      } catch (error) {
        if (!active || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          setBlocked(true);
          events.forEach(name => document.addEventListener(name, unlock, true));
        } else {
          setFailed(true);
        }
      }
    }
    retry.current = play;
    play();
    return () => {
      retry.current = null;
      active = false;
      cancelFade?.();
      stopListening();
    };
  }, [enabled, playing, src, start, loop, volume, seconds]);

  function toggleSound() {
    if (blocked || failed) {
      if (failed) current.current?.load();
      retry.current?.();
    } else {
      setEnabled(value => !value);
    }
  }

  return { enabled, failed, blocked, toggleSound };
}
