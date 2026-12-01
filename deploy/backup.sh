#!/usr/bin/env bash
# Sao lưu hằng ngày lên S3: dump PostgreSQL (xoá tự động sau 30 ngày bằng lifecycle) + đồng bộ thư mục ảnh.
set -Eeuo pipefail
ROOT=/opt/medilink
REGION=${AWS_REGION:-ap-southeast-1}
BUCKET=$(cat "$ROOT/backup-bucket")
STAMP=$(date -u +%Y%m%dT%H%M%SZ)

cd "$ROOT"
docker compose -f current/compose.yml --env-file images.env exec -T db \
  pg_dump -U medilink -d medilink -Fc \
  | aws s3 cp - "s3://$BUCKET/backups/db/medilink-$STAMP.dump" --region "$REGION" --only-show-errors
aws s3 sync data/uploads "s3://$BUCKET/backups/uploads/" --region "$REGION" --only-show-errors
echo "Backup OK $STAMP"
