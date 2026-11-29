/**
 * Revisa los paquetes tal como se van a publicar, sin publicarlos:
 *
 * 1. Comprueba que core, icons y components tienen la misma versión y, si se
 *    pasa `--tag vX.Y.Z`, que coincide con el tag.
 * 2. Los empaqueta con `pnpm pack` (aplica `publishConfig` y cambia
 *    `workspace:*` por la versión real).
 * 3. Corre publint y arethetypeswrong sobre cada .tgz.
 * 4. Instala los .tgz en tools/smoke-app (copiada a una carpeta temporal),
 *    la tipa y la compila con Vite y Tailwind, como la app de alguien más.
 *
 * Uso (con los paquetes ya compilados con `pnpm build`):
 *   node tools/release/check-packages.mjs [--tag v0.1.0] [--out .release]
 *
 * Deja los .tgz en `--out` (por defecto `.release/`): el workflow de
 * publicación publica exactamente esos archivos.
 */
import { execFileSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
/** En orden de dependencias. */
const packages = ['core', 'icons', 'components'];

const args = process.argv.slice(2);
const option = (name) => {
  const index = args.indexOf(name);
  return index === -1 ? undefined : args[index + 1];
};
const tag = option('--tag');
const outDir = path.resolve(root, option('--out') ?? '.release');

function run(command, commandArgs, cwd = root) {
  console.log(`\n$ ${command} ${commandArgs.join(' ')}`);
  execFileSync(command, commandArgs, { cwd, stdio: 'inherit' });
}

function fail(message) {
  console.error(`\n✖ ${message}`);
  process.exit(1);
}

// 1. Versiones
const manifests = packages.map((name) =>
  JSON.parse(readFileSync(path.join(root, 'packages', name, 'package.json'), 'utf8')),
);
const versions = new Set(manifests.map((manifest) => manifest.version));
if (versions.size !== 1) {
  fail(
    `Los paquetes tienen versiones distintas: ${[...versions].join(', ')}. Se publican siempre juntos.`,
  );
}
const [version] = versions;
if (tag && tag !== `v${version}`) {
  fail(`El tag ${tag} no coincide con la versión de los paquetes (v${version}).`);
}
for (const name of packages) {
  if (!existsSync(path.join(root, 'packages', name, 'dist', 'index.js'))) {
    fail(`Falta packages/${name}/dist: corre \`pnpm build\` antes.`);
  }
}
console.log(`Versión ${version}`);

// 2. Empaquetar (la carpeta de salida es solo de este script)
if (existsSync(outDir)) {
  for (const entry of readdirSync(outDir)) {
    if (entry.endsWith('.tgz')) rmSync(path.join(outDir, entry));
  }
}
mkdirSync(outDir, { recursive: true });
for (const name of packages) {
  run('pnpm', ['pack', '--pack-destination', outDir], path.join(root, 'packages', name));
}
const tarballs = Object.fromEntries(
  packages.map((name) => {
    const file = readdirSync(outDir).find((entry) =>
      entry.startsWith(`frantsiles-${name}-${version}`),
    );
    if (!file) fail(`No se generó el paquete de ${name}.`);
    return [`@frantsiles/${name}`, path.join(outDir, file)];
  }),
);

// 3. Validar el contenido y los tipos de cada paquete
for (const file of Object.values(tarballs)) {
  run('pnpm', ['exec', 'publint', 'run', file, '--strict']);
  run('pnpm', ['exec', 'attw', file, '--profile', 'esm-only']);
}

// 4. Instalar en una app aparte, tipar y compilar
const app = mkdtempSync(path.join(tmpdir(), 'frantsiles-smoke-'));
cpSync(path.join(root, 'tools', 'smoke-app'), app, { recursive: true });
const appManifestPath = path.join(app, 'package.json');
const appManifest = JSON.parse(readFileSync(appManifestPath, 'utf8'));
const fileSpecs = Object.fromEntries(
  Object.entries(tarballs).map(([name, file]) => [name, `file:${file}`]),
);
appManifest.dependencies = { ...appManifest.dependencies, ...fileSpecs };
// Que components use los core e icons locales, no los del registro
appManifest.overrides = Object.fromEntries(
  Object.keys(fileSpecs).map((name) => [name, `$${name}`]),
);
writeFileSync(appManifestPath, `${JSON.stringify(appManifest, null, 2)}\n`);

run('npm', ['install', '--no-audit', '--no-fund', '--loglevel=error'], app);
run('npm', ['run', 'typecheck'], app);
run('npm', ['run', 'build'], app);

const assets = path.join(app, 'dist', 'assets');
const css = readdirSync(assets)
  .filter((entry) => entry.endsWith('.css'))
  .map((entry) => readFileSync(path.join(assets, entry), 'utf8'))
  .join('\n');
// Tailwind tiene que haber generado las clases del kit (el @source del README)
for (const className of ['.bg-ui-surface', '.text-ui-fg', '.border-ui-border']) {
  if (!css.includes(className)) {
    fail(`El CSS de la app no tiene ${className}: Tailwind no encontró las clases del kit.`);
  }
}
console.log(`\nApp de prueba en ${app} (se borra sola con los temporales del sistema).`);
console.log(`\n✔ Paquetes ${version} listos en ${path.relative(root, outDir)}/`);
