import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "gc_admin_session";

function getSecret(): string {
  return (
    process.env.ADMIN_SESSION_SECRET || "grace-cravings-dev-secret-change-in-prod"
  );
}

export function getExpectedAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@graceandcravings.com",
    password: process.env.ADMIN_PASSWORD || "graceadmin",
  };
}

export function createSignedSessionToken(email: string): string {
  const payload = JSON.stringify({
    email,
    role: "admin",
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  });
  const encoded = Buffer.from(payload).toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${signature}`;
}

export function verifySignedSessionToken(
  token: string | undefined
): { email: string; role: string } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSecret())
    .update(encoded)
    .digest("base64url");

  if (signature.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSig))) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    return { email: parsed.email, role: parsed.role };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<{
  email: string;
  role: string;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifySignedSessionToken(token);
}
