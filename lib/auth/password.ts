import bcrypt from "bcryptjs";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

export function assertPassword(password: string) {
  if (password.length < 6) {
    throw new Error("Password must be at least 6 characters");
  }
}
