// Run with @resvg/resvg-js available on NODE_PATH.
const { Resvg } = require('@resvg/resvg-js');
const fs = require('node:fs');
const dial = `
<defs>
  <linearGradient id="face" x2="0%" y2="100%">
    <stop stop-color="#737984"/><stop offset="1" stop-color="#383d47"/>
  </linearGradient>
  <linearGradient id="key" x2="0%" y2="100%">
    <stop stop-color="#99f4cf"/><stop offset="1" stop-color="#4bd9a5"/>
  </linearGradient>
</defs>
<circle r="200" fill="#090c11"/>
<circle r="193" cy="-3" fill="url(#face)" stroke="#858b96" stroke-width="3"/>
<circle r="93" fill="#171b22"/>
<circle r="78" cy="-2" fill="url(#key)"/>
${[0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" stroke="#fff" stroke-width="18" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M-29 -132 L0 -155 L29 -132"/>`).join('')}`;
function render(file, width, height, body, clear = false) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${clear ? '' : '<rect width="100%" height="100%" fill="#101318"/>'}${body}</svg>`;
  fs.writeFileSync(file, new Resvg(svg).render().asPng());
}
render(
  'assets/icon.png',
  1024,
  1024,
  `<g transform="translate(512 512) scale(2)">${dial}</g>`,
);
render(
  'assets/foreground.png',
  1080,
  1080,
  `<g transform="translate(540 540) scale(1.6)">${dial}</g>`,
  true,
);
render(
  'store/icon.png',
  512,
  512,
  `<g transform="translate(256 256)">${dial}</g>`,
);
render(
  'store/feature.png',
  1024,
  500,
  `
<circle cx="773" cy="250" r="310" fill="#161a20"/>
<circle cx="773" cy="250" r="227" fill="#20252d"/>
<g transform="translate(773 250) scale(.86)">${dial}</g>
<text x="89" y="276" fill="#f6f7fb" font-family="Arial" font-size="106" font-weight="bold" letter-spacing="-5">Ringpad</text>
<circle cx="520" cy="265" r="11" fill="#74ebbc"/>`,
);
