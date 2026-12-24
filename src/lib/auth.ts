import crypto from "crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const SESSION_COOKIE_NAME = "pharmacy_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

export interface AdminSession {
  userId: string;
  email: string;
  fullName: string;
  role: "owner" | "admin" | "staff";
  exp: number;
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("SESSION_SECRET must be set (min 16 chars) in production.");
  }
  return "dev-only-insecure-session-secret-change-me";
}

export function isSupabaseMode(): boolean {
  return (
    process.env.NEXT_PUBLIC_DATA_MODE === "supabase" &&
    Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

export function signSessionToken(payload: AdminSession): string {
  const data = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");
  return `${data}.${sig}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(data)
    .digest("base64url");

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(data, "base64url").toString("utf8")) as AdminSession;
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    if (!parsed.email || !parsed.role) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return verifySessionToken(token);
}

export async function requireAdminSession(): Promise<
  { session: AdminSession; errorResponse: null } | { session: null; errorResponse: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required. Please sign in as an authorised administrator." },
        { status: 401 }
      ),
    };
  }
  return { session, errorResponse: null };
}

function safeStringEqual(a: string, b: string): boolean {
  const ah = crypto.createHash("sha256").update(a).digest();
  const bh = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(ah, bh);
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<AdminSession | null> {
  const normalizedEmail = email.trim().toLowerCase();

  if (isSupabaseMode()) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
    const client = createClient(url, anonKey);
    const { data, error } = await client.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error || !data.user) return null;

    const adminClient = createClient(url, serviceKey);
    const { data: adminRow } = await adminClient
      .from("admin_users")
      .select("id, email, full_name, role, is_active")
      .eq("auth_user_id", data.user.id)
      .eq("is_active", true)
      .maybeSingle();

    if (!adminRow) return null;

    return {
      userId: adminRow.id,
      email: adminRow.email,
      fullName: adminRow.full_name,
      role: adminRow.role,
      exp: Date.now() + SESSION_TTL_MS,
    };
  }

  // Local authentication via environment variables
  const configuredEmail = (process.env.ADMIN_EMAIL || "admin@pharmacy.local").trim().toLowerCase();
  const configuredPassword = (process.env.ADMIN_PASSWORD || "").trim();
  const configuredName = (process.env.ADMIN_NAME || "Pharmacy Administrator").trim();

  if (!configuredPassword) {
    throw new Error("Server ADMIN_PASSWORD environment variable is not set. Add it in Vercel and redeploy.");
  }

  const emailMatch = safeStringEqual(normalizedEmail, configuredEmail);
  const passMatch = safeStringEqual(password.trim(), configuredPassword);
  if (!emailMatch || !passMatch) return null;

  return {
    userId: "local-admin-001",
    email: configuredEmail,
    fullName: configuredName,
    role: "owner",
    exp: Date.now() + SESSION_TTL_MS,
  };
}

function isSecureCookie(): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  return Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://"));
}

export function attachSessionCookie(res: NextResponse, session: AdminSession): void {
  const token = signSessionToken(session);
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: Math.floor(SESSION_TTL_MS / 1000),
  });
}

export function clearSessionCookie(res: NextResponse): void {
  res.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: isSecureCookie(),
    path: "/",
    maxAge: 0,
  });
}
