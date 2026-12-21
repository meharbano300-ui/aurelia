// Downloads freely licensed photos from Wikipedia into public/images
import { writeFile, mkdir, access } from 'node:fs/promises';
import { coffees, places } from '../src/data.js';
const headers = { 'User-Agent': 'AureliaCoffeeDemo/1.0 (local project)' };
await mkdir('public/images', { recursive: true });
for (const { id, wiki } of [...coffees, ...places]) {
  const file = `public/images/${id}.jpg`;
  try { await access(file); continue; } catch {}
  // Try the article photo first, then a Wikimedia Commons search; wait and retry if the server is busy
  const get = async url => {
    for (let n = 1; n <= 4; n++) {
      const res = await fetch(url, { headers });
      if (res.ok) return res;
      await new Promise(r => setTimeout(r, n * 3000));
    }
    throw new Error('server refused the request');
  };
  const api = async (host, params) => (await get(`https://${host}/w/api.php?${new URLSearchParams({ action: 'query', format: 'json', ...params })}`)).json();
  try {
    const a = await api('en.wikipedia.org', { redirects: 1, prop: 'pageimages', piprop: 'thumbnail', pithumbsize: 960, pilicense: 'free', titles: wiki });
    let url = Object.values(a.query.pages)[0].thumbnail?.source;
    if (!url) {
      const c = await api('commons.wikimedia.org', { generator: 'search', gsrsearch: `filetype:bitmap ${wiki}`, gsrnamespace: 6, gsrlimit: 1, prop: 'imageinfo', iiprop: 'url', iiurlwidth: 960 });
      url = Object.values(c.query?.pages ?? {})[0]?.imageinfo[0].thumburl;
    }
    if (!url) throw new Error('no photo found');
    await writeFile(file, Buffer.from(await (await get(url)).arrayBuffer()));
    console.log('saved', file);
    await new Promise(r => setTimeout(r, 1000));
  } catch (e) { console.warn('missing', id, '-', e.message); }
}
