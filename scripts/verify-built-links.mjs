import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, resolve, relative, dirname } from 'node:path';

const root = resolve(import.meta.dirname, '../dist');
function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory()
    ? htmlFiles(join(dir, e.name)) : e.name.endsWith('.html') ? [join(dir, e.name)] : []);
}
const files = htmlFiles(root);
const errors = [];
for (const file of files) {
  const html = readFileSync(file, 'utf8');
  for (const match of html.matchAll(/\bhref="([^"]*)"/g)) {
    const href = match[1].replaceAll('&amp;', '&');
    if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) continue;
    const [path, hash] = href.split('#');
    let target = path ? resolve(path.startsWith('/') ? root : dirname(file), '.' + (path.startsWith('/') ? path : '/' + path.split('?')[0])) : file;
    if (path && !path.startsWith('/')) target = resolve(dirname(file), path.split('?')[0]);
    if (path?.startsWith('/')) target = resolve(root, '.' + path.split('?')[0]);
    if (!target.startsWith(root + '/') && target !== root) { errors.push(`${file}: outside site ${href}`); continue; }
    if (!/\.[a-z0-9]+$/i.test(target)) target = join(target, 'index.html');
    if (!existsSync(target)) { errors.push(`${relative(root, file)}: missing ${href}`); continue; }
    // Explorer fragments address client-side steps, not document element ids.
    if (hash && target.endsWith('.html') && !href.startsWith('/explorador') && !relative(root, file).startsWith('explorador/')) {
      const targetHtml = readFileSync(target, 'utf8');
      const id = decodeURIComponent(hash);
      if (!targetHtml.includes(`id="${id}"`)) errors.push(`${relative(root, file)}: missing anchor ${href}`);
    }
  }
}
if (errors.length) throw new Error(errors.join('\n'));
console.log(`Verified local links and anchors across ${files.length} generated pages.`);
