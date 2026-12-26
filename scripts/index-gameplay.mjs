import { readdirSync, writeFileSync } from 'node:fs';

function clips(section) {
  const path = `/gameplay/${section}`;
  return readdirSync(`public${path}`, { withFileTypes: true })
    .filter(entry => entry.isFile() && /\.mp4$/i.test(entry.name))
    .map(entry => `${path}/${encodeURIComponent(entry.name)}`)
    .sort();
}

writeFileSync('src/data/gameplay.json', JSON.stringify({
  minecraft: clips('minecraft'),
  roblox: clips('roblox'),
}, null, 2) + '\n');
