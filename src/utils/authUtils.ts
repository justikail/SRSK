import type { CookieUser } from "@/types";
import { cookies } from "next/headers";
import jwt from "jwt-simple";

export const isExpiredToken = (expiration: number | undefined): boolean => {
  if (!expiration) return true;
  const currentTimeInSeconds = Math.floor(Date.now() / 1000);
  return expiration < currentTimeInSeconds;
};

export const isTokenValid = (token: string | undefined): boolean => {
  if (!token) return false;

  try {
    const decoded: CookieUser = jwt.decode(token, process.env.JWT_SECRET_KEY!);

    if (isExpiredToken(decoded.exp)) {
      return false;
    }

    const hasAllRequiredFields = Boolean(decoded.id && decoded.username && decoded.role && decoded.kddept && decoded.kdunit);

    return hasAllRequiredFields;
  } catch (error) {
    console.warn("Token tidak dapat didecode:", error);
    return false;
  }
};

export const getCurrentUser = async (): Promise<CookieUser | null> => {
  const cookieStore = await cookies();
  try {
    const authCookie = cookieStore.get("auth");

    if (!authCookie?.value) return null;

    if (!isTokenValid(authCookie.value)) {
      cookieStore.delete("auth");
      return null;
    }

    const decoded: CookieUser = jwt.decode(authCookie.value, process.env.JWT_SECRET_KEY!);
    return decoded;
  } catch (error) {
    console.warn("Error saat mengambil data user:", error);
    cookieStore.delete("auth");
    return null;
  }
};

export const createJWTToken = (payload: Omit<CookieUser, "exp">, expirationHours: number = 24): string => {
  const now = Math.floor(Date.now() / 1000);
  const exp = now + expirationHours * 60 * 60;

  const tokenPayload: CookieUser = {
    ...payload,
    exp,
  };

  return jwt.encode(tokenPayload, process.env.JWT_SECRET_KEY!);
};

export const hasPermission = (
  user: CookieUser | null,
  options?: {
    requiredRole?: string;
    requiredDept?: string;
    requiredUnit?: string;
  }
): boolean => {
  if (!user) return false;

  if (!user.id || !user.username || !user.role || !user.kddept || !user.kdunit) {
    return false;
  }

  if (options?.requiredRole && user.role !== options.requiredRole) {
    return false;
  }

  if (options?.requiredDept && user.kddept !== options.requiredDept) {
    return false;
  }

  if (options?.requiredUnit && user.kdunit !== options.requiredUnit) {
    return false;
  }

  return true;
};
