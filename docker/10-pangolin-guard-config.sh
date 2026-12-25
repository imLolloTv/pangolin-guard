#!/bin/sh
set -eu

PORT="${PORT:-80}"
CORS_ALLOW_ORIGIN="${CORS_ALLOW_ORIGIN:-*}"
ENABLE_DEMO="${ENABLE_DEMO:-true}"
FALLBACK_REDIRECT_URL="${FALLBACK_REDIRECT_URL:-}"

# Validate PORT (integer 1..65535)
case "$PORT" in
  ''|*[!0-9]*)
    echo "[pangolin-guard] ERROR: Invalid PORT=\"$PORT\". Must be an integer between 1 and 65535." >&2
    exit 1
    ;;
esac
if [ "$PORT" -lt 1 ] || [ "$PORT" -gt 65535 ]; then
  echo "[pangolin-guard] ERROR: Invalid PORT=\"$PORT\". Must be between 1 and 65535." >&2
  exit 1
fi

# Validate ENABLE_DEMO (true|false)
case "$ENABLE_DEMO" in
  true|false) ;;
  *)
    echo "[pangolin-guard] ERROR: Invalid ENABLE_DEMO=\"$ENABLE_DEMO\". Must be \"true\" or \"false\"." >&2
    exit 1
    ;;
esac

# Validate CORS_ALLOW_ORIGIN (no quotes, semicolons, or whitespace)
case "$CORS_ALLOW_ORIGIN" in
  ''|*[\;\"\'[:space:]]*)
    echo "[pangolin-guard] ERROR: Invalid CORS_ALLOW_ORIGIN=\"$CORS_ALLOW_ORIGIN\"." >&2
    exit 1
    ;;
esac

# Validate FALLBACK_REDIRECT_URL if provided
if [ -n "$FALLBACK_REDIRECT_URL" ]; then
  case "$FALLBACK_REDIRECT_URL" in
    http://*|https://*) ;;
    *)
      echo "[pangolin-guard] ERROR: Invalid FALLBACK_REDIRECT_URL=\"$FALLBACK_REDIRECT_URL\". Must start with http:// or https://." >&2
      exit 1
      ;;
  esac
  case "$FALLBACK_REDIRECT_URL" in
    *[\;\"\'[:space:]]*)
      echo "[pangolin-guard] ERROR: Invalid FALLBACK_REDIRECT_URL=\"$FALLBACK_REDIRECT_URL\". Contains forbidden characters." >&2
      exit 1
      ;;
  esac
fi

validate_optional_interval() {
  name="$1"
  val="$2"
  [ -z "$val" ] && return 0
  case "$val" in
    *[!0-9]*)
      echo "[pangolin-guard] ERROR: Invalid ${name}=\"${val}\". Must be an integer >= 500." >&2
      exit 1
      ;;
  esac
  if [ "$val" -lt 500 ]; then
    echo "[pangolin-guard] ERROR: Invalid ${name}=\"${val}\". Must be >= 500." >&2
    exit 1
  fi
}

validate_optional_bool() {
  name="$1"
  val="$2"
  [ -z "$val" ] && return 0
  case "$val" in
    true|false) ;;
    *)
      echo "[pangolin-guard] ERROR: Invalid ${name}=\"${val}\". Must be \"true\" or \"false\"." >&2
      exit 1
      ;;
  esac
}

validate_optional_interval "GUARD_POLL_INTERVAL" "${GUARD_POLL_INTERVAL:-}"
validate_optional_interval "GUARD_AUTH_POLL_INTERVAL" "${GUARD_AUTH_POLL_INTERVAL:-}"
validate_optional_bool "GUARD_BYPASS_LOCALHOST" "${GUARD_BYPASS_LOCALHOST:-}"
validate_optional_bool "GUARD_DEBUG" "${GUARD_DEBUG:-}"

json_escape() {
  printf '%s' "$1" | sed 's/\\/\\\\/g; s/"/\\"/g; s/</\\u003c/g' | tr '\r\n' '  '
}

append_json_str() {
  buf="$1"
  key="$2"
  val="$3"
  [ -z "$val" ] && printf '%s' "$buf" && return 0
  esc="$(json_escape "$val")"
  if [ -n "$buf" ]; then
    printf '%s,"%s":"%s"' "$buf" "$key" "$esc"
  else
    printf '"%s":"%s"' "$key" "$esc"
  fi
}

append_json_raw() {
  buf="$1"
  key="$2"
  val="$3"
  [ -z "$val" ] && printf '%s' "$buf" && return 0
  if [ -n "$buf" ]; then
    printf '%s,"%s":%s' "$buf" "$key" "$val"
  else
    printf '"%s":%s' "$key" "$val"
  fi
}

