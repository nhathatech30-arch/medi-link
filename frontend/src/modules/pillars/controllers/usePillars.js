// C – đổi toạ độ thiết kế (px trên khung 1440) thành biến CSS cho view.
// Trục ngang dùng % để co giãn theo bề rộng; trục dọc dùng rem (theo tỉ lệ toàn trang) vì sóng chỉ giãn ngang.
// Trụ cột có `hidden: true` bị bỏ qua; khi chỉ còn 2 trụ cột thì dùng `layoutTwo` cho cân đối.
import { useMemo } from 'react';
import { DESIGN_WIDTH, pillars, pillarsSection } from '../models/pillars.model.js';

const pct = (px) => `${((px / DESIGN_WIDTH) * 100).toFixed(2)}%`;
const rem = (px) => `${px / 16}rem`;

export function usePillars() {
  const items = useMemo(() => {
    const visible = pillars.filter((p) => !p.hidden);
    const pick = (p) => (visible.length === 2 && p.layoutTwo ? p.layoutTwo : p.layout);
    return visible.map((p) => {
      const layout = pick(p);
      return {
        ...p,
        style: {
          '--x': pct(layout.x),
          '--node-top': rem(layout.nodeTop),
          '--label-top': rem(layout.labelTop),
          '--desc-x': pct(layout.descX),
          '--desc-top': rem(layout.descTop),
        },
      };
    });
  }, []);

  return { section: pillarsSection, items, count: items.length };
}
