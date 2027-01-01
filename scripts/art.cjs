// Run with @resvg/resvg-js available on NODE_PATH.
const { Resvg } = require('@resvg/resvg-js');
const fs = require('node:fs');
const dial = `
<circle r="184" fill="#d9dce1"/>
<circle r="87" fill="#17191e"/>
<circle r="59" fill="#9298a2"/>
<g fill="#686f79">
  <circle cy="-135" r="17"/>
  <circle cy="135" r="17"/>
  <circle cx="-135" r="17"/>
  <circle cx="135" r="17"/>
</g>`;
function render(file, width, height, body, clear = false) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">${clear ? '' : '<rect width="100%" height="100%" fill="#17191e"/>'}${body}</svg>`;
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
  `<g transform="translate(540 540) scale(1.72)">${dial}</g>`,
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
<circle cx="520" cy="265" r="11" fill="#d9dce1"/>`,
);
