#!/bin/bash
# Único comando permitido para a chave de deploy do GitHub.

set -euo pipefail

COMMAND="${SSH_ORIGINAL_COMMAND:-}"
BASE_PATH="/var/www/zelkinpet"
PUBLISH_SCRIPT="/opt/zelkinpet/deploy/publish-release.sh"

if [ -z "$COMMAND" ]; then
  echo "Comando de deploy ausente."
  exit 1
fi

case "$COMMAND" in
  *";"*|*"|"*|*"&"*|*"\`"*|*'$('*|*".."*|*$'\n'*)
    echo "Comando recusado."
    exit 1
    ;;
esac

if [[ "$COMMAND" =~ ^prepare\ ([0-9a-f]{40})$ ]]; then
  RELEASE_ID="${BASH_REMATCH[1]}"
  mkdir -p "${BASE_PATH}/releases/${RELEASE_ID}"
  exit 0
fi

if [[ "$COMMAND" =~ ^publish\ ([0-9a-f]{40})$ ]]; then
  exec "$PUBLISH_SCRIPT" "${BASH_REMATCH[1]}"
fi

if [[ "$COMMAND" =~ ^rsync\ --server\  ]] && [[ "$COMMAND" == *"${BASE_PATH}/releases/"* ]]; then
  if [[ "$COMMAND" =~ ${BASE_PATH}/releases/[0-9a-f]{40}/?$ ]]; then
    exec bash -c "$COMMAND"
  fi
fi

echo "Comando recusado."
exit 1
