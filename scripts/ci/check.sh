#!/usr/bin/env bash
# Puerta de calidad de maasy-plugins. CI la corre en cada PR, paso por paso, y en local se corre igual:
#   scripts/ci/check.sh                 todos los pasos
#   scripts/ci/check.sh lens shellcheck solo esos
# Pasos: manifiestos, paneles, lens, manual, shellcheck, vibe. Ninguno usa red ni secretos.
# Aparte, solo si se piden: vibe-origen (con BELIEVABLE_DIR) y plantilla (baja paquetes de npm).
# Necesita node, python3, git, shellcheck y Claude Code (`claude`, o la ruta en CLAUDE_BIN).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1
CLAUDE="${CLAUDE_BIN:-claude}"

# Plugins que viven en el repo pero todavía no se venden: no van en el marketplace y se siguen validando.
FUERA_DE_TIENDA="maasy-ads"

plugins() { node -e 'for (const p of require("./.claude-plugin/marketplace.json").plugins) console.log(p.source.replace(/^\.\//, ""))'; }

paso_manifiestos() {
  # Un JSON versionado que no parsea rompe el plugin al cargar.
  git ls-files -z '*.json' | xargs -0 node -e '
    let mal = 0
    for (const f of process.argv.slice(1)) {
      try { JSON.parse(require("fs").readFileSync(f, "utf8")) } catch (e) { mal++; console.log(`::error file=${f}::no es JSON válido: ${e.message}`) }
    }
    process.exit(mal ? 1 : 0)' || return 1
  # Cada carpeta con plugin.json está en el marketplace, con el mismo nombre, salvo las de FUERA_DE_TIENDA.
  FUERA_DE_TIENDA="$FUERA_DE_TIENDA" node -e '
    const fs = require("fs")
    const lista = require("./.claude-plugin/marketplace.json").plugins
    const fuera = process.env.FUERA_DE_TIENDA.split(" ")
    let mal = 0
    for (const d of fs.readdirSync(".").filter((d) => fs.existsSync(`${d}/.claude-plugin/plugin.json`))) {
      const nombre = JSON.parse(fs.readFileSync(`${d}/.claude-plugin/plugin.json`, "utf8")).name
      const e = lista.find((p) => p.source.replace(/^\.\//, "") === d)
      if (fuera.includes(d)) { if (e) { mal++; console.log(`::error file=.claude-plugin/marketplace.json::${d} está en FUERA_DE_TIENDA y también en el marketplace`) } }
      else if (!e) { mal++; console.log(`::error file=${d}/.claude-plugin/plugin.json::${d} no está en .claude-plugin/marketplace.json`) }
      else if (e.name !== nombre || nombre !== d) { mal++; console.log(`::error file=${d}/.claude-plugin/plugin.json::nombres distintos: carpeta ${d}, plugin.json ${nombre}, marketplace ${e.name}`) }
    }
    process.exit(mal ? 1 : 0)' || return 1
  "$CLAUDE" plugin validate . || return 1
  local p r=0
  for p in $(plugins) $FUERA_DE_TIENDA; do "$CLAUDE" plugin validate "$p" || r=1; done
  return "$r"
}

# Pruebas de los paneles (mods): las corre Claude Code en el mismo entorno que los hooks.
paso_paneles() {
  local p r=0
  for p in $(plugins) $FUERA_DE_TIENDA; do
    grep -qE '\.test\.tsx?$' < <(git ls-files "$p") || continue
    echo "== claude plugin test $p"
    "$CLAUDE" plugin test "$p" || r=1
  done
  return "$r"
}

paso_lens() {
  local t r=0
  for t in $(git ls-files 'maasy-lens/tests/test_*.py'); do python3 -B "$t" || r=1; done
  return "$r"
}

paso_manual() { bash scripts/manual/publish-self-test.sh; }

# Avisos que ya estaban en main el 2026-12-10, reportados en el PR de esta puerta y sin arreglar en él. Cuando se arregle
# uno, se borra de acá: la puerta bloquea cualquier aviso nuevo.
conocido() {
  case "$1" in
    maasy-lens/bin/lens) echo SC2155 ;;
    maasy-vibe/server/run.sh) echo SC2093 ;;                         # copia de believable/plugin/server/run.sh
    scripts/manual/launchd/maasy-manual-autoupdate.sh) echo SC1090 ;;
  esac
}

