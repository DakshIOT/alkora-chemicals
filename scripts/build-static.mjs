// Static Pages build for the exact approved Alkora build (HTML/CSS/JS).
// Copies index.html + assets/ (+ space.json, README) into out/ for
// actions/upload-pages-artifact. One-time cleanup: while .cleanup-pending
// exists and the asset transfer is complete, removes the old Next.js tree
// and commits the replacement (restore workflow has contents: write).
import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

if (existsSync('.github/asset-transfer/manifest.json')) {
  console.error('Asset transfer still in progress; refusing to deploy an incomplete site.');
  process.exit(1);
}

const KEEP = new Set([
  '.git', '.github', '.gitignore', 'index.html', 'space.json', 'README.md',
  'package.json', 'package-lock.json', 'scripts', 'assets', 'out', 'node_modules', 'preview-react', 'llms.txt', 'robots.txt', 'sitemap.xml',
]);

if (existsSync('.cleanup-pending')) {
  for (const entry of readdirSync('.')) {
    if (!KEEP.has(entry)) {
      rmSync(entry, { recursive: true, force: true });
      console.log('removed', entry);
    }
  }
  rmSync('.cleanup-pending', { force: true });
  writeFileSync('.gitignore', 'out/\nnode_modules/\n');
  execSync('git config user.name "github-actions[bot]"');
  execSync('git config user.email "41898282+github-actions[bot]@users.noreply.github.com"');
  execSync('git add -A');
  const staged = execSync('git diff --cached --name-only').toString().trim();
  if (staged) {
    execSync('git commit -m "Replace Next.js build with exact approved static Alkora build"');
    execSync('git push origin HEAD:main');
    console.log('cleanup committed and pushed');
  }
}

rmSync('out', { recursive: true, force: true });
mkdirSync('out', { recursive: true });
cpSync('index.html', 'out/index.html');
cpSync('assets', 'out/assets', { recursive: true });
for (const f of ['llms.txt', 'robots.txt', 'sitemap.xml']) if (existsSync(f)) cpSync(f, 'out/' + f);
if (existsSync('preview-react')) cpSync('preview-react', 'out/preview-react', { recursive: true });
if (existsSync('space.json')) cpSync('space.json', 'out/space.json');
writeFileSync('out/.nojekyll', '');
console.log('static site copied to out/');
