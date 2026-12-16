#!/usr/bin/env bash
# Hero Forge Codex launcher
set -euo pipefail

model=gpt-6.3-astra
case "${1-}" in
  -m|--model)
    if [[ -z "${2-}" || "$2" == -* ]]; then
      echo 'Usage: forge-grill [--model MODEL] [TOPIC]' >&2
      exit 2
    fi
    model="$2"
    shift 2
    ;;
  -h|--help)
    echo "Usage: forge-grill [--model MODEL] [TOPIC] (default $model)"
    exit 0
    ;;
esac

exec codex --model "$model" "\$forge-grill-with-docs${*:+ $*}"
