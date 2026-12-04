import crypto from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { sendError } from "../utils/apiResponse.js";
import { verifyAccessToken, type AuthTokenPayload, type UserRole } from "../utils/jwt.js";

export interface AuthenticatedRequest extends Request {
  requestId?: string;
  clientPlatform?: "web" | "ios" | "android";
  appVersion?: string;
  locale?: "en" | "hi";
  user?: AuthTokenPayload;
}

export function attachRequestContext(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  req.requestId = `req_${crypto.randomBytes(6).toString("hex")}`;
  const rawPlatform = String(req.header("x-client-platform") ?? "web").toLowerCase();
  req.clientPlatform =
    rawPlatform === "ios" || rawPlatform === "android" ? rawPlatform : "web";
  req.appVersion = req.header("x-app-version") ?? "1.0.0";
  const lang = String(req.header("accept-language") ?? "en").toLowerCase();
  req.locale = lang.startsWith("hi") ? "hi" : "en";
  next();
}

export function authenticateOptional(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): void {
  const header = req.header("authorization");
  if (header?.startsWith("Bearer ")) {
    const token = header.slice(7).trim();
    try {
      req.user = verifyAccessToken(token);
    } catch {
      // Optional auth ignores expired/invalid tokens so public browse never breaks
    }
  }
  next();
}

export function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  const header = req.header("authorization");
  if (!header?.startsWith("Bearer ")) {
    sendError(res, 401, "UNAUTHORIZED", "Missing or invalid Bearer token");
    return;
  }
  try {
    req.user = verifyAccessToken(header.slice(7).trim());
    next();
  } catch {
    sendError(res, 401, "TOKEN_INVALID", "Access token is invalid or expired");
  }
}

export function requireRole(...allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 401, "UNAUTHORIZED", "Authentication required");
      return;
    }
    if (!allowedRoles.includes(req.user.role)) {
      sendError(
        res,
        403,
        "FORBIDDEN",
        `Role '${req.user.role}' is not permitted for this resource`,
      );
      return;
    }
    next();
  };
}
