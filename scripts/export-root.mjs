/** Export or verify the static assets served from GitHub Pages main/(root). */
import { cpSync, copyFileSync, existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { relative, resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const dist = resolve(root, 'dist');
const folders = ['js', 'art', 'icons'];
const generatedFiles = ['manifest.webmanifest', 'sw.js'];
const noJekyll = resolve(root, '.nojekyll');

if (process.argv.includes('--check')) {
  const builtFiles = folders.flatMap(folder =>
    readdirSync(resolve(dist, folder), { recursive: true, withFileTypes: true })
      .filter(entry => entry.isFile())
      .map(entry => relative(dist, resolve(entry.parentPath, entry.name))));
  const differences = [];
  for (const file of [...generatedFiles, 'index.html', 'styles.css', ...builtFiles].sort()) {
    const published = resolve(root, file);
    if (!existsSync(published)) differences.push(`Missing ${file}`);
    else if (!readFileSync(published).equals(readFileSync(resolve(dist, file)))) {
      differences.push(`Out of date ${file}`);
    }
  }
  if (!existsSync(noJekyll)) differences.push('Missing .nojekyll');

  if (differences.length) {
    console.error(differences.join('\n'));
    console.error('Run npm run export:pages and commit the updated Pages files.');
    process.exitCode = 1;
  } else {
    console.log('The GitHub Pages files match the built game.');
  }
} else {
  for (const folder of folders) cpSync(resolve(dist, folder), resolve(root, folder), { recursive: true, force: true });
  for (const file of generatedFiles) copyFileSync(resolve(dist, file), resolve(root, file));
  if (!existsSync(noJekyll)) writeFileSync(noJekyll, '');
  console.log('Mirrored the built runtime to root for GitHub Pages main/(root) publishing.');
}
