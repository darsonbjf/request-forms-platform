#!/usr/bin/env bash

set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

blocked_files=()

is_sensitive_path() {
  local file="$1"

  case "$file" in
    .env | .env.*)
      [ "$file" = ".env.example" ] && return 1
      return 0
      ;;
    mysecrets.yml | *.pem | *.key | *.p12 | *.pfx)
      return 0
      ;;
    *.dump | *.backup.sql | apps/api/scripts/02_backup.sql)
      return 0
      ;;
    *secret* | *password* | *token*)
      case "$file" in
        mysecrets.yml.example | scripts/check-sensitive-files.sh)
          return 1
          ;;
      esac
      return 0
      ;;
    *)
      return 1
      ;;
  esac
}

while IFS= read -r -d '' file; do
  if is_sensitive_path "$file"; then
    blocked_files+=("$file")
  fi
done < <(git ls-files -z)

if [ "${#blocked_files[@]}" -gt 0 ]; then
  printf "[ERRO] Arquivos sensiveis versionados foram encontrados:\n" >&2
  printf " - %s\n" "${blocked_files[@]}" >&2
  exit 1
fi

if git ls-files -ci --exclude-standard | grep -q .; then
  printf "[ERRO] Existem arquivos versionados que deveriam estar ignorados:\n" >&2
  git ls-files -ci --exclude-standard | sed 's/^/ - /' >&2
  exit 1
fi

printf "[OK] Nenhum arquivo sensivel proibido esta versionado.\n"
