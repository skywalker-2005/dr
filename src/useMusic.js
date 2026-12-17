import { useEffect, useRef, useState } from 'react';

// Короткий инструментальный луп для примера. Восемь нот, мягкое затухание и бас.
function demoLoop(context, notes) {
  const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const samples = buffer.getChannelData(0);
  notes.forEach((note, beat) => {
    const frequency = 440 * 2 ** ((note - 69) / 12);
    for (let i = 0; i < context.sampleRate * 2; i++) {
      const t = i / context.sampleRate;
      const phase = 2 * Math.PI * frequency * t;
      const bell = Math.sin(phase) + .22 * Math.sin(phase * 2.003);
      const bass = beat % 2 ? 0 : .8 * Math.sin(phase / 4);
      const envelope = Math.min(1, t * 80) * Math.exp(-3.6 * t);
      samples[(beat * samples.length / 8 + i) % samples.length] += .25 * envelope * (bell + bass);
    }
  });
  return buffer;
}

async function loadTrack(context, music, signal) {
  if (music.notes) return demoLoop(context, music.notes);
  const response = await fetch(music.src, { signal });
  if (!response.ok) throw new Error('Трек недоступен');
  return context.decodeAudioData(await response.arrayBuffer());
}

export default function useMusic(story, playing) {
  const context = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const music = story.music;

  async function toggleSound() {
    if (enabled && !failed) {
      setEnabled(false);
      return;
    }
    try {
      context.current ??= new AudioContext();
      await context.current.resume();
      setFailed(false);
      if (enabled) setAttempt(value => value + 1);
      setEnabled(true);
    } catch {
      setFailed(true);
    }
  }

  useEffect(() => () => { context.current?.close(); }, []);
  useEffect(() => {
    setFailed(false);
    if (!enabled || !music) return;
    const ctx = context.current;
    const controller = new AbortController();
    const gain = ctx.createGain();
    const source = ctx.createBufferSource();
    const fade = Math.max(.01, music.fade ?? .8);
    const volume = Math.max(0, Math.min(1, music.volume ?? .65));
    let started;
    let running = false;

    loadTrack(ctx, music, controller.signal).then(buffer => {
      if (controller.signal.aborted) return;
      source.buffer = buffer;
      source.loop = music.loop ?? true;
      source.connect(gain).connect(ctx.destination);
      started = ctx.currentTime;
      gain.gain.setValueAtTime(0, started);
      gain.gain.linearRampToValueAtTime(volume, started + fade);
      source.start(started, Math.max(0, music.start ?? 0) % buffer.duration);
      running = true;
    }).catch(() => {
      if (!controller.signal.aborted) setFailed(true);
    });
    return () => {
      controller.abort();
      if (!running) return;
      if (ctx.state === 'suspended') {
        source.stop();
        source.disconnect();
        return;
      }
      const now = ctx.currentTime;
      const level = volume * Math.min(1, (now - started) / fade);
      gain.gain.cancelScheduledValues(0);
      gain.gain.setValueAtTime(level, now);
      gain.gain.linearRampToValueAtTime(0, now + fade);
      source.stop(now + fade);
    };
  }, [story, enabled, music, attempt]);

  useEffect(() => {
    if (!enabled) return;
    if (playing) context.current.resume().catch(() => setFailed(true));
    else context.current.suspend();
  }, [playing, enabled]);

  return { enabled, failed, toggleSound };
}
