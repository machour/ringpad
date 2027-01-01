import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = 'dist/metadata/android';
const listings = {};
const source = fs.readFileSync('store/listings.txt', 'utf8').trim();
for (const line of source.split('\n')) {
  const [locales, short, tagline] = line.split('|');
  assert(short && short.length <= 80 && tagline, locales);
  for (const language of locales.split(' ')) {
    assert.match(language, /^[a-z]{2,3}(-[A-Z0-9]{2,3})?$/);
    assert(!listings[language], language);
    const item = {
      title: 'Ringpad',
      short_description: short,
      full_description:
        tagline + '\n\nGitHub\nhttps://github.com/machour/ringpad',
    };
    assert(item.title.length <= 30 && item.full_description.length <= 4000);
    listings[language] = item;
    const dir = path.join(root, language);
    fs.mkdirSync(dir, { recursive: true });
    for (const [key, value] of Object.entries(item)) {
      fs.writeFileSync(path.join(dir, key + '.txt'), value);
    }
  }
}
assert.equal(Object.keys(listings).length, 86);
fs.writeFileSync(
  'dist/listings.json',
  JSON.stringify(listings, null, 2) + '\n',
);
const images = path.join(root, 'en-US/images');
fs.mkdirSync(images, { recursive: true });
for (const [file, name] of [
  ['icon', 'icon'],
  ['feature', 'featureGraphic'],
]) {
  fs.copyFileSync('store/' + file + '.png', path.join(images, name + '.png'));
}
for (const locale of ['en-US', 'fr-FR', 'fr-CA']) {
  const lang = locale.split('-')[0];
  fs.cpSync(
    'store/screenshots/' + lang,
    path.join(root, locale, 'images/phoneScreenshots'),
    { recursive: true },
  );
}
console.log('Validated and exported 86 listings to ' + root);
