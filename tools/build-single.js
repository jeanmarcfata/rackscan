#!/usr/bin/env node
/* Builds one self-contained HTML file (scripts and fonts inlined) for a quick preview or offline demo.
   Usage: node tools/build-single.js out.html [public-url-for-qr-codes] */
'use strict';
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const [out = 'rackscan-single.html', publicUrl = ''] = process.argv.slice(2);

let html = read('index.html');
let config = read('config.js');
if (publicUrl) config = config.replace("PUBLIC_URL: ''", `PUBLIC_URL: ${JSON.stringify(publicUrl)}`);
const inline = (src, code) => {
  if (/<\/script/i.test(code)) throw new Error(src + ' contains </script');
  const tag = `<script src="${src}"></script>`;
  if (!html.includes(tag)) throw new Error('missing ' + tag);
  html = html.replace(tag, () => `<script>/* ${src} */\n${code}\n</script>`);
};
inline('config.js', config);
inline('sample-data.js', read('sample-data.js'));
inline('vendor/qrcode.js', read('vendor/qrcode.js'));
inline('app.js', read('app.js'));
html = html.replace(/url\(fonts\/([a-z0-9-]+\.woff2)\)/g, (m, f) => `url(data:font/woff2;base64,${fs.readFileSync(path.join(root, 'fonts', f)).toString('base64')})`);
fs.writeFileSync(out, html);
console.log('wrote', out, Math.round(html.length / 1024) + ' KB');
