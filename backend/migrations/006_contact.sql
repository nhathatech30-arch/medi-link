-- Yêu cầu từ khách. Luôn lưu trước, gửi email báo sau.
CREATE TABLE contact_requests (
  id             integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  source         text NOT NULL CHECK (source IN ('home', 'contact-page')),
  last_name      text NOT NULL,
  first_name     text NOT NULL,
  email          text NOT NULL,
  phone          text NOT NULL DEFAULT '',
  topic          text NOT NULL DEFAULT '',
  topic_label    text NOT NULL DEFAULT '',
  message        text NOT NULL,
  status         text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'done')),
  note           text NOT NULL DEFAULT '',
  handled_by     integer REFERENCES users (id) ON DELETE SET NULL,
  handled_at     timestamptz,
  email_status   text NOT NULL DEFAULT 'pending' CHECK (email_status IN ('pending', 'sending', 'sent', 'failed')),
  email_error    text NOT NULL DEFAULT '',
  email_sent_at  timestamptz,
  email_tried_at timestamptz,
  created_at     timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX contact_requests_created_idx ON contact_requests (created_at DESC);

CREATE TABLE settings (
  key        text PRIMARY KEY,
  value      jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
