// Việc chạy nền sau khi đã trả lời trình duyệt (gửi email).
// drain() chờ xong hết — dùng khi tắt máy chủ và trong test.
const pending = new Set();

export function runInBackground(label, work) {
  const task = Promise.resolve()
    .then(work)
    .catch((err) => console.error(`[nền] ${label}:`, err.message))
    .finally(() => pending.delete(task));
  pending.add(task);
  return task;
}

export async function drain() {
  while (pending.size) await Promise.allSettled([...pending]);
}
