import React from 'react';

// Небольшие пиктограммы в одной сетке 48 × 48.
const icons = {
  bell: 'M15 39V24H33V39M18 24V14H30V24M16 14L24 5L32 14ZM24 5V2M22 20V18M26 20V18M21 38V32Q24 26 27 32V38M4 41Q10 38 16 41T28 41T40 41',
  arch: 'M6 41H42M10 40V15H38V40M7 14H41L24 5ZM17 40V29A7 7 0 0 1 31 29V40M14 20H34',
  train: 'M9 33V13Q9 5 24 5T39 13V33L34 37H14ZM10 23H38M24 11V23M11 11H37M16 29H18M30 29H32M16 38L10 44M32 38L38 44M14 42H34',
  mosque: 'M7 41V13L10 4L13 13V41M35 41V13L38 4L41 13V41M13 26Q24 5 35 26ZM20 41V34Q24 27 28 34V41M4 41H44M24 16V9',
  tower: 'M10 42H38M14 42V22H34V42M11 22H37L24 5ZM24 4V2M19 32A5 5 0 1 0 29 32A5 5 0 1 0 19 32M24 29V32H26',
  bridge: 'M3 31H10L20 9L24 11L14 34H3M45 31H38L28 9L25 11L34 34H45M5 40Q11 37 17 40T29 40T41 40',
  pine: 'M7 35L15 24H10L21 6L32 24H27L35 35ZM21 35V42M33 17L38 10L44 24H38L45 34H40M4 42H44',
  bay: 'M4 37Q10 33 16 37T28 37T40 37M8 43H40M24 4V30H8ZM29 12L40 30H29Z',
  river: 'M4 12H44M24 12C3 20 42 18 33 29S10 34 6 44M30 12C20 17 47 17 42 30L31 44M8 28V21M4 24L8 17L12 24',
  spring: 'M9 24H39L34 42H14ZM24 19Q24 6 12 8M25 19Q27 3 39 11M24 12V4M13 32Q19 29 24 32T36 32',
  mountains: 'M3 39L16 16L23 26L31 8L45 39ZM17 39L23 26M26 19L32 22L36 18',
  peak: 'M3 40L24 5L45 40ZM14 22L20 25L24 20L29 26L34 22M11 40L19 31',
  plane: 'M4 24L19 17L21 6Q24 1 27 6L29 17L44 24V29L28 26L27 36L33 41V44L24 42L15 44V41L21 36L20 26L4 29Z',
};

export default function Places({ groups, groupIndex, onGroup }) {
  const first = groups.slice(0, groupIndex).reduce((n, group) => n + group.places.length, 1);
  return <div className="places">
    <div className="place-tabs" role="group" aria-label="Позиции в топе">
      {groups.map((group, index) => {
        const start = groups.slice(0,index).reduce((n,g) => n + g.places.length, 1);
        return <button key={group.city} aria-pressed={index === groupIndex} onClick={() => onGroup(index)}>
          {start}–{start + group.places.length - 1}
        </button>;
      })}
    </div>
    <ol start={first} key={first} aria-live="polite">
      {groups[groupIndex].places.map(([name, icon], i) =>
        <li key={name} style={{ '--i': i }}>
          <b>{String(first + i).padStart(2,'0')}</b>
          <svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
            <path d={icons[icon]} />
          </svg>
          {name}
        </li>
      )}
    </ol>
  </div>;
}
