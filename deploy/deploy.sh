#!/usr/bin/env bash
# Chạy trên EC2 (qua SSM, quyền root) sau khi CI giải nén bundle vào /opt/medilink/releases/<sha>.
#   deploy.sh <API_IMAGE> <WEB_IMAGE>
# Các bước: lấy bí mật từ SSM -> pull image -> migrate -> (seed lần đầu) -> chạy -> kiểm tra; lỗi thì quay lại bản cũ.
set -Eeuo pipefail

API_IMAGE=${1:?API_IMAGE}
WEB_IMAGE=${2:?WEB_IMAGE}
ROOT=/opt/medilink
RELEASE=$(cd "$(dirname "$0")" && pwd)
REGION=${AWS_REGION:-ap-southeast-1}
PARAM_PATH=/medilink/prod/
SITE_DOMAIN=${SITE_DOMAIN:-medilinkvn.com}

cd "$ROOT"
install -d -m 700 data data/postgres data/caddy data/caddy-config
install -d -m 755 -o 1000 -g 1000 data/uploads

# --- Bí mật (DB_PASSWORD, SMTP_PASS, ...) từ Parameter Store -> app.env (chỉ root đọc được) ---
umask 077
declare -A P=()
while IFS=$'\t' read -r name value; do
  [[ -n "$name" ]] && P["${name##*/}"]="$value"
done < <(aws ssm get-parameters-by-path --region "$REGION" --path "$PARAM_PATH" --with-decryption \
  --query 'Parameters[].[Name,Value]' --output text)
[[ -n "${P[DB_PASSWORD]:-}" ]] || { echo "Thiếu tham số ${PARAM_PATH}DB_PASSWORD"; exit 1; }

cat > app.env.next <<EOF
NODE_ENV=production
HOST=0.0.0.0
PORT=4000
POSTGRES_USER=medilink
POSTGRES_DB=medilink
POSTGRES_PASSWORD=${P[DB_PASSWORD]}
DATABASE_URL=postgres://medilink:${P[DB_PASSWORD]}@db:5432/medilink
APP_URL=https://${SITE_DOMAIN}
ALLOWED_ORIGINS=https://www.${SITE_DOMAIN}
TRUST_PROXY=1
UPLOAD_DIR=/data/uploads
MAX_VIDEO_MB=100
SMTP_HOST=${P[SMTP_HOST]:-mail.medilinkvn.com}
SMTP_PORT=${P[SMTP_PORT]:-587}
SMTP_SECURE=${P[SMTP_SECURE]:-false}
SMTP_USER=${P[SMTP_USER]:-no-reply@medilinkvn.com}
SMTP_PASS=${P[SMTP_PASS]:-}
MAIL_FROM=MEDI-LINK <no-reply@medilinkvn.com>
EOF
mv app.env.next app.env
umask 022

# --- Image ---
REGISTRY=${API_IMAGE%%/*}
aws ecr get-login-password --region "$REGION" | docker login --username AWS --password-stdin "$REGISTRY" >/dev/null

[[ -f images.env ]] && cp images.env images.previous.env
printf 'API_IMAGE=%s\nWEB_IMAGE=%s\nSITE_DOMAIN=%s\n' "$API_IMAGE" "$WEB_IMAGE" "$SITE_DOMAIN" > images.env.next

compose() { docker compose -f "$RELEASE/compose.yml" --env-file "$1" "${@:2}"; }

compose images.env.next pull --quiet api web

rollback() {
  echo "!! Triển khai lỗi, quay lại bản trước"
  if [[ -f images.previous.env && -L current ]]; then
    docker compose -f current/compose.yml --env-file images.previous.env up -d --remove-orphans || true
  fi
  exit 1
}
trap rollback ERR

# --- Cơ sở dữ liệu ---
compose images.env.next up -d --wait db
compose images.env.next run --rm --no-deps api node src/scripts/migrate.js
if [[ ! -f .seeded ]]; then
  compose images.env.next run --rm --no-deps api node src/scripts/seed.js
  touch .seeded
fi

# --- Chạy bản mới ---
compose images.env.next up -d --wait --wait-timeout 180 --remove-orphans
docker compose -f "$RELEASE/compose.yml" --env-file images.env.next exec -T api \
  node -e "fetch('http://127.0.0.1:4000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
trap - ERR

mv images.env.next images.env
ln -sfn "$RELEASE" current.next && mv -Tf current.next current

# --- Sao lưu hằng ngày (cài/cập nhật timer) ---
install -m 644 "$RELEASE/medilink-backup.service" /etc/systemd/system/medilink-backup.service
install -m 644 "$RELEASE/medilink-backup.timer" /etc/systemd/system/medilink-backup.timer
systemctl daemon-reload
systemctl enable --now medilink-backup.timer >/dev/null

# --- Dọn dẹp: giữ 5 release gần nhất, xoá image cũ hơn 7 ngày ---
ls -1dt releases/*/ 2>/dev/null | tail -n +6 | xargs -r rm -rf
docker image prune -af --filter 'until=168h' >/dev/null || true

echo "OK: $API_IMAGE / $WEB_IMAGE"
