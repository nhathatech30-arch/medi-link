-- Thư viện ảnh. kind 'builtin': ảnh có sẵn trong frontend/public (url /images/…);
-- 'upload': ảnh tải lên, tệp nằm trong thư mục uploads (url /uploads/…).
CREATE TABLE media (
  id          integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  page        text NOT NULL CHECK (page IN ('home', 'about', 'center', 'partners', 'contact')),
  kind        text NOT NULL CHECK (kind IN ('builtin', 'upload')),
  url         text NOT NULL,
  alt         text NOT NULL DEFAULT '',
  width       integer,
  height      integer,
  size_bytes  integer,
  uploaded_by integer REFERENCES users (id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_page_idx ON media (page, id);
