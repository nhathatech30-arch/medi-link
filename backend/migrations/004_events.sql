-- Sự kiện và nơi hiển thị; thứ tự riêng cho từng trang.
CREATE TABLE events (
  id         integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  meta       text NOT NULL DEFAULT '',
  title      text NOT NULL,
  excerpt    text NOT NULL DEFAULT '',
  href       text NOT NULL DEFAULT '',
  image_id   integer REFERENCES media (id) ON DELETE RESTRICT,
  hidden     boolean NOT NULL DEFAULT false,
  version    integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE event_placements (
  event_id integer NOT NULL REFERENCES events (id) ON DELETE CASCADE,
  page     text NOT NULL CHECK (page IN ('home', 'about')),
  position integer NOT NULL,
  PRIMARY KEY (event_id, page)
);
