#!/usr/bin/env bash
# Puerta de calidad de maasy-plugins (auditoría 2026-12-09: H07 de este repo y H6 de la de canvas). CI la corre en
# cada PR, paso por paso, y en local se corre igual:
#   scripts/ci/check.sh                 todos los pasos
#   scripts/ci/check.sh lens shellcheck solo esos
# Pasos: manifiestos, paneles, lens, manual, shellcheck, vibe. Ninguno usa red ni secretos.
# Necesita node, python3, git, shellcheck y Claude Code (`claude`, o la ruta en CLAUDE_BIN).
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT" || exit 1
CLAUDE="${CLAUDE_BIN:-claude}"

plugins() { node -e 'for (const p of require("./.claude-plugin/marketplace.json").plugins) console.log(p.source.replace(/^\.\//, ""))'; }

paso_manifiestos() {
  # Un JSON versionado que no parsea rompe el plugin al cargar.
  git ls-files -z '*.json' | xargs -0 node -e '
    let mal = 0
    for (const f of process.argv.slice(1)) {
      try { JSON.parse(require("fs").readFileSync(f, "utf8")) } catch (e) { mal++; console.log(`::error file=${f}::no es JSON válido: ${e.message}`) }
    }
    process.exit(mal ? 1 : 0)' || return 1
  # Cada carpeta con plugin.json está en el marketplace, con el mismo nombre.
  node -e '
    const fs = require("fs")
    const lista = require("./.claude-plugin/marketplace.json").plugins
    let mal = 0
    for (const d of fs.readdirSync(".").filter((d) => fs.existsSync(`${d}/.claude-plugin/plugin.json`))) {
      const nombre = JSON.parse(fs.readFileSync(`${d}/.claude-plugin/plugin.json`, "utf8")).name
      const e = lista.find((p) => p.source.replace(/^\.\//, "") === d)
      if (!e) { mal++; console.log(`::error file=${d}/.claude-plugin/plugin.json::${d} no está en .claude-plugin/marketplace.json`) }
      else if (e.name !== nombre || nombre !== d) { mal++; console.log(`::error file=${d}/.claude-plugin/plugin.json::nombres distintos: carpeta ${d}, plugin.json ${nombre}, marketplace ${e.name}`) }
    }
    process.exit(mal ? 1 : 0)' || return 1
  "$CLAUDE" plugin validate . || return 1
  local p r=0
  for p in $(plugins); do "$CLAUDE" plugin validate "$p" || r=1; done
  return "$r"
}

# Pruebas de los paneles (mods): las corre Claude Code en el mismo entorno que los hooks.
paso_paneles() {
  local p r=0
  for p in $(plugins); do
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

PASOS=(manifiestos paneles lens manual shellcheck vibe)
[[ $# -gt 0 ]] && PASOS=("$@")
fallaron=()
for p in "${PASOS[@]}"; do
  declare -F "paso_$p" >/dev/null || { echo "paso desconocido: $p (hay: manifiestos paneles lens manual shellcheck vibe)" >&2; exit 2; }
  echo "==> $p"
  "paso_$p" || fallaron+=("$p")
done
[[ ${#fallaron[@]} -eq 0 ]] && { echo "==> todo OK"; exit 0; }
echo "==> fallaron: ${fallaron[*]}" >&2
exit 1
