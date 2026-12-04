import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export type UserRole = "consumer" | "owner" | "agent" | "builder" | "admin";

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  name: string;
  tokenType: "access" | "refresh";
}

export function signAccessToken(user: {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    tokenType: "access",
  };
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

export function signRefreshToken(user: {
  id: string;
  email: string;
  role: UserRole;
  name: string;
}): string {
  const payload: AuthTokenPayload = {
    sub: user.id,
    email: user.email,
    role: user.role,
    name: user.name,
    tokenType: "refresh",
  };
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as jwt.SignOptions["expiresIn"],
  });
}

export function verifyAccessToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.jwtAccessSecret) as AuthTokenPayload;
  if (decoded.tokenType !== "access") {
    throw new Error("Invalid access token type");
  }
  return decoded;
}

export function verifyRefreshToken(token: string): AuthTokenPayload {
  const decoded = jwt.verify(token, env.jwtRefreshSecret) as AuthTokenPayload;
  if (decoded.tokenType !== "refresh") {
    throw new Error("Invalid refresh token type");
  }
  return decoded;
}
