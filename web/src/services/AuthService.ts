import type { AuthTokens, UserModel } from "../models/UserModel";
import { apiRequest } from "./ApiClient";
import { TokenStorage } from "./TokenStorage";

export const AuthService = {
  async login(email: string, password: string) {
    const res = await apiRequest<{ user: UserModel; tokens: AuthTokens }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    });
    TokenStorage.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
    return res.data;
  },

  async register(payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: "consumer" | "owner" | "agent" | "builder";
    companyName?: string;
    reraNumber?: string;
  }) {
    const res = await apiRequest<{ user: UserModel; tokens: AuthTokens }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    TokenStorage.setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
    return res.data;
  },

  async getMe() {
    const res = await apiRequest<{ user: UserModel }>("/auth/me");
    return res.data.user;
  },

  logout() {
    TokenStorage.clearTokens();
  },
};
