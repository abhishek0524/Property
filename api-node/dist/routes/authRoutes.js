import bcrypt from "bcryptjs";
import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { UserModel } from "../models/User.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken, } from "../utils/jwt.js";
import { serializeUser } from "../utils/serializers.js";
export const authRouter = Router();
const registerSchema = z.object({
    name: z.string().min(2).max(80),
    email: z.string().email(),
    phone: z.string().min(6).max(20),
    password: z.string().min(6).max(100),
    role: z.enum(["consumer", "owner", "agent", "builder"]).default("consumer"),
    companyName: z.string().max(100).optional(),
    reraNumber: z.string().max(50).optional(),
    preferredLanguage: z.enum(["en", "hi"]).default("en"),
});
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(1),
});
authRouter.post("/register", async (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid registration data", parsed.error.flatten());
        return;
    }
    const existing = await UserModel.findOne({ email: parsed.data.email.toLowerCase() });
    if (existing) {
        sendError(res, 409, "EMAIL_EXISTS", "An account with this email already exists");
        return;
    }
    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const user = await UserModel.create({
        name: parsed.data.name,
        email: parsed.data.email.toLowerCase(),
        phone: parsed.data.phone,
        passwordHash,
        role: parsed.data.role,
        companyName: parsed.data.companyName,
        reraNumber: parsed.data.reraNumber,
        preferredLanguage: parsed.data.preferredLanguage,
        isVerified: parsed.data.role === "consumer",
    });
    const tokenInput = {
        id: String(user._id),
        email: user.email,
        role: user.role,
        name: user.name,
    };
    sendSuccess(res, {
        user: serializeUser(user),
        tokens: {
            accessToken: signAccessToken(tokenInput),
            refreshToken: signRefreshToken(tokenInput),
            tokenType: "Bearer",
        },
    }, 201);
});
authRouter.post("/login", async (req, res) => {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid login credentials", parsed.error.flatten());
        return;
    }
    const user = await UserModel.findOne({ email: parsed.data.email.toLowerCase() });
    if (!user) {
        sendError(res, 401, "INVALID_CREDENTIALS", "Incorrect email or password");
        return;
    }
    const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!valid) {
        sendError(res, 401, "INVALID_CREDENTIALS", "Incorrect email or password");
        return;
    }
    const tokenInput = {
        id: String(user._id),
        email: user.email,
        role: user.role,
        name: user.name,
    };
    sendSuccess(res, {
        user: serializeUser(user),
        tokens: {
            accessToken: signAccessToken(tokenInput),
            refreshToken: signRefreshToken(tokenInput),
            tokenType: "Bearer",
        },
    });
});
authRouter.post("/refresh", async (req, res) => {
    const refreshToken = String(req.body?.refreshToken ?? "");
    if (!refreshToken) {
        sendError(res, 400, "VALIDATION_ERROR", "refreshToken is required");
        return;
    }
    try {
        const decoded = verifyRefreshToken(refreshToken);
        const user = await UserModel.findById(decoded.sub);
        if (!user) {
            sendError(res, 401, "TOKEN_INVALID", "User no longer exists");
            return;
        }
        const tokenInput = {
            id: String(user._id),
            email: user.email,
            role: user.role,
            name: user.name,
        };
        sendSuccess(res, {
            accessToken: signAccessToken(tokenInput),
            refreshToken: signRefreshToken(tokenInput),
            tokenType: "Bearer",
        });
    }
    catch {
        sendError(res, 401, "TOKEN_INVALID", "Invalid or expired refresh token");
    }
});
authRouter.get("/me", requireAuth, async (req, res) => {
    const user = await UserModel.findById(req.user.sub);
    if (!user) {
        sendError(res, 404, "USER_NOT_FOUND", "Authenticated user not found");
        return;
    }
    sendSuccess(res, { user: serializeUser(user) });
});
authRouter.patch("/profile", requireAuth, async (req, res) => {
    const schema = z.object({
        name: z.string().min(2).max(80).optional(),
        phone: z.string().min(6).max(20).optional(),
        preferredLanguage: z.enum(["en", "hi"]).optional(),
        companyName: z.string().max(100).optional(),
        reraNumber: z.string().max(50).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
        sendError(res, 400, "VALIDATION_ERROR", "Invalid profile update", parsed.error.flatten());
        return;
    }
    const user = await UserModel.findByIdAndUpdate(req.user.sub, { $set: parsed.data }, { new: true });
    if (!user) {
        sendError(res, 404, "USER_NOT_FOUND", "User not found");
        return;
    }
    sendSuccess(res, { user: serializeUser(user) });
});
