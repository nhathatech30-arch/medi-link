import { z } from 'zod';
import { email, idParam, parse, requiredText } from '../../../core/validate.js';
import { passwordSchema } from '../../auth/services/password.js';
import * as service from '../services/users.service.js';
import { toUser } from '../views/user.view.js';

const fullName = requiredText(100, 'họ tên');
const role = z.enum(['admin', 'editor'], { error: 'Vai trò không hợp lệ.' });

export async function list(req, res) {
  res.json({ users: (await service.listUsers()).map(toUser) });
}

export async function create(req, res) {
  const body = parse(z.object({ email, fullName, role, password: passwordSchema.optional() }), req.body);
  const { user, emailSent } = await service.createUser(req.user.id, body);
  res.status(201).json({ user: toUser(user), emailSent });
}

export async function update(req, res) {
  const body = parse(z.object({ fullName: fullName.optional(), role: role.optional() }), req.body);
  res.json({ user: toUser(await service.updateUser(req.user.id, idParam(req.params.id), body)) });
}

export async function lock(req, res) {
  res.json({ user: toUser(await service.lockUser(req.user.id, idParam(req.params.id))) });
}

export async function unlock(req, res) {
  res.json({ user: toUser(await service.unlockUser(req.user.id, idParam(req.params.id))) });
}

export async function setPassword(req, res) {
  const { password } = parse(z.object({ password: passwordSchema }), req.body);
  res.json({ user: toUser(await service.setUserPassword(req.user.id, idParam(req.params.id), password)) });
}

export async function resetPassword(req, res) {
  const { user, emailSent } = await service.resetPassword(req.user.id, idParam(req.params.id));
  res.json({ user: toUser(user), emailSent });
}

export async function resendLink(req, res) {
  const { user, emailSent } = await service.resendLink(req.user.id, idParam(req.params.id));
  res.json({ user: toUser(user), emailSent });
}
