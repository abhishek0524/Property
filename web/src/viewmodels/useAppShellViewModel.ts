import { useCallback, useEffect, useState } from "react";
import type { LanguageCode } from "../languages/languages";
import type { UserModel } from "../models/UserModel";
import { AuthService } from "../services/AuthService";
import { TokenStorage } from "../services/TokenStorage";
import { getStrings } from "../strings";

export type AppPage = "discovery" | "post" | "dashboard" | "insights" | "admin";
export type ActiveRoleTab = "consumer" | "owner" | "agent" | "admin";

export function useAppShellViewModel() {
  const [page, setPage] = useState<AppPage>("discovery");
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = localStorage.getItem("keystone_lang");
    return saved === "hi" ? "hi" : "en";
  });
  const [activeRoleTab, setActiveRoleTab] = useState<ActiveRoleTab>("consumer");
  const [currentUser, setCurrentUser] = useState<UserModel | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(
    null,
  );

  const strings = getStrings(language);

  const showToast = useCallback(
    (message: string, type: "success" | "error" | "info" = "info") => {
      setToast({ message, type });
      window.setTimeout(() => {
        setToast((prev) => (prev?.message === message ? null : prev));
      }, 3600);
    },
    [],
  );

  const switchLanguage = useCallback((lang: LanguageCode) => {
    setLanguage(lang);
    localStorage.setItem("keystone_lang", lang);
  }, []);

  useEffect(() => {
    if (!TokenStorage.getAccessToken()) return;
    AuthService.getMe()
      .then((user) => {
        setCurrentUser(user);
        if (user.role === "admin") setActiveRoleTab("admin");
        else if (user.role === "agent" || user.role === "builder") setActiveRoleTab("agent");
        else if (user.role === "owner") setActiveRoleTab("owner");
        else setActiveRoleTab("consumer");
      })
      .catch(() => {
        AuthService.logout();
      });
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const res = await AuthService.login(email, password);
        setCurrentUser(res.user);
        if (res.user.role === "admin") {
          setActiveRoleTab("admin");
          setPage("admin");
        } else if (res.user.role === "agent" || res.user.role === "builder") {
          setActiveRoleTab("agent");
        } else if (res.user.role === "owner") {
          setActiveRoleTab("owner");
        } else {
          setActiveRoleTab("consumer");
        }
        setAuthModalOpen(false);
        showToast(`Signed in as ${res.user.name} (${res.user.role})`, "success");
        return true;
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Login failed");
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [showToast],
  );

  const register = useCallback(
    async (payload: {
      name: string;
      email: string;
      phone: string;
      password: string;
      role: "consumer" | "owner" | "agent" | "builder";
      companyName?: string;
      reraNumber?: string;
    }) => {
      setAuthLoading(true);
      setAuthError(null);
      try {
        const res = await AuthService.register(payload);
        setCurrentUser(res.user);
        setActiveRoleTab(
          res.user.role === "agent" || res.user.role === "builder"
            ? "agent"
            : res.user.role === "owner"
              ? "owner"
              : "consumer",
        );
        setAuthModalOpen(false);
        showToast(`Welcome to Keystone, ${res.user.name}`, "success");
        return true;
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : "Registration failed");
        return false;
      } finally {
        setAuthLoading(false);
      }
    },
    [showToast],
  );

  const logout = useCallback(() => {
    AuthService.logout();
    setCurrentUser(null);
    setActiveRoleTab("consumer");
    if (page === "admin") setPage("discovery");
    showToast("Signed out of Keystone", "info");
  }, [page, showToast]);

  const switchRoleContext = useCallback(
    (role: ActiveRoleTab) => {
      setActiveRoleTab(role);
      if (role === "admin") {
        setPage("admin");
      } else if (role === "owner" || role === "agent") {
        if (page === "admin") setPage("dashboard");
      } else if (page === "admin") {
        setPage("discovery");
      }
    },
    [page],
  );

  return {
    page,
    setPage,
    language,
    switchLanguage,
    strings,
    activeRoleTab,
    switchRoleContext,
    currentUser,
    authModalOpen,
    setAuthModalOpen,
    authLoading,
    authError,
    setAuthError,
    login,
    register,
    logout,
    toast,
    showToast,
  };
}
