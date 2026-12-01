# Website tĩnh + reverse proxy (Caddy tự cấp HTTPS). Build từ thư mục gốc repo:
#   docker build -f deploy/web.Dockerfile .
FROM node:22-bookworm-slim AS build
WORKDIR /app/frontend
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM caddy:2.11.9-alpine
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /app/frontend/dist /srv
