// Bẫy bot: ô này người dùng thật không thấy và không tab tới được; bot tự điền thì máy chủ bỏ qua yêu cầu.
export const HONEYPOT_NAME = 'ml_trap';

export default function Honeypot() {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', width: 1, height: 1, overflow: 'hidden' }}>
      <label>
        Để trống ô này
        <input type="text" name={HONEYPOT_NAME} tabIndex={-1} autoComplete="off" defaultValue="" />
      </label>
    </div>
  );
}
