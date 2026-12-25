# Build stage
FROM oven/bun:1.3.14-alpine AS builder
WORKDIR /app
COPY package.json tsconfig.json ./
COPY src/ ./src/
COPY public/ ./public/
RUN bun run build

# Production static server stage
FROM nginx:alpine
RUN rm -rf /usr/share/nginx/html/*
COPY docker/10-pangolin-guard-config.sh /docker-entrypoint.d/10-pangolin-guard-config.sh
RUN sed -i 's/\r$//' /docker-entrypoint.d/10-pangolin-guard-config.sh \
  && chmod +x /docker-entrypoint.d/10-pangolin-guard-config.sh
COPY --from=builder /app/dist /usr/share/nginx/html
RUN cp /usr/share/nginx/html/pangolin-guard.js /usr/share/nginx/html/.pangolin-guard.base.js \
  && cp /usr/share/nginx/html/auth-callback.html /usr/share/nginx/html/.auth-callback.base.html
ENV PORT=80 \
    CORS_ALLOW_ORIGIN=* \
    ENABLE_DEMO=true \
    FALLBACK_REDIRECT_URL=
EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD sh -c 'wget --quiet --tries=1 --spider "http://127.0.0.1:${PORT:-80}/health"' || exit 1
CMD ["nginx", "-g", "daemon off;"]
