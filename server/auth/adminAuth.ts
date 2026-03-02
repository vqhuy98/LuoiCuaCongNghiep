import { createHash, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const ADMIN_SESSION_COOKIE = "admin_session";

function getAdminPassword() {
  return process.env.ADMIN_PASSWORD ?? "";
}

function generateToken(password: string) {
  return createHash("sha256").update(`industrial-admin:${password}`).digest("hex");
}

function safeCompare(a: string, b: string) {
  const aBuffer = Buffer.from(a);
  const bBuffer = Buffer.from(b);
  if (aBuffer.length !== bBuffer.length) return false;
  return timingSafeEqual(aBuffer, bBuffer);
}

export async function isAdminAuthenticated() {
  const password = getAdminPassword();
  if (!password) return false;

  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return false;
  return safeCompare(token, generateToken(password));
}

export async function requireAdminAuth() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin/login");
  }
}

export async function setAdminSessionCookie() {
  const password = getAdminPassword();
  if (!password) {
    throw new Error("ADMIN_PASSWORD is missing.");
  }
  const token = generateToken(password);
  (await cookies()).set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12
  });
}

export async function clearAdminSessionCookie() {
  (await cookies()).delete(ADMIN_SESSION_COOKIE);
}

export async function validateAdminPassword(candidate: string) {
  const password = getAdminPassword();
  if (!password) return false;
  return safeCompare(candidate, password);
}
