#!/bin/bash
# Confere o Zelkin Pet e os outros sites a partir do próprio servidor.
# Sem argumento: grava a referência e exige o Zelkin no ar.
# Com arquivo: compara o estado atual com a referência.

set -euo pipefail

BASELINE_FILE="${1:-}"
FAILED=0

site_code() {
  local host="$1"
  local mode="$2"
  local code=""

  if [ "$mode" = "origin" ]; then
    code=$(curl -4 -k -sS -o /dev/null -w "%{http_code}" --max-time 20 --resolve "${host}:443:127.0.0.1" "https://${host}/" || true)
  else
    code=$(curl -4 -sS -o /dev/null -w "%{http_code}" --max-time 20 "https://${host}/" || true)
  fi

  if [ -z "$code" ]; then
    code="000"
  fi
  printf '%s' "$code"
}

is_unavailable() {
  local code="$1"
  [ "$code" = "000" ] || [ "${code#5}" != "$code" ]
}

was_healthy() {
  case "$1" in
    2*|3*) return 0 ;;
    *) return 1 ;;
  esac
}

HOSTS=(
  zelkinpet.com.br
  bandabmb.com.br
  www.templariosdapazoficial.com.br
  megadosmilionarios.com.br
  sistemascuesta.com.br
)

if [ -n "$BASELINE_FILE" ] && [ ! -f "$BASELINE_FILE" ]; then
  echo "Arquivo de referência não encontrado: $BASELINE_FILE" >&2
  exit 1
fi

for host in "${HOSTS[@]}"; do
  public_code=$(site_code "$host" public)
  origin_code=$(site_code "$host" origin)
  echo "$host public=$public_code origin=$origin_code" >&2

  if [ -z "$BASELINE_FILE" ]; then
    echo "$host $public_code $origin_code"
    continue
  fi

  previous_public=$(awk -v host="$host" '$1 == host { print $2 }' "$BASELINE_FILE")
  previous_origin=$(awk -v host="$host" '$1 == host { print $3 }' "$BASELINE_FILE")

  if is_unavailable "$public_code" || is_unavailable "$origin_code"; then
    echo "O site $host ficou indisponível." >&2
    FAILED=1
    continue
  fi

  if was_healthy "$previous_public" && ! was_healthy "$public_code"; then
    echo "O acesso público de $host saiu do ar." >&2
    FAILED=1
  fi

  if was_healthy "$previous_origin" && ! was_healthy "$origin_code"; then
    echo "A origem de $host saiu do ar." >&2
    FAILED=1
  fi
done

zelkin_public=$(site_code zelkinpet.com.br public)
zelkin_origin=$(site_code zelkinpet.com.br origin)
if [ "$zelkin_public" != "200" ] || [ "$zelkin_origin" != "200" ]; then
  echo "O Zelkin Pet não respondeu HTTP 200. público=$zelkin_public origem=$zelkin_origin" >&2
  FAILED=1
fi

if [ "$FAILED" -ne 0 ]; then
  exit 1
fi
