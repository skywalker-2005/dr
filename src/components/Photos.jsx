import React, { useEffect, useRef, useState } from 'react';

export function PhotoViewer({ items, index, onClose }) {
  const dialog = useRef(null);
  const [current, setCurrent] = useState(index);
  const photo = items[current];
  const step = delta => setCurrent(i => (i + delta + items.length) % items.length);

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  return (
    <dialog className="viewer" ref={dialog} aria-label="Просмотр фото" onClose={onClose}
      onKeyDown={event => {
        if (event.key === 'ArrowRight') step(1);
        if (event.key === 'ArrowLeft') step(-1);
      }}>
      <button className="close-view" aria-label="Закрыть фото" onClick={() => dialog.current.close()}>×</button>
      <img src={photo.src} alt={photo.alt || photo.label || 'Фото'} />
      <div className="viewer-nav">
        {items.length > 1 && <button aria-label="Предыдущее фото" onClick={() => step(-1)}>←</button>}
        <span aria-live="polite">{photo.label || photo.alt} {items.length > 1 && `· ${current + 1} / ${items.length}`}</span>
        {items.length > 1 && <button aria-label="Следующее фото" onClick={() => step(1)}>→</button>}
      </div>
    </dialog>
  );
}

function initialLayout(items) {
  return { deck: items.map((_, id) => id), placed: [] };
}

export function PhotoPile({ items, onView, layoutRef }) {
  const [layout, setLayout] = useState(() => layoutRef?.current || initialLayout(items));
  const [held, setHeld] = useState(null);
  const drag = useRef(null);
  const { deck, placed } = layout;
  const first = deck[0];

  function save(next) {
    if (layoutRef) layoutRef.current = next;
    setLayout(next);
  }

  function turn(direction) {
    if (drag.current || deck.length < 2) return;
    const next = [...deck];
    if (direction > 0) next.push(next.shift());
    else next.unshift(next.pop());
    save({ deck: next, placed });
  }

  function start(event, id) {
    if (!event.isPrimary || event.button !== 0 || drag.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointer: event.pointerId, id, x: event.clientX, y: event.clientY,
      area: event.currentTarget.parentElement.getBoundingClientRect(),
    };
    setHeld({ id });
  }

  function position(event, d) {
    // Сохраняем координаты относительно стола, чтобы пережить поворот телефона.
    const percent = value => Math.min(100, Math.max(0, value * 100));
    return {
      id: d.id,
      x: percent((event.clientX - d.area.left) / d.area.width),
      y: percent((event.clientY - d.area.top) / d.area.height),
    };
  }

  function move(event) {
    const d = drag.current;
    if (d?.pointer !== event.pointerId) return;
    if (!d.moved && Math.hypot(event.clientX - d.x, event.clientY - d.y) < 5) return;
    d.moved = true;
    setHeld(position(event, d));
  }

  function finish(event) {
    const d = drag.current;
    if (d?.pointer !== event.pointerId) return;
    drag.current = null;
    setHeld(null);
    if (event.type !== 'pointerup') return;
    if (!d.moved && Math.hypot(event.clientX - d.x, event.clientY - d.y) < 5) {
      onView({ items, index: d.id });
      return;
    }
    save({
      deck: deck.filter(id => id !== d.id),
      placed: [...placed.filter(card => card.id !== d.id), position(event, d)],
    });
  }

  if (!items.length) return null;
  return (
    <div className="pile">
      <div className="pile-stage">
        {items.map((item, id) => {
          const depth = deck.indexOf(id);
          // Показываем края следующих карт, не загружая сразу весь альбом.
          if (depth >= 5) return null;
          const layer = placed.findIndex(card => card.id === id);
          const active = held?.id === id;
          const point = active && held.x != null ? held : placed[layer];
          return (
            <button type="button" key={id}
              className={`snapshot ${layer >= 0 ? 'placed' : ''} ${active ? 'held' : ''}`}
              disabled={depth > 0} aria-hidden={depth > 0}
              aria-label={`Увеличить фото — ${item.label || id + 1}`}
              style={{
                left: (point?.x ?? 50) + '%',
                top: (point?.y ?? 50) + '%',
                '--angle': (layer >= 0 ? [-5, 3, -2, 6][id % 4] : [-2, 5, -7, 8, -4][depth]) + 'deg',
                '--scale': layer >= 0 ? .54 : .87 - depth * .025,
                zIndex: active ? items.length + 10 : layer >= 0 ? layer + 6 : 5 - depth,
              }}
              onPointerDown={event => start(event, id)} onPointerMove={move}
              onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}
              onClick={event => {
                if (event.detail === 0) onView({ items, index: id });
              }}>
              <img draggable="false" src={item.src} alt={item.alt || item.label || ''} />
            </button>
          );
        })}
      </div>
      <div className="pile-tools">
        <button disabled={deck.length < 2} aria-label="Предыдущий снимок" onClick={() => turn(-1)}>←</button>
        <div aria-live="polite">
          <strong>{items[held?.id ?? first]?.label || 'Все фото на столе'}</strong>
          <span>В колоде {deck.length} / {items.length}</span>
        </div>
        <button disabled={deck.length < 2} aria-label="Следующий снимок" onClick={() => turn(1)}>→</button>
      </div>
      <button className="gather" disabled={!placed.length} onClick={() => save(initialLayout(items))}>
        Собрать в колоду ↻
      </button>
    </div>
  );
}
