// Test không bao giờ được chạm vào dữ liệu thật.
import { after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import pg from 'pg';
// Cố ý nạp một file của src/ cạnh helpers.js: cấu hình vẫn phải trỏ vào môi trường test.
import { DROP_TEST_SCHEMA, close, config } from './helpers.js';
import { detectVideo } from '../src/modules/media/services/video.service.js';

after(close);

describe('an toàn dữ liệu', () => {
  it('cấu hình trỏ vào database _test và thư mục ảnh tạm', () => {
    assert.equal(typeof detectVideo, 'function');
    assert.match(new URL(config.databaseUrl).pathname, /_test$/);
    assert.notEqual(config.uploadDir, path.join(config.backendRoot, 'uploads'));
  });

  it('lệnh xoá bảng từ chối database không phải _test', async () => {
    const url = new URL(config.databaseUrl);
    url.pathname = '/postgres';
    const client = new pg.Client({ connectionString: url.href });
    await client.connect();
    try {
      await assert.rejects(client.query(DROP_TEST_SCHEMA), /không phải database test/);
    } finally {
      await client.end();
    }
  });
});
