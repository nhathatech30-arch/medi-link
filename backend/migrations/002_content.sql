-- Nội dung các trang: mỗi khối một dòng, dữ liệu dạng JSON, version tăng sau mỗi lần lưu.
CREATE TABLE content_blocks (
  page       text NOT NULL,
  key        text NOT NULL,
  data       jsonb NOT NULL,
  version    integer NOT NULL DEFAULT 1,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by integer REFERENCES users (id) ON DELETE SET NULL,
  PRIMARY KEY (page, key)
);

-- Các bản cũ để khôi phục.
CREATE TABLE content_revisions (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  page     text NOT NULL,
  key      text NOT NULL,
  data     jsonb NOT NULL,
  version  integer NOT NULL,
  saved_at timestamptz NOT NULL,
  saved_by integer REFERENCES users (id) ON DELETE SET NULL,
  FOREIGN KEY (page, key) REFERENCES content_blocks (page, key) ON DELETE CASCADE
);
CREATE INDEX content_revisions_block_idx ON content_revisions (page, key, version DESC);
