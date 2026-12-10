#!/usr/bin/env bash
# shellcheck disable=SC2034  # OUT, CODE y H1-H3 se leen dentro de check(), por eval
#
# Prueba de scripts/publish-manual.sh sin red, sin secretos y sin publicar nada.
#
# Copia el repo (lo que está en el disco, commiteado o no) a una carpeta temporal y lo commitea ahí, para que el
# publicador vea un repo limpio. `publish-r2` y `curl` son falsos (anotan si los llamaron y fallan la red), y BeNotes
# apunta a un puerto cerrado de esta máquina. Comprueba:
#   A. --publish sin BENOTES_MANUALES_TOKEN corta en el preflight con error, sin subir nada a R2
#   B. --publish --only r2 no pide el token de BeNotes
#   C. --publish --only benotes con BeNotes caído sale con error, dice que no quedó publicado y cómo reanudar
#   D. el ensayo sin token avisa lo que faltaría y no falla
#   E. la huella del manual cambia si cambia el generador y se repite si no cambia nada
#
# Uso: scripts/manual/publish-self-test.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
# Ruta real (pwd -P): build.mjs solo corre si su ruta coincide con la de import.meta.url, y /tmp es un enlace.
TMP="$(cd "$(mktemp -d "${TMPDIR:-/tmp}/publish-self-test.XXXXXX")" && pwd -P)"
trap 'rm -rf "$TMP"' EXIT
REPO="${TMP}/repo"; BIN="${TMP}/bin"; mkdir -p "$REPO" "$BIN"

(cd "$ROOT" && git ls-files -co --exclude-standard -z | xargs -0 tar cf - 2>/dev/null) | tar xf - -C "$REPO"
git -C "$REPO" init -q
git -C "$REPO" add -A
git -C "$REPO" -c user.name=self-test -c user.email=self-test@localhost -c commit.gpgsign=false commit -qm self-test

printf '#!/bin/sh\necho "$@" >> "%s/r2.log"\n' "$TMP" > "${BIN}/publish-r2"
printf '#!/bin/sh\necho "curl sin red en la prueba" >&2\nexit 7\n' > "${BIN}/curl"
chmod +x "${BIN}/publish-r2" "${BIN}/curl"

FAILS=0
check() { if eval "$2"; then echo "  ok    $1"; else echo "  FALLA $1"; FAILS=$((FAILS + 1)); fi; }
# Corre el publicador con un entorno controlado; deja la salida en $OUT y el código en $CODE.
run() {
  set +e
  OUT="$(env -u BENOTES_MANUALES_TOKEN PATH="${BIN}:${PATH}" PUBLISH_R2_BIN="${BIN}/publish-r2" CLOUDFLARE_PURGE_TOKEN=falso \
    BENOTES_URL="http://127.0.0.1:9" "$@" 2>&1)"
  CODE=$?
  set -e
}
PUB="${REPO}/scripts/publish-manual.sh"

echo "A. --publish sin token de BeNotes"
run "$PUB" --publish
check "sale con error" '[[ $CODE -ne 0 ]]'
check "nombra BENOTES_MANUALES_TOKEN" 'grep -q "FALTA: BeNotes: falta BENOTES_MANUALES_TOKEN" <<<"$OUT"'
check "dice que no publicó nada" 'grep -q "No se publicó nada en ningún destino" <<<"$OUT"'
check "no anuncia Listo" '! grep -q "==> Listo" <<<"$OUT"'
check "no llamó a publish-r2" '[[ ! -s "${TMP}/r2.log" ]]'

echo "B. --publish --only r2 sin token de BeNotes"
run "$PUB" --publish --only r2 --allow-stale
check "no pide el token de BeNotes" '! grep -q "BENOTES_MANUALES_TOKEN" <<<"$OUT"'
check "pasa el preflight" 'grep -q "Todo lo que piden los destinos solicitados está listo" <<<"$OUT"'
check "sin red no sube nada y sale con error" '[[ $CODE -ne 0 && ! -s "${TMP}/r2.log" ]]'

echo "C. --publish --only benotes con BeNotes caído"
run env BENOTES_MANUALES_TOKEN=falso "$PUB" --publish --only benotes --allow-stale
check "sale con error" '[[ $CODE -ne 0 ]]'
check "dice que BeNotes no quedó publicado" 'grep -q "BeNotes NO quedó publicado" <<<"$OUT"'
check "dice cómo reanudar" 'grep -q "Reanuda solo BeNotes con: scripts/publish-manual.sh --publish --only benotes --allow-stale" <<<"$OUT"'
check "no anuncia Listo" '! grep -q "==> Listo" <<<"$OUT"'

echo "D. ensayo sin token"
run "$PUB"
check "no falla" '[[ $CODE -eq 0 ]]'
check "avisa que con --publish se cortaría" 'grep -q "con --publish se cortaría acá" <<<"$OUT"'

echo "E. huella del manual"
fingerprint() { node "${REPO}/scripts/manual/build.mjs" >/dev/null && node -p 'require(process.argv[1]).content_sha256' "${REPO}/docs/manual/dist/manual.json"; }
H1="$(fingerprint)"; H2="$(fingerprint)"
echo '// cambio del generador' >> "${REPO}/scripts/manual/build.mjs"
H3="$(fingerprint)"
check "se repite sin cambios" '[[ "$H1" == "$H2" ]]'
check "cambia si cambia el generador" '[[ "$H1" != "$H3" ]]'

echo
[[ $FAILS -eq 0 ]] && echo "publish-self-test: OK" || { echo "publish-self-test: ${FAILS} falla(s)" >&2; exit 1; }
