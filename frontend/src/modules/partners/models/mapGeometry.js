// Xử lý bản đồ SVG (export từ Figma): giải mã id tiếng Việt, tô màu tỉnh theo đối tác, tìm giữa tỉnh.

export const PROVINCE_COLOR = '#C9DCE7'; // tỉnh chưa có đối tác
export const ISLAND_COLOR = '#8FB0C4'; // quần đảo của tỉnh chưa có đối tác
const ISLAND_RE = /^Quần đảo .+ \((.+)\)$/;

// id trong SVG Figma ghi từng byte UTF-8 thành mã số ("T&#225;&#187;&#137;nh" = "Tỉnh"). Giải mã ngay trên chuỗi
// SVG trước khi chèn — nếu để trình duyệt đọc, các mã 128–159 bị đổi theo bảng Windows-1252 và không giải mã lại được.
const utf8 = new TextDecoder();
export function decodeSvgIds(svg) {
  return svg.replace(/ id="([^"]*)"/g, (whole, raw) => {
    if (!raw.includes('&#')) return whole;
    const bytes = [];
    raw.replace(/&#(\d+);|([\s\S])/g, (_, num, ch) => {
      if (num) bytes.push(Number(num));
      else bytes.push(...new TextEncoder().encode(ch));
      return '';
    });
    const text = utf8.decode(Uint8Array.from(bytes)).replace(/[&"<]/g, (c) => `&#${c.charCodeAt(0)};`);
    return ` id="${text}"`;
  });
}

// Tô màu mọi tỉnh / quần đảo: `colorOf(tên tỉnh)` trả về màu chú giải, hoặc undefined nếu không có đối tác.
export function paintProvinces(root, prefix, colorOf) {
  for (const path of root.querySelectorAll('path[id]')) {
    const { id } = path;
    if (id.startsWith(prefix)) {
      path.setAttribute('fill', colorOf(id.slice(prefix.length)) ?? PROVINCE_COLOR);
    } else {
      const island = ISLAND_RE.exec(id);
      if (island) path.setAttribute('fill', colorOf(island[1]) ?? ISLAND_COLOR);
    }
  }
}

// Các vòng của một path (lệnh M, L, H, V, C, Z toạ độ tuyệt đối như Figma export).
function rings(d) {
  const out = [];
  let ring = [];
  let x = 0;
  let y = 0;
  const close = () => {
    if (ring.length > 2) out.push(ring);
    ring = [];
  };
  for (const [, command, args] of d.matchAll(/([MLHVCZ])([^MLHVCZ]*)/g)) {
    const n = (args.match(/-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/g) ?? []).map(Number);
    if (command === 'Z') {
      close();
      continue;
    }
    if (command === 'M') close();
    const step = command === 'C' ? 6 : command === 'H' || command === 'V' ? 1 : 2;
    for (let i = 0; i + step <= n.length; i += step) {
      if (command === 'H') x = n[i];
      else if (command === 'V') y = n[i];
      else [x, y] = [n[i + step - 2], n[i + step - 1]];
      ring.push([x, y]);
    }
  }
  close();
  return out;
}

// Tâm của mảng đất lớn nhất (tỉnh có đảo thì tâm khung bao có thể rơi ra biển).
export function pathCenter(d) {
  let best = null;
  for (const points of rings(d)) {
    let area = 0;
    let cx = 0;
    let cy = 0;
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length];
      const cross = x1 * y2 - x2 * y1;
      area += cross;
      cx += (x1 + x2) * cross;
      cy += (y1 + y2) * cross;
    });
    if (area !== 0 && (!best || Math.abs(area) > best.area)) {
      best = { area: Math.abs(area), center: [cx / (3 * area), cy / (3 * area)] };
    }
  }
  return best?.center ?? null;
}

// Vị trí mặc định của ghim (góc trên trái chấm 18 × 18) và nhãn tên cho một tỉnh.
export function defaultPin(center) {
  const pin = [Math.round(center[0] - 9), Math.round(center[1] - 9)];
  return { pin, tag: [pin[0] + 22, pin[1] - 7] };
}
