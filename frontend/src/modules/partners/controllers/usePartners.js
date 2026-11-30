// C – dữ liệu cho các section của trang Đối tác.
import { useCallback, useMemo, useState } from 'react';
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

const legendById = Object.fromEntries(mapLegend.map((item) => [item.id, item]));

// Gắn sẵn thông tin hiển thị suy ra từ model (nhãn miền, tag, màu chú giải, tên trên bản đồ).
const partnerItems = partners.map((p) => {
  const typeInfo = partnerTypes[p.type];
  return {
    ...p,
    regionLabel: regions[p.region],
    typeInfo,
    isPotential: p.type === 'potential',
    legend: legendById[p.legendId],
    mapName: p.name + (typeInfo.mapSuffix ?? ''), // "Bệnh viện Đa khoa Đồng Nai (tiềm năng)"
    linkText: p.comingSoon ? comingSoon.linkText : null,
  };
});

// Tỉnh có đối tác → nội dung tooltip trên bản đồ. Tỉnh chỉ có điểm chưa có tên (`comingSoon`) hiện `mapNote`.
const provinces = new Map();
for (const p of partnerItems) {
  if (!provinces.has(p.province)) provinces.set(p.province, { name: p.province, partners: [] });
  provinces.get(p.province).partners.push(p);
}
for (const prov of provinces.values()) {
  const allComingSoon = prov.partners.every((p) => p.comingSoon);
  prov.note = allComingSoon ? comingSoon.mapNote : null;
  prov.lines = prov.note ? [prov.note] : prov.partners.map((p) => p.mapName);
}

export function usePartnersIntro() {
  return partnersIntro;
}

export function usePartnerMap() {
  return {
    map: partnerMap,
    legend: mapLegend,
    provinces,
    pins: partnerMap.pins.map((pin) => ({ ...pin, legend: legendById[pin.legendId] })),
  };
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
  return { partners: partnerItems, placeholder: logoPlaceholder };
}

// Tab lọc + danh sách thẻ theo tab đang chọn. Tab có `hidden` không hiển thị.
// Thẻ chia 2 nhóm: chính thức (`official`) rồi tiềm năng (`potential`), giữa hai nhóm là ghi chú `note`.
export function usePartnerFilter() {
  const tabs = categories.filter((c) => !c.hidden);
  const [active, setActive] = useState(tabs[0].id);

  const { official, potential } = useMemo(() => {
    const items = active === 'all' ? partnerItems : partnerItems.filter((p) => p.category === active);
    return { official: items.filter((p) => !p.isPotential), potential: items.filter((p) => p.isPotential) };
  }, [active]);

  return {
    tabs,
    active,
    setActive,
    official,
    potential,
    isEmpty: official.length + potential.length === 0,
    note: potentialNote,
    emptyText: emptyCategoryText,
    placeholder: logoPlaceholder,
  };
}
