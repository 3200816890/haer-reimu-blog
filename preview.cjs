// Serve the already generated Pages site with the same project URL as GitHub.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const directory = path.join(__dirname, 'docs');
const prefix = '/haer-reimu-blog/';
const types = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.xml': 'application/atom+xml; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp',
  '.png': 'image/png', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.jpg': 'image/jpeg'
};
function serve(request, response) {
  let name;
  try { name = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
  catch { response.writeHead(400).end(); return; }
  if (name === '/' || name === prefix.slice(0, -1)) {
    response.writeHead(302, { Location: prefix }).end();
    return;
  }
  const file = path.resolve(directory, '.' + name.slice(prefix.length - 1));
  if (!name.startsWith(prefix) || (file !== directory && !file.startsWith(directory + path.sep))) {
    response.writeHead(404).end();
    return;
  }
  let target = file;
  try {
    if (fs.statSync(file).isDirectory()) {
      if (!name.endsWith('/')) {
        response.writeHead(301, { Location: encodeURI(name + '/') }).end();
        return;
      }
      target = path.join(file, 'index.html');
    }
    const size = fs.statSync(target).size;
    response.writeHead(200, { 'Content-Type': types[path.extname(target)] || 'application/octet-stream', 'Content-Length': size });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(target).on('error', () => response.destroy()).pipe(response);
  } catch { response.writeHead(404).end(); }
}
const port = Number(process.env.PORT || 4173);
http.createServer(serve).listen(port, '127.0.0.1', function () {
  console.log('http://127.0.0.1:' + this.address().port + prefix);
});
