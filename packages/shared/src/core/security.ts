import crypto from "crypto";

export function generateAccessKey(): string {
  return `at_${crypto.randomBytes(24).toString("hex")}`;
}

export function generateSecurityKey(): string {
  return `ask_${crypto.randomBytes(24).toString("hex")}`;
}
