import bcrypt from 'bcryptjs';
import { env } from '../config/env.js';
import { ROLES } from '../constants/roles.js';
import User from '../models/User.js';

const ensureUser = async ({ name, email, password, role }) => {
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    return existingUser;
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  return User.create({
    name,
    email,
    password: hashedPassword,
    role,
  });
};

export const ensureSystemUsers = async () => {
  await ensureUser({
    name: env.defaultAdminName,
    email: env.defaultAdminEmail,
    password: env.defaultAdminPassword,
    role: ROLES.ADMIN,
  });

  await ensureUser({
    name: env.defaultOfficerName,
    email: env.defaultOfficerEmail,
    password: env.defaultOfficerPassword,
    role: ROLES.PLACEMENT_OFFICER,
  });
};
