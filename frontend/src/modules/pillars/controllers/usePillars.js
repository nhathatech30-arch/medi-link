// C – đổi toạ độ thiết kế (px trên khung 1440) thành biến CSS cho view.
// Trục ngang dùng % để co giãn theo bề rộng; trục dọc dùng rem (theo tỉ lệ toàn trang) vì sóng chỉ giãn ngang.
import { useMemo } from 'react';
import { DESIGN_WIDTH, pillars, pillarsSection } from '../models/pillars.model.js';

const pct = (px) => `${((px / DESIGN_WIDTH) * 100).toFixed(2)}%`;
const rem = (px) => `${px / 16}rem`;

export function usePillars() {
  const items = useMemo(
    () =>
      pillars.map((p) => ({
        ...p,
        style: {
          '--x': pct(p.layout.x),
          '--node-top': rem(p.layout.nodeTop),
          '--label-top': rem(p.layout.labelTop),
          '--desc-x': pct(p.layout.descX),
          '--desc-top': rem(p.layout.descTop),
        },
      })),
    [],
  );

  return { section: pillarsSection, items };
}
