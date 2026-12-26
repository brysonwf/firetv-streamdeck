// Renders the key images with puppeteer: assets/keys/<id>.jpg (72x72, rotated 180 degrees as the Stream Deck
// Original V2 expects). The app icon and banner in res/drawable are finished artwork: this script leaves them alone.
// Usage: node android/tools/make-keys.js <path-to-puppeteer>
'use strict';
const path = require('path');
const fs = require('fs');
const puppeteer = require(process.argv[2] || 'puppeteer');
const { keyImage, appImage } = require('../../com.altbryson.firetv.sdPlugin/bin/icons');
const { KEYS, APPS } = require('../../com.altbryson.firetv.sdPlugin/bin/catalog');

const ROOT = path.join(__dirname, '..');
const KEYDIR = path.join(ROOT, 'assets', 'keys');
fs.mkdirSync(KEYDIR, { recursive: true });
// read the layout ids straight from Layout.java so the two never drift
const layout = [...fs.readFileSync(path.join(ROOT, 'src/com/altbryson/deckremote/Layout.java'), 'utf8').matchAll(/(?:nav|media|vol|folder)\("(\w+)"/g)].map(m => m[1]);
layout.push('remote'); // the apps page's "back to the remote" key
// keys that exist only on the deck app (not in the PC plugin's catalog)
const EXTRA = { apps: { id: 'apps', name: 'Apps', glyph: 'apps' }, remote: { id: 'remote', name: 'Remote', glyph: 'remote' } };

(async () => {
  const b = await puppeteer.launch({ headless: 'new' });
  const p = await b.newPage();
  for (const id of layout) {
    const k = EXTRA[id] || KEYS.find(x => x.id === id), a = APPS.find(x => x.id === id);
    const url = k ? keyImage(k, '') : appImage(a, a.name, '');
    await p.setViewport({ width: 72, height: 72 });
    await p.setContent(`<body style="margin:0;background:#000"><img src="${url}" width="72" height="72" style="display:block;transform:rotate(180deg)"></body>`);
    await p.screenshot({ path: path.join(KEYDIR, id + '.jpg'), type: 'jpeg', quality: 92 });
  }
  // preview of the deck as laid out (un-rotated) for checking
  await p.setViewport({ width: 5 * 80 + 10, height: 3 * 80 + 10 });
  await p.setContent(`<body style="margin:0;padding:5px;background:#222;display:grid;grid-template-columns:repeat(5,72px);gap:8px">${layout.map(id => `<img src="file:///${path.join(KEYDIR, id + '.jpg').replace(/\\/g, '/')}" style="transform:rotate(180deg);border-radius:10px">`).join('')}</body>`);
  await new Promise(r => setTimeout(r, 300));
  await p.screenshot({ path: path.join(__dirname, 'deck-preview.png') });
  await b.close();
  console.log('keys:', layout.join(' '));
})();
