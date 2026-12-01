const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

// Reimu generates the HTML. Serve its browser dependencies from the same
// site so that navigation and article rendering also work without a CDN.
const packages = {
  lazysizes: { 'lazysizes.min.js': 'lazysizes.min.js' },
  clipboard: { 'dist/clipboard.min.js': 'clipboard.min.js' },
  photoswipe: {
    'dist/photoswipe.esm.min.js': 'photoswipe.esm.min.js',
    'dist/photoswipe-lightbox.esm.min.js': 'photoswipe-lightbox.esm.min.js',
    'dist/photoswipe.css': 'photoswipe.css'
  },
  'pace-js': { 'pace.min.js': 'pace.min.js' },
  '@reimujs/aos': { 'dist/aos.css': 'aos.css' },
  'mouse-firework': { 'dist/index.umd.js': 'firework.js' },
  'typed.js': { 'dist/typed.umd.js': 'typed.js' }
};

hexo.extend.generator.register('bundled-browser-assets', function () {
  const modules = path.join(this.base_dir, 'node_modules');
  const routes = [{ path: '.nojekyll', data: '' }];
  const publish = (route, file) => routes.push({ path: route, data: () => fs.createReadStream(file) });
  function addLicense(name, directory) {
    const file = fs.readdirSync(directory).find(entry => /^(licen[sc]e|ofl)(\.|$)/i.test(entry));
    if (file) publish('vendor/licenses/' + name.replace(/[^\w.-]/g, '-') + '.txt', path.join(directory, file));
  }
  for (const [name, files] of Object.entries(packages)) {
    const directory = path.join(modules, name);
    for (const [source, output] of Object.entries(files)) {
      publish('vendor/' + output, path.join(directory, source));
    }
    addLicense(name, directory);
  }
  const mulish = path.join(modules, '@fontsource-variable', 'mulish');
  const css = fs.readFileSync(path.join(mulish, 'index.css'), 'utf8').replaceAll(' Variable', '');
  for (const match of css.matchAll(/url\((\.\/files\/[^)]+\.woff2)\)/g)) {
    const file = match[1];
    publish('fonts/mulish/' + file.slice(2), path.join(mulish, file));
  }
  routes.push({ path: 'fonts/mulish/font.css', data: css });
  addLicense('mulish', mulish);
  publish('vendor/licenses/noto-serif-sc.txt', path.join(this.base_dir, 'licenses/Noto-Serif-SC-OFL.txt'));
  return routes;
});

let version;
hexo.extend.filter.register('before_generate', function () {
  const inputs = ['_config.yml', '_config.reimu.yml', 'package-lock.json'];
  for (const dir of ['scripts', 'source']) {
    const files = fs.readdirSync(path.join(this.base_dir, dir), { recursive: true, withFileTypes: true });
    for (const file of files.filter(entry => entry.isFile())) {
      const relative = path.relative(this.base_dir, path.join(file.parentPath || file.path, file.name));
      inputs.push(relative.split(path.sep).join('/'));
    }
  }
  const digest = createHash('sha256');
  for (const input of inputs.sort()) digest.update(input).update('\0').update(fs.readFileSync(path.join(this.base_dir, input)));
  version = digest.digest('hex').slice(0, 16);
});
hexo.extend.generator.register('site-version', () => ({ path: 'site-version.json', data: JSON.stringify({ version }) }));

const root = hexo.config.root;
hexo.extend.injector.register('head_end', [
  '<meta name="blog-root" content="' + root + '">',
  '<link rel="stylesheet" href="' + root + 'fonts/mulish/font.css">',
  '<link rel="stylesheet" href="https://hhhuanyan.me/css/yh-personality.css?v=20260613175517">',
  '<link rel="stylesheet" href="' + root + 'css/haer.css">',
  '<script src="' + root + 'js/navigation.js"></script>',
  '<script defer src="' + root + 'js/update.js"></script>',
  '<noscript><style>#loader{display:none!important}body{overflow:auto!important}[data-aos]{opacity:1!important;transform:none!important}</style></noscript>'
].join('\n'));

hexo.extend.filter.register('after_render:html', data => {
  // The theme passes local vendor paths through two URL helpers. On project
  // Pages the result otherwise repeats the repository's path.
  const vendorPrefix = root + 'vendor/';
  return data
    .replaceAll(root + 'avatar/avatar.webp', hexo.config.author_avatar_url || root + 'avatar/avatar.webp')
    .replace('</head>', '<meta name="site-version" content="' + version + '"></head>')
    .replaceAll(root + root.slice(1) + 'vendor/', vendorPrefix)
    .replaceAll('href="/"', 'href="' + root + '"')
    .replace(/<img data-src="([^"]+)" data-sizes="auto" alt="([^"]*)" class="lazyload">/g,
      '<img loading="lazy" src="$1" alt="$2" class="lazyloaded">')
    .replaceAll('//at.alicdn.com/t/c/font_4552607_a0oqhord1y.woff2', root + 'fonts/reimu.woff2');
});
hexo.extend.filter.register('after_render:css', data =>
  data.replaceAll('//at.alicdn.com/t/c/font_4552607_a0oqhord1y.woff2', '../fonts/reimu.woff2')
);
