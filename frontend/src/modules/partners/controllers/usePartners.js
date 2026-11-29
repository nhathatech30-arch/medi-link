// C – dữ liệu cho các section của trang Đối tác.
import { useMemo, useState } from 'react';
import {
  partnersIntro,
  partnerMap,
  mapLegend,
  partners,
  partnerTypes,
  regions,
  categories,
  emptyCategoryText,
  logoPlaceholder,
} from '../models/partners.model.js';

const legendById = Object.fromEntries(mapLegend.map((item) => [item.id, item]));

// Gắn sẵn thông tin hiển thị suy ra từ model (nhãn miền, tag, màu chú giải).
const partnerItems = partners.map((p) => ({
  ...p,
  regionLabel: regions[p.region],
  typeInfo: partnerTypes[p.type],
  legend: legendById[p.legendId],
}));

export function usePartnersIntro() {
  return partnersIntro;
}

export function usePartnerMap() {
  return {
    map: partnerMap,
    legend: mapLegend,
    pins: partnerMap.pins.map((pin) => ({ ...pin, legend: legendById[pin.legendId] })),
  };
}

export function usePartnerList() {
  return { partners: partnerItems, placeholder: logoPlaceholder };
}

// Tab lọc + danh sách thẻ theo tab đang chọn. Tab có `hidden` không hiển thị.
export function usePartnerFilter() {
  const tabs = categories.filter((c) => !c.hidden);
  const [active, setActive] = useState(tabs[0].id);

  const items = useMemo(
    () => (active === 'all' ? partnerItems : partnerItems.filter((p) => p.category === active)),
    [active],
  );

  return { tabs, active, setActive, items, emptyText: emptyCategoryText, placeholder: logoPlaceholder };
}
