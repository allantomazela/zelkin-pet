#!/bin/bash
# Publica uma release já enviada e volta a anterior se a conferência falhar.

set -euo pipefail

BASE_PATH="/var/www/zelkinpet"
RELEASE_ID="${1:-}"
CHECK_SCRIPT="/opt/zelkinpet/deploy/check-sites.sh"
BASELINE_FILE="/tmp/zelkin-neighbors-before.txt"

if [[ ! "$RELEASE_ID" =~ ^[0-9a-f]{40}$ ]]; then
  echo "Identificador de release inválido."
  exit 1
fi

RELEASE_PATH="${BASE_PATH}/releases/${RELEASE_ID}"
PREVIOUS_TARGET=""

if [ -L "${BASE_PATH}/current" ]; then
  PREVIOUS_TARGET=$(readlink -f "${BASE_PATH}/current")
fi

test -d "$RELEASE_PATH"
test -f "${RELEASE_PATH}/index.html"
test -d "${RELEASE_PATH}/assets"

"$CHECK_SCRIPT" > "$BASELINE_FILE"

ln -sfn "$RELEASE_PATH" "${BASE_PATH}/current"
chown -R www-data:www-data "$RELEASE_PATH"

rollback() {
  if [ -n "$PREVIOUS_TARGET" ] && [ -d "$PREVIOUS_TARGET" ]; then
    ln -sfn "$PREVIOUS_TARGET" "${BASE_PATH}/current"
    echo "A publicação falhou. A release anterior foi restaurada."
  fi
}

if ! "$CHECK_SCRIPT" "$BASELINE_FILE"; then
  rollback
  exit 1
fi

CURRENT_TARGET=$(readlink -f "${BASE_PATH}/current")
cd "${BASE_PATH}/releases"
ls -1dt */ | tail -n +6 | while read -r OLD_RELEASE; do
  OLD_PATH=$(readlink -f "$OLD_RELEASE")
  if [ "$OLD_PATH" != "$CURRENT_TARGET" ] && [ "$OLD_PATH" != "$PREVIOUS_TARGET" ]; then
    rm -rf "$OLD_PATH"
  fi
done

test -L "${BASE_PATH}/current"
test -f "${BASE_PATH}/current/index.html"
echo "Release ${RELEASE_ID} publicada."
