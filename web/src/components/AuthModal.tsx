import React, { useState } from "react";
import { FONT_SCALE } from "../fonts/fonts";
import type { AppStrings } from "../strings";

interface AuthModalProps {
  open: boolean;
  loading: boolean;
  error: string | null;
  strings: AppStrings;
  onClose: () => void;
  onLogin: (email: string, password: string) => Promise<boolean>;
  onRegister: (payload: {
    name: string;
    email: string;
    phone: string;
    password: string;
    role: "consumer" | "owner" | "agent" | "builder";
    companyName?: string;
    reraNumber?: string;
  }) => Promise<boolean>;
}

const DEMO_ACCOUNTS = [
  { label: "Consumer", email: "consumer@keystone.app" },
  { label: "Owner", email: "owner@keystone.app" },
  { label: "Agent", email: "agent@keystone.app" },
  { label: "Builder", email: "builder@keystone.app" },
  { label: "Admin", email: "admin@keystone.app" },
] as const;

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  loading,
  error,
  strings,
  onClose,
  onLogin,
  onRegister,
}) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("consumer@keystone.app");
  const [password, setPassword] = useState("Keystone@2026");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("+1-503-555-0188");
  const [role, setRole] = useState<"consumer" | "owner" | "agent" | "builder">("consumer");

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      await onLogin(email, password);
    } else {
      await onRegister({ name, email, phone, password, role });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-md" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className={`${FONT_SCALE.headlineSm} text-light-on-surface dark:text-dark-on-surface`}>
            {mode === "login" ? strings.auth.signIn : strings.auth.register}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <div className="flex gap-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-xs rounded-md">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-gutter-xs rounded-sm ${FONT_SCALE.labelMd} ${
              mode === "login" ? "bg-light-primary text-light-on-primary" : ""
            }`}
          >
            {strings.auth.signIn}
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-gutter-xs rounded-sm ${FONT_SCALE.labelMd} ${
              mode === "register" ? "bg-light-primary text-light-on-primary" : ""
            }`}
          >
            {strings.auth.register}
          </button>
        </div>

        {error && (
          <div className="p-gutter-sm rounded-md bg-light-error-container text-light-on-error-container text-body-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-sm">
          {mode === "register" && (
            <>
              <input
                type="text"
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
              />
              <input
                type="tel"
                required
                placeholder="Phone Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
              />
              <select
                value={role}
                onChange={(e) =>
                  setRole(e.target.value as "consumer" | "owner" | "agent" | "builder")
                }
                className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
              >
                <option value="consumer">Consumer (Buyer / Tenant)</option>
                <option value="owner">Direct Owner</option>
                <option value="agent">Real Estate Agent</option>
                <option value="builder">Builder / Developer</option>
              </select>
            </>
          )}
          <input
            type="email"
            required
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
          />
          <input
            type="password"
            required
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className={`py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
          >
            {loading ? "Please wait..." : mode === "login" ? strings.auth.signIn : strings.auth.register}
          </button>
        </form>

        <div className="border-t border-light-outline-variant pt-gutter-sm">
          <p className={`${FONT_SCALE.labelSm} text-light-on-surface-variant mb-gutter-xs uppercase`}>
            {strings.auth.demoAccounts}
          </p>
          <div className="flex flex-wrap gap-gutter-xs">
            {DEMO_ACCOUNTS.map((acct) => (
              <button
                key={acct.email}
                type="button"
                onClick={() => void onLogin(acct.email, "Keystone@2026")}
                className={`px-gutter-sm py-gutter-xs rounded-full border border-light-outline-variant hover:bg-light-surface-container ${FONT_SCALE.labelMd}`}
              >
                {acct.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
