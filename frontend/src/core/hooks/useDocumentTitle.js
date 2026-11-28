// Đặt tiêu đề tab trình duyệt cho từng trang; rời trang thì trả lại tiêu đề trước đó.
import { useEffect } from 'react';

export function useDocumentTitle(title) {
  useEffect(() => {
    if (!title) return undefined;
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
