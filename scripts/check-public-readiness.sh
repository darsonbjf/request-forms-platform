#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

blocked_pattern='(pcce|policia|polícia|\.gov\.br|10\.[0-9]+\.[0-9]+\.[0-9]+|172\.(1[6-9]|2[0-9]|3[01])\.[0-9]+\.[0-9]+|192\.168\.[0-9]+\.[0-9]+|BEGIN (RSA|OPENSSH|PRIVATE) KEY|ansible_sudo_pass)'

if git grep -nEI "$blocked_pattern" -- . \
  ':!.git/**' \
  ':!package-lock.json' \
  ':!apps/*/package-lock.json' \
  ':!scripts/check-public-readiness.sh'; then
  printf "\n[ERRO] Conteudo possivelmente interno ou sensivel encontrado.\n" >&2
  printf "Use dados de exemplo e placeholders antes de publicar.\n" >&2
  exit 1
fi

printf "[OK] Repositorio pronto para publicacao: sem marcadores internos conhecidos.\n"
