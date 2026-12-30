#!/usr/bin/env bash
# Test de fum pentru container: pornește stack-ul din docker-compose.yml pe host:7110 și
# verifică rutele principale plus headerele de cache/securitate.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
COMPOSE_PROJECT="agridrone-web-smoke"
BASE_URL="http://127.0.0.1:7110"
BODY_FILE="$(mktemp)"

cleanup() {
  rm -f "${BODY_FILE}"
  docker compose -p "${COMPOSE_PROJECT}" -f "${ROOT_DIR}/docker-compose.yml" down --remove-orphans >/dev/null 2>&1 || true
}
trap cleanup EXIT

cd "${ROOT_DIR}"
docker compose -p "${COMPOSE_PROJECT}" up -d --build

# Așteaptă până când serverul răspunde (max ~60 s).
ready=0
for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null "${BASE_URL}/"; then
    ready=1
    break
  fi
  sleep 2
done

if [ "${ready}" -ne 1 ]; then
  echo "Containerul nu a răspuns la ${BASE_URL}/ în 60s" >&2
  docker compose -p "${COMPOSE_PROJECT}" logs web >&2 || true
  exit 1
fi

check_route() {
  local path="$1"
  local status
  status="$(curl -sS -o "${BODY_FILE}" -w '%{http_code}' "${BASE_URL}${path}")"
  echo "GET ${path} -> ${status}"

  if [ "${status}" != "200" ]; then
    echo "Așteptat 200 pentru ${path}, primit ${status}" >&2
    exit 1
  fi

  if ! grep -q 'id="root"' "${BODY_FILE}"; then
    echo "Răspunsul pentru ${path} nu pare a fi index.html (lipsește #root)" >&2
    exit 1
  fi
}

header_value() {
  local path="$1"
  local name="$2"
  curl -sSI "${BASE_URL}${path}" | tr -d '\r' | awk -F': ' -v header="${name}" '
    tolower($1) == tolower(header) { print $2; exit }
  '
}

expect_header() {
  local path="$1"
  local name="$2"
  local expected="$3"
  local value
  value="$(header_value "${path}" "${name}")"

  if ! printf '%s' "${value}" | grep -qi "${expected}"; then
    echo "Header ${name} pentru ${path}: așteptat /${expected}/, primit '${value}'" >&2
    exit 1
  fi
  echo "Header ${name} pentru ${path}: ${value}"
}

check_route /
check_route /parcels/x

expect_header / Cache-Control 'no-store'
expect_header / X-Content-Type-Options 'nosniff'
expect_header / Referrer-Policy 'strict-origin-when-cross-origin'

ASSET_PATH="$(grep -o '/assets/[^"]*\.js' "${BODY_FILE}" | head -n 1 || true)"
if [ -n "${ASSET_PATH}" ]; then
  status="$(curl -sS -o /dev/null -w '%{http_code}' "${BASE_URL}${ASSET_PATH}")"
  echo "GET ${ASSET_PATH} -> ${status}"
  if [ "${status}" != "200" ]; then
    echo "Așteptat 200 pentru ${ASSET_PATH}, primit ${status}" >&2
    exit 1
  fi
  expect_header "${ASSET_PATH}" Cache-Control 'immutable'
else
  echo "Nu am găsit niciun asset JS în index.html; sar peste verificarea de cache." >&2
fi

# Worker-ul MapLibre (.mjs) trebuie servit cu Content-Type JavaScript, altfel browserul
# refuză să încarce modulul Worker (vezi W06).
MJS_PATH="$(docker compose -p "${COMPOSE_PROJECT}" exec -T web sh -c 'ls /usr/share/nginx/html/assets/*.mjs 2>/dev/null | head -n 1' | tr -d '\r' || true)"
if [ -n "${MJS_PATH}" ]; then
  MJS_FILE="/assets/$(basename "${MJS_PATH}")"
  MJS_TYPE="$(header_value "${MJS_FILE}" 'Content-Type')"
  echo "Content-Type ${MJS_FILE}: ${MJS_TYPE}"
  if ! printf '%s' "${MJS_TYPE}" | grep -qi 'javascript'; then
    echo "Worker-ul .mjs trebuie servit ca JavaScript, primit: '${MJS_TYPE}'" >&2
    exit 1
  fi
fi

echo "Docker smoke: OK"
