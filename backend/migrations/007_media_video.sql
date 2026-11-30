-- Thư viện chứa thêm video tải lên (MP4 / WebM).
ALTER TABLE media
  ADD COLUMN type text NOT NULL DEFAULT 'image' CHECK (type IN ('image', 'video'));
