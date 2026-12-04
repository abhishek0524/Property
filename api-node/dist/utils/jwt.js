import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
export function signAccessToken(user) {
    const payload = {
        sub: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        tokenType: "access",
    };
    return jwt.sign(payload, env.jwtAccessSecret, {
        expiresIn: env.jwtAccessExpiresIn,
    });
}
export function signRefreshToken(user) {
    const payload = {
        sub: user.id,
        email: user.email,
        role: user.role,
        name: user.name,
        tokenType: "refresh",
    };
    return jwt.sign(payload, env.jwtRefreshSecret, {
        expiresIn: env.jwtRefreshExpiresIn,
    });
}
export function verifyAccessToken(token) {
    const decoded = jwt.verify(token, env.jwtAccessSecret);
    if (decoded.tokenType !== "access") {
        throw new Error("Invalid access token type");
    }
    return decoded;
}
export function verifyRefreshToken(token) {
    const decoded = jwt.verify(token, env.jwtRefreshSecret);
    if (decoded.tokenType !== "refresh") {
        throw new Error("Invalid refresh token type");
    }
    return decoded;
}
