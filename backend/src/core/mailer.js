// Gửi email qua SMTP (máy phát triển: Mailpit). Test thay transport bằng setTransport().
import nodemailer from 'nodemailer';
import { config } from './config.js';

let transport;

function defaultTransport() {
  const { host, port, secure, user, pass } = config.smtp;
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: user ? { user, pass } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
}

export function setTransport(next) {
  transport = next;
}

export async function sendMail({ to, subject, text, replyTo }) {
  transport ??= defaultTransport();
  return transport.sendMail({
    from: config.mailFrom,
    to,
    replyTo,
    // Bỏ ký tự xuống dòng trong tiêu đề để nội dung do khách nhập không chèn được header.
    subject: subject.replace(/[\r\n]+/g, ' ').slice(0, 200),
    text,
  });
}
