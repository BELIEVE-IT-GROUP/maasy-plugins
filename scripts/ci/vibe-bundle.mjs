#!/usr/bin/env node
// Trazabilidad de maasy-vibe: cada archivo del plugin sale de un commit de believable que se puede reconstruir.
//
// server/index.js no se escribe acá: lo genera believable con `node plugin/build.mjs`, que le estampa la versión
// `<base>+<commit de believable, 8 caracteres>` y, si el árbol tenía cambios sin commitear, `.m<huella>`
// (believable/plugin/version.mjs). Este chequeo:
//   · siempre, sin red: el bundle lleva una sola versión estampada, de un árbol limpio, y su commit es el mismo que
//     declara maasy-vibe/.claude-plugin/plugin.json. Si solo difiere la base, avisa sin fallar: el plugin sube su base
//     cuando cambian hooks o comandos sin recompilar el servidor (pasa hoy: 0.1.2 contra 0.1.0). Además,
//     .claude-plugin/build.json es de esa misma versión y cada archivo que lista tiene el sha256 que dice.
//   · con BELIEVABLE_DIR (un clon de believable con historia; su node_modules no se usa): el commit existe, su
//     plugin.json tiene la misma base y reconstruir el plugin en ese commit da los mismos bytes, sin contar la versión
//     estampada: el bundle y cada archivo que lista build.json. Las dependencias se instalan exactas del
//     package-lock.json de ese commit (npm ci --ignore-scripts) en una copia temporal: un node_modules ajeno o
//     desactualizado no puede hacer pasar ni fallar la comparación.
//
// Uso: node scripts/ci/vibe-bundle.mjs
//      BELIEVABLE_DIR=/ruta/a/believable node scripts/ci/vibe-bundle.mjs
//      node scripts/ci/vibe-bundle.mjs --commit      imprime solo el commit de believable (lo usa CI para el checkout)
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const PLUGIN = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'maasy-vibe')
const SELLO = /"(\d+\.\d+\.\d+)\+([0-9a-f]{8})(\.m[0-9a-f]{8})?"/g
let fallas = 0
const falla = (m) => (fallas++, console.log(`::error title=maasy-vibe bundle::${m}`))
const aviso = (m) => console.log(`::warning title=maasy-vibe bundle::${m}`)
const sha = (b) => createHash('sha256').update(b).digest('hex')
const actualDe = (ruta) => {
  try {
    return readFileSync(join(PLUGIN, ruta))
  } catch {
    return null
  }
}

const bundle = readFileSync(join(PLUGIN, 'server', 'index.js'))
const sellos = [...new Set([...bundle.toString('utf8').matchAll(SELLO)].map((m) => m[0]))]
if (sellos.length !== 1) {
  falla(`el bundle debería llevar una sola versión estampada <base>+<commit> y lleva ${sellos.length}: ${sellos.join(', ') || 'ninguna'}`)
  process.exit(1)
}
const [sello] = sellos
const [, base, commit, sucio] = new RegExp(SELLO.source).exec(sello)
if (process.argv.includes('--commit')) {
  console.log(commit)
  process.exit(0)
}

const version = JSON.parse(readFileSync(join(PLUGIN, '.claude-plugin', 'plugin.json'), 'utf8')).version
const v = /^(\d+\.\d+\.\d+)\+([0-9a-f]{8})$/.exec(version)
if (sucio) falla(`el bundle (${sello}) se compiló con cambios sin commitear en believable: no se puede rastrear a un commit`)
if (!v) falla(`plugin.json debería tener la versión <base>+<commit de believable> y tiene ${version}`)
else if (v[2] !== commit) falla(`plugin.json dice commit ${v[2]} y el bundle se compiló en ${commit}`)
else if (v[1] !== base)
  aviso(`plugin.json va en ${v[1]} y el bundle se compiló como ${base} en el mismo commit ${commit}: el plugin subió de versión sin recompilar el servidor`)
// El manifiesto que believable escribe al copiar el plugin (.claude-plugin/build.json): la versión y el sha256 de cada
// archivo. Un byte cambiado acá sin volver a copiar desde believable no coincide y falla.
const build = JSON.parse(readFileSync(join(PLUGIN, '.claude-plugin', 'build.json'), 'utf8'))
if (build.version !== version) falla(`build.json es de la versión ${build.version} y plugin.json dice ${version}`)
const archivos = build.archivos ?? {}
if (!archivos['server/index.js']) falla('build.json no lista server/index.js')
let distintos = 0
for (const [ruta, hash] of Object.entries(archivos)) {
  let actual
  try {
    actual = sha(readFileSync(join(PLUGIN, ruta)))
  } catch {
    actual = 'falta'
  }
  if (actual !== hash) {
    distintos++
    falla(`maasy-vibe/${ruta} no es el que lista build.json (${actual === 'falta' ? 'no está' : `sha256 ${actual}, esperado ${hash}`})`)
  }
}
if (!distintos) console.log(`build.json ${build.version}: ${Object.keys(archivos).length} archivos con el mismo sha256`)
// Sin la versión estampada: es lo que da igual al reconstruir sin git, y lo que hay que comparar entre builds.
const sinSello = (b) => sha(b.toString('utf8').replace(sello, `"${base}"`))
console.log(`bundle ${sello} · ${bundle.length} bytes · sha256 ${sha(bundle)} · sin sello ${sinSello(bundle)}`)

