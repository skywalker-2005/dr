const files = import.meta.glob('../drawings/*', { eager: true, import: 'default', query: '?url' });

const drawings = Object.entries(files)
  .filter(([path]) => /\.(png|jpe?g|webp|avif|gif|svg)$/i.test(path))
  .map(([path, image]) => ({
    image,
    person: path.split('/').pop().replace(/\.[^.]+$/, '').trim(),
  }));

export const pairs = drawings.length ? drawings : [
  { symbol: '🌵', person: 'Маша' },
  { symbol: '🪐', person: 'Даня' },
  { symbol: '🐳', person: 'Лиза' },
];
