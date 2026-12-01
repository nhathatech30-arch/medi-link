-- Thư viện ảnh nhận thêm mục "Header & Footer" (logo).
ALTER TABLE media DROP CONSTRAINT media_page_check;
ALTER TABLE media
  ADD CONSTRAINT media_page_check CHECK (page IN ('home', 'about', 'center', 'partners', 'contact', 'layout'));
