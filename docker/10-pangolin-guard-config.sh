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