const dir = process.env.BELIEVABLE_DIR && resolve(process.env.BELIEVABLE_DIR)
if (!dir) {
  console.log('::notice title=maasy-vibe bundle::sin BELIEVABLE_DIR: no se reconstruyó contra la fuente en believable')
  process.exit(fallas ? 1 : 0)
}
const git = (...a) => execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })
const existe = (obj) => {
  try {
    git('cat-file', '-e', obj)
    return true
  } catch {
    return false
  }
}
if (!existe(`${commit}^{commit}`)) {
  falla(`believable (${dir}) no tiene el commit ${commit}`)
  process.exit(1)
}
const baseFuente = JSON.parse(git('show', `${commit}:plugin/.claude-plugin/plugin.json`)).version
if (baseFuente !== base) falla(`en believable@${commit} el plugin va en ${baseFuente} y el bundle dice ${base}`)
if (!existe(`${commit}:package-lock.json`)) {
  falla(`believable@${commit} no tiene package-lock.json: sin él no se pueden instalar las dependencias exactas`)
  process.exit(1)
}

// Reconstruye en una copia del commit con las dependencias de SU package-lock.json, instaladas ahí mismo con npm ci
// (falla si el lock no coincide con package.json). infra/ entra al bundle (src/main/deploy/r2.ts la importa).
const tmp = mkdtempSync(join(tmpdir(), 'vibe-bundle-'))
try {
  const src = join(tmp, 'src')
  mkdirSync(src)
  const rutas = ['plugin', 'src', 'infra', 'template', 'package.json', 'package-lock.json'].filter((r) => existe(`${commit}:${r}`))
  git('archive', '--output', join(tmp, 'src.tar'), commit, '--', ...rutas)
  execFileSync('tar', ['xf', join(tmp, 'src.tar'), '-C', src])
  // Sin postinstall, como en believable: el build del plugin no los necesita y así no corre código de dependencias.
  execFileSync('npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--loglevel=error'], { cwd: src, stdio: ['ignore', 'ignore', 'inherit'] })
  execFileSync(process.execPath, ['plugin/build.mjs', '--out', join(tmp, 'out')], { cwd: src, stdio: ['ignore', 'ignore', 'inherit'] })
  const salida = readdirSync(join(tmp, 'out'), { recursive: true }).find((p) => p.endsWith(`server${sep}index.js`))
  const nuevo = readFileSync(join(tmp, 'out', salida))
  if (sinSello(bundle) === sha(nuevo)) console.log(`reconstruido en believable@${commit}: mismos bytes (sin sello)`)
  else falla(`reconstruir en believable@${commit} da otro bundle (${nuevo.length} bytes, sha256 ${sha(nuevo)})`)
  // El build.json del plugin reconstruido contra el de acá: mismos archivos y, sin la versión estampada (sin git, el
  // build en la copia sale con la base sola), el mismo sha256. Los archivos de acá ya coinciden con su build.json.
  const rehecho = JSON.parse(readFileSync(join(tmp, 'out', dirname(dirname(salida)), '.claude-plugin', 'build.json'), 'utf8')).archivos
  const huella = (b) => (b.toString('utf8').includes(sello) ? sinSello(b) : sha(b))
  const rutasBuild = new Set([...Object.keys(archivos), ...Object.keys(rehecho)])
  const otros = []
  for (const r of rutasBuild) {
    if (!archivos[r]) otros.push(`${r} (el build lo genera y build.json no lo lista)`)
    else if (!rehecho[r]) otros.push(`${r} (build.json lo lista y el build no lo genera)`)
    else if (actualDe(r) !== null && huella(actualDe(r)) !== rehecho[r]) otros.push(r)
  }
  if (otros.length) falla(`reconstruir en believable@${commit} da otros ${otros.length} archivo(s) de build.json: ${otros.slice(0, 10).join(', ')}`)
  else console.log(`reconstruido en believable@${commit}: los ${rutasBuild.size} archivos de build.json coinciden (sin sello)`)
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
process.exit(fallas ? 1 : 0)
