// C – dữ liệu cho các section của trang Đối tác. Đối tác, chú giải, nhóm lọc… lấy từ trang quản trị,
// không có thì dùng dữ liệu mặc định trong model.
import { useCallback, useMemo, useState } from 'react';
import { useBlock, usePageData } from '@core/content/ContentProvider.jsx';
import {
  partnersIntro,
  partnerMap,
  mapLegend,
  partners,
  partnerTypes,
  comingSoon,
  regions,
  categories,
  emptyCategoryText,
  potentialNote,
  logoPlaceholder,
} from '../models/partners.model.js';

const legendBlock = { items: mapLegend };
const categoriesBlock = { items: categories };
const textsBlock = { potentialNote, comingSoon, emptyCategoryText };
const mapBlock = {
  eyebrow: partnerMap.eyebrow,
  title: partnerMap.title,
  pins: partnerMap.pins.map(({ label, pin, tag }) => ({
    id: label,
    province: label,
    pinX: pin[0],
    pinY: pin[1],
    tagX: tag[0],
    tagY: tag[1],
  })),
};
const unknownLegend = { color: '#9fc3d6' };

export function usePartnersIntro() {
  return useBlock('partners', 'intro', partnersIntro);
}

// Gắn sẵn thông tin hiển thị suy ra từ dữ liệu (nhãn miền, tag, màu chú giải, tên trên bản đồ).
function usePartnerItems() {
  const source = usePageData('partners')?.partners ?? partners;
  const legend = useBlock('partners', 'legend', legendBlock).items;
  const texts = useBlock('partners', 'texts', textsBlock);

  return useMemo(() => {
    const legendById = new Map(legend.map((item) => [item.id, item]));
    return source.map((p) => {
      const typeInfo = partnerTypes[p.type] ?? partnerTypes.spoke;
      return {
        ...p,
        regionLabel: regions[p.region],
        typeInfo,
        isPotential: p.type === 'potential',
        legend: legendById.get(p.legendId) ?? unknownLegend,
        mapName: p.name + (typeInfo.mapSuffix ?? ''), // "Bệnh viện Đa khoa Đồng Nai (tiềm năng)"
        linkText: p.comingSoon ? texts.comingSoon.linkText : null,
      };
    });
  }, [source, legend, texts]);
}

export function usePartnerMap() {
  const items = usePartnerItems();
  const legend = useBlock('partners', 'legend', legendBlock).items;
  const settings = useBlock('partners', 'map', mapBlock);
  const { comingSoon: soon } = useBlock('partners', 'texts', textsBlock);

  // Tỉnh có đối tác → màu và nội dung tooltip. Tỉnh chỉ có điểm chưa công bố hiện `mapNote`.
  const provinces = useMemo(() => {
    const map = new Map();
    for (const p of items) {
      if (!map.has(p.province)) map.set(p.province, { name: p.province, partners: [] });
      map.get(p.province).partners.push(p);
    }
    for (const prov of map.values()) {
      prov.note = prov.partners.every((p) => p.comingSoon) ? soon.mapNote : null;
      prov.lines = prov.note ? [prov.note] : prov.partners.map((p) => p.mapName);
      prov.color = prov.partners[0].legend.color;
    }
    return map;
  }, [items, soon]);

  // Mỗi tỉnh có đối tác một ghim. Tỉnh đã chỉnh vị trí xếp trước, theo thứ tự trong cấu hình;
  // tỉnh mới có pin = null để view tự đặt vào giữa tỉnh.
  const pins = useMemo(() => {
    const placed = settings.pins
      .filter((p) => provinces.has(p.province))
      .map((p) => ({ label: p.province, pin: [p.pinX, p.pinY], tag: [p.tagX, p.tagY] }));
    const done = new Set(placed.map((p) => p.label));
    const rest = [...provinces.keys()].filter((name) => !done.has(name)).map((label) => ({ label, pin: null }));
    return [...placed, ...rest].map((p) => ({ ...p, color: provinces.get(p.label).color }));
  }, [settings, provinces]);

  const map = useMemo(
    () => ({ ...partnerMap, eyebrow: settings.eyebrow, title: settings.title }),
    [settings],
  );

  return { map, legend, provinces, pins };
}

// Tỉnh đang được chọn (bấm / chạm trên bản đồ), dùng chung cho bản đồ và danh sách bên phải.
// `via`: 'touch' | 'mouse' | 'keyboard' — chạm thì hiện tooltip, chuột / bàn phím thì cuộn danh sách.
export function useProvinceSelection() {
  const [selection, setSelection] = useState(null);
  // `at` đổi mỗi lần bấm để bấm lại cùng tỉnh vẫn cuộn danh sách tới.
  const select = useCallback((name, via) => setSelection({ name, via, at: Date.now() }), []);
  const clear = useCallback(() => setSelection(null), []);
  return { selection, select, clear };
}

export function usePartnerList() {
  return { partners: usePartnerItems(), placeholder: logoPlaceholder };
}

// Tab lọc + danh sách thẻ theo tab đang chọn. Tab có `hidden` không hiển thị.
// Thẻ chia 2 nhóm: chính thức (`official`) rồi tiềm năng (`potential`), giữa hai nhóm là ghi chú `note`.
export function usePartnerFilter() {
  const items = usePartnerItems();
  const allTabs = useBlock('partners', 'categories', categoriesBlock).items;
  const texts = useBlock('partners', 'texts', textsBlock);
  const tabs = allTabs.filter((c) => !c.hidden);
  const [chosen, setActive] = useState('all');
  const active = tabs.some((t) => t.id === chosen) ? chosen : tabs[0]?.id;

  const { official, potential } = useMemo(() => {
    const list = active === 'all' ? items : items.filter((p) => p.category === active);
    return { official: list.filter((p) => !p.isPotential), potential: list.filter((p) => p.isPotential) };
  }, [active, items]);

  return {
    tabs,
    active,
    setActive,
    official,
    potential,
    isEmpty: official.length + potential.length === 0,
    note: texts.potentialNote,
    emptyText: texts.emptyCategoryText,
    placeholder: logoPlaceholder,
  };
}
