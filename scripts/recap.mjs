import fs from 'node:fs';
import { createHash } from 'node:crypto';

const dirs = fs.readdirSync('public').filter(name => name.startsWith('ChatExport_'));
if (!dirs.length) throw Error('Нет локальных экспортов Telegram');
const words = new Map(), stickers = new Map(), days = new Map();
const hours = Array(24).fill(0);
let total = 0, sent = 0;
const add = (map, key) => map.set(key, (map.get(key) || 0) + 1);
const rank = map => [...map].sort((a,b) => b[1] - a[1]);
const seen = new Set();
for (const dir of dirs) {
  const root = 'public/' + dir + '/';
  const chat = JSON.parse(fs.readFileSync(root + 'result.json'));
  for (const m of chat.messages) {
    if (m.type !== 'message' || m.from_id !== 'user1616590703') continue;
    const key = chat.id + '/' + m.id;
    const date = m.date.slice(0,10);
    if (seen.has(key) || date < '2025-12-18' || date > '2026-12-17') continue;
    seen.add(key);
    total++;
    add(days, date);
    hours[Number(m.date.slice(11,13))]++;
    if (m.media_type === 'sticker') {
      sent++;
      if (!/^(stickers|video_files)\/[^/\\]+$/.test(m.file) || !fs.existsSync(root + m.file)) continue;
      const hash = createHash('sha256').update(fs.readFileSync(root + m.file)).digest('hex');
      const file = m.file.endsWith('.webp') ? m.file : m.thumbnail;
      if (!stickers.has(hash)) stickers.set(hash, { file: root + file, count: 0 });
      stickers.get(hash).count++;
    }
    if (m.forwarded_from || m.forwarded_from_id) continue;
    const text = [m.text].flat().map(e => typeof e === 'string' ? e : ['link','mention','text_link','email','phone'].includes(e?.type) ? ' ' : e?.text || '').join('');
    const tokens = text.toLowerCase().match(/[а-яёa-z]+/gu) || [];
    for (const token of tokens) add(words, token);
  }
}
const top = [...stickers.values()].sort((a,b) => b.count - a.count).slice(0,5);

const pon = rank(words).filter(([word]) => /^по+н$/.test(word));
const recap = {
  total, sent, days: days.size, peak: rank(days)[0], hours,
  words: rank(words).filter(([word]) => word.length >= 3).slice(0,7),
  pon: pon.reduce((n,[,count]) => n + count,0),
  longestPon: Math.max(...pon.map(([word]) => word.length - 2)),
  variants: pon.slice(0,3),
  stickers: top.map(({file,count}, i) => {
    if (!/^public\/ChatExport_[^/]+\/(stickers|video_files)\/[^/\\]+\.(webp|jpg)$/.test(file)) throw Error('Нет превью стикера');
    const name = 'top-' + (i+1) + '.' + file.split('.').pop();
    fs.mkdirSync('public/media/top', { recursive:true });
    fs.copyFileSync(file,'public/media/top/' + name);
    return { name,count };
  }),
};
fs.writeFileSync('src/data/recap.json', JSON.stringify(recap,null,2) + '\n');
console.log(recap);
