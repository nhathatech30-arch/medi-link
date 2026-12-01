// C – đổi toạ độ thiết kế (px trên khung 1440) thành biến CSS cho view.
// Trục ngang dùng % để co giãn theo bề rộng; trục dọc dùng rem (theo tỉ lệ toàn trang) vì sóng chỉ giãn ngang.
// Trụ cột có `hidden: true` bị bỏ qua; khi còn 2 trụ cột đều có `layoutTwo` thì dùng bố cục 2 cho cân đối.
import { useMemo } from 'react';
import { useBlock } from '@core/content/ContentProvider.jsx';
import { DESIGN_WIDTH, pillars, pillarsSection } from '../models/pillars.model.js';

const pct = (px) => `${((px / DESIGN_WIDTH) * 100).toFixed(2)}%`;
const rem = (px) => `${px / 16}rem`;

const pillarsBlock = { ...pillarsSection, items: [] };

export function usePillars() {
  const section = useBlock('home', 'pillars', pillarsBlock);

  const { items, two } = useMemo(() => {
    // Chữ và ẩn/hiện từ trang quản trị; vị trí, biểu tượng, liên kết giữ trong model.
    const edits = new Map(section.items.map((item) => [item.id, item]));
    const visible = pillars.map((p) => ({ ...p, ...edits.get(p.id) })).filter((p) => !p.hidden);
    const useTwo = visible.length === 2 && visible.every((p) => p.layoutTwo);
    return {
      two: useTwo,
      items: visible.map((p) => {
        const layout = useTwo ? p.layoutTwo : p.layout;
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
      }),
    };
  }, [section]);

  return { section, items, two };
}