paso_shellcheck() {
  local f e r=0
  while IFS= read -r f; do
    case "$f" in
      *.sh) ;;
      *) grep -qE '^#!.*[/ ](ba|da)?sh( |$)' < <(head -n 1 "$f" 2>/dev/null) || continue ;;
    esac
    e="$(conocido "$f")"
    shellcheck -S warning ${e:+-e "$e"} "$f" || r=1
  done < <(git ls-files)
  return "$r"
}

paso_vibe() { node scripts/ci/vibe-bundle.mjs; }

# Los dos pasos que siguen no van en la corrida por defecto: vibe-origen necesita un clon de believable con sus
# dependencias y plantilla baja paquetes de npm. En CI los corre el job vibe-fuente.

# Las pruebas del origen de maasy-vibe en believable (BELIEVABLE_DIR: un checkout git con `npm ci` hecho): las de
# vitest del plugin (tests/plugin-*) y las de sus hooks con claude plugin test. Este último se corre desde acá y no
# desde believable, que tiene una carpeta llamada plugin/ y Claude Code no prueba con ella en el directorio actual.
paso_vibe_origen() {
  local b="${BELIEVABLE_DIR:-}" r=0
  [[ -n "$b" && -f "$b/plugin/.claude-plugin/plugin.json" ]] || { echo "::error::vibe-origen necesita BELIEVABLE_DIR, un clon de believable"; return 1; }
  echo "== vitest tests/plugin-* (believable@$(git -C "$b" rev-parse --short=8 HEAD))"
  (cd "$b" && npx vitest run tests/plugin-) || r=1
  echo "== claude plugin test believable/plugin"
  "$CLAUDE" plugin test "$b/plugin" || r=1
  return "$r"
}

# La plantilla que copia /maasy-vibe:new instala, pasa su typecheck y compila: se copia a un temporal con el nombre
# sustituido como lo hace el scaffold (copyTemplate en believable) y se corren sus scripts typecheck y build.
paso_plantilla() {
  local d r=0
  d="$(mktemp -d)" || return 1
  cp -R maasy-vibe/template/. "$d/" || { rm -rf "$d"; return 1; }
  node -e '
    const fs = require("fs"), path = require("path")
    for (const f of ["package.json", "index.html", "README.md", "src/site.ts"]) {
      const p = path.join(process.argv[1], f)
      if (fs.existsSync(p)) fs.writeFileSync(p, fs.readFileSync(p, "utf8").replaceAll("{{PROJECT_NAME}}", "smoke-vibe"))
    }' "$d" || r=1
  if [[ $r -eq 0 ]]; then
    (cd "$d" && npm install --no-audit --no-fund --loglevel=error && npm run typecheck && npm run build) || r=1
  fi
  if [[ $r -eq 0 ]]; then
    [[ -f "$d/dist/client/index.html" ]] || { echo "::error::la plantilla compiló sin dist/client/index.html"; r=1; }
    [[ ! -e "$d/dist/client/server" ]] || { echo "::error::el bundle de servidor quedó dentro de dist/client"; r=1; }
  fi
  rm -rf "$d"
  return "$r"
}

PASOS=(manifiestos paneles lens manual shellcheck vibe)
[[ $# -gt 0 ]] && PASOS=("$@")
fallaron=()
for p in "${PASOS[@]}"; do
  p="${p//-/_}"
  declare -F "paso_$p" >/dev/null || { echo "paso desconocido: $p (hay: manifiestos paneles lens manual shellcheck vibe vibe-origen plantilla)" >&2; exit 2; }
  echo "==> $p"
  "paso_$p" || fallaron+=("$p")
done
[[ ${#fallaron[@]} -eq 0 ]] && { echo "==> todo OK"; exit 0; }
echo "==> fallaron: ${fallaron[*]}" >&2
exit 1