# Build client defaults JSON for pangolin-guard.js
GUARD_JSON=""
GUARD_JSON="$(append_json_str "$GUARD_JSON" "appName" "${GUARD_APP_NAME:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "subTitle" "${GUARD_SUB_TITLE:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "description" "${GUARD_DESCRIPTION:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "logoUrl" "${GUARD_LOGO_URL:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "loginLabel" "${GUARD_LOGIN_LABEL:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "reopenLabel" "${GUARD_REOPEN_LABEL:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "retryLabel" "${GUARD_RETRY_LABEL:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "checkingLabel" "${GUARD_CHECKING_LABEL:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "footerText" "${GUARD_FOOTER_TEXT:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "healthUrl" "${GUARD_HEALTH_URL:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "authUrl" "${GUARD_AUTH_URL:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "storageKey" "${GUARD_STORAGE_KEY:-}")"
GUARD_JSON="$(append_json_str "$GUARD_JSON" "broadcastChannel" "${GUARD_BROADCAST_CHANNEL:-}")"
GUARD_JSON="$(append_json_raw "$GUARD_JSON" "pollInterval" "${GUARD_POLL_INTERVAL:-}")"
GUARD_JSON="$(append_json_raw "$GUARD_JSON" "authPollInterval" "${GUARD_AUTH_POLL_INTERVAL:-}")"
GUARD_JSON="$(append_json_raw "$GUARD_JSON" "bypassLocalhost" "${GUARD_BYPASS_LOCALHOST:-}")"
GUARD_JSON="$(append_json_raw "$GUARD_JSON" "debug" "${GUARD_DEBUG:-}")"

HTML_DIR="/usr/share/nginx/html"
if [ -f "${HTML_DIR}/.pangolin-guard.base.js" ]; then
  if [ -n "$GUARD_JSON" ]; then
    printf 'window.__PANGOLIN_GUARD_DEFAULTS__={%s};\n' "$GUARD_JSON" > "${HTML_DIR}/pangolin-guard.js"
    cat "${HTML_DIR}/.pangolin-guard.base.js" >> "${HTML_DIR}/pangolin-guard.js"
  else
    cp "${HTML_DIR}/.pangolin-guard.base.js" "${HTML_DIR}/pangolin-guard.js"
  fi
fi

# Build callback defaults JSON for auth-callback.html
CB_JSON=""
CB_JSON="$(append_json_str "$CB_JSON" "title" "${GUARD_CALLBACK_TITLE:-}")"
CB_JSON="$(append_json_str "$CB_JSON" "heading" "${GUARD_CALLBACK_HEADING:-}")"
CB_JSON="$(append_json_str "$CB_JSON" "message" "${GUARD_CALLBACK_MESSAGE:-}")"
CB_JSON="$(append_json_str "$CB_JSON" "badge" "${GUARD_CALLBACK_BADGE:-}")"
CB_JSON="$(append_json_str "$CB_JSON" "storageKey" "${GUARD_STORAGE_KEY:-}")"
CB_JSON="$(append_json_str "$CB_JSON" "broadcastChannel" "${GUARD_BROADCAST_CHANNEL:-}")"

if [ -f "${HTML_DIR}/.auth-callback.base.html" ]; then
  if [ -n "$CB_JSON" ]; then
    CB_TAG="<script>window.__PANGOLIN_CALLBACK_DEFAULTS__={${CB_JSON}};</script>"
    export CB_TAG
    awk '{
      idx = index($0, "<!-- PANGOLIN_CALLBACK_DEFAULTS -->")
      if (idx > 0) {
        print substr($0, 1, idx - 1) ENVIRON["CB_TAG"] substr($0, idx + 35)
      } else {
        print $0
      }
    }' "${HTML_DIR}/.auth-callback.base.html" > "${HTML_DIR}/auth-callback.html"
  else
    cp "${HTML_DIR}/.auth-callback.base.html" "${HTML_DIR}/auth-callback.html"
  fi
fi

DEMO_BLOCK=""
if [ "$ENABLE_DEMO" = "true" ]; then
  DEMO_BLOCK='
    # Demo / UI preview endpoints
    location ~ ^/(ui|demo|demo\.html|preview)$ {
        add_header Access-Control-Allow-Origin "'"$CORS_ALLOW_ORIGIN"'" always;
        add_header Cache-Control "no-cache, no-store, must-revalidate" always;
        default_type text/html;
        try_files /demo.html @fallback;
    }'
fi

if [ -n "$FALLBACK_REDIRECT_URL" ]; then
  FALLBACK_ACTION="return 302 ${FALLBACK_REDIRECT_URL};"
else
  FALLBACK_ACTION='default_type application/json;
        return 404 '\''{"error":"not_found"}'\'';'
fi

cat > /etc/nginx/conf.d/default.conf <<EOF
server {
    listen ${PORT};
    server_name _;
    root /usr/share/nginx/html;

    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript image/svg+xml;

    # Global CORS headers
    add_header Access-Control-Allow-Origin "${CORS_ALLOW_ORIGIN}" always;
    add_header Access-Control-Allow-Methods "GET, OPTIONS" always;
    add_header Access-Control-Allow-Headers "*" always;

    # Healthcheck endpoint
    location = /health {
        access_log off;
        default_type application/json;
        return 200 '{"status":"healthy","service":"pangolin-guard"}';
    }

    # Guard client bundle
    location = /pangolin-guard.js {
        add_header Access-Control-Allow-Origin "${CORS_ALLOW_ORIGIN}" always;
        add_header Cache-Control "no-cache, no-store, must-revalidate" always;
        try_files \$uri @fallback;
    }

    # Auth callback page
    location = /auth-callback.html {
        add_header Access-Control-Allow-Origin "${CORS_ALLOW_ORIGIN}" always;
        add_header Cache-Control "no-cache, no-store, must-revalidate" always;
        try_files \$uri @fallback;
    }
${DEMO_BLOCK}

    location / {
        ${FALLBACK_ACTION}
    }

    location @fallback {
        ${FALLBACK_ACTION}
    }

    error_page 404 = @fallback;
}
EOF

echo "[pangolin-guard] Nginx configured (port=${PORT}, demo=${ENABLE_DEMO}, cors=${CORS_ALLOW_ORIGIN}, fallback=${FALLBACK_REDIRECT_URL:-404})"
