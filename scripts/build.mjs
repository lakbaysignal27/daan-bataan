import { cp, mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, '_site');
await mkdir(out, { recursive: true });
for (const entry of ['index.html','assets','data']) await cp(path.join(root, entry), path.join(out, entry), {recursive:true,force:true});
const configPath = path.join(out, 'data', 'site-config.json');
let config = {};
try { config = JSON.parse(await readFile(configPath, 'utf8')); } catch {}
if (process.env.GITHUB_REPOSITORY) config.repositoryUrl = `https://github.com/${process.env.GITHUB_REPOSITORY}`;
await writeFile(configPath, `${JSON.stringify(config, null, 2)}\n`, 'utf8');
console.log(`Static site built at ${out}`);
