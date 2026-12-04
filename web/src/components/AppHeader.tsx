import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import type { LanguageCode } from "../languages/languages";
import type { UserModel } from "../models/UserModel";
import type { AppStrings } from "../strings";
import { useTheme } from "../theme/ThemeContext";
import type { ActiveRoleTab, AppPage } from "../viewmodels/useAppShellViewModel";

interface AppHeaderProps {
  strings: AppStrings;
  language: LanguageCode;
  onSwitchLanguage: (lang: LanguageCode) => void;
  page: AppPage;
  onSelectPage: (page: AppPage) => void;
  activeMode: string;
  activePropertyType: string;
  onSelectDiscoveryMode: (mode: string, propertyType?: string) => void;
  activeRoleTab: ActiveRoleTab;
  onSwitchRole: (role: ActiveRoleTab) => void;
  currentUser: UserModel | null;
  savedCount: number;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  strings,
  language,
  onSwitchLanguage,
  page,
  onSelectPage,
  activeMode,
  activePropertyType,
  onSelectDiscoveryMode,
  activeRoleTab,
  onSwitchRole,
  currentUser,
  savedCount,
  onOpenAuth,
  onLogout,
}) => {
  const { theme, toggleTheme } = useTheme();

  const navItems: Array<{
    key: string;
    label: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: "buy",
      label: strings.nav.buy,
      active:
        page === "discovery" &&
        (activeMode === "sale" || activeMode === "all") &&
        activePropertyType === "all",
      onClick: () => {
        onSelectPage("discovery");
        onSelectDiscoveryMode("sale", "all");
      },
    },
    {
      key: "rent",
      label: strings.nav.rent,
      active: page === "discovery" && activeMode === "rent",
      onClick: () => {
        onSelectPage("discovery");
        onSelectDiscoveryMode("rent", "all");
      },
    },
    {
      key: "new_launch",
      label: strings.nav.newLaunch,
      active: page === "discovery" && activeMode === "new_launch",
      onClick: () => {
        onSelectPage("discovery");
        onSelectDiscoveryMode("new_launch", "all");
      },
    },
    {
      key: "commercial",
      label: strings.nav.commercial,
      active:
        page === "discovery" &&
        (activeMode === "commercial_buy" || activeMode === "commercial_lease"),
      onClick: () => {
        onSelectPage("discovery");
        onSelectDiscoveryMode("commercial_buy", "all");
      },
    },
    {
      key: "plots",
      label: strings.nav.plots,
      active: page === "discovery" && activePropertyType === "plot",
      onClick: () => {
        onSelectPage("discovery");
        onSelectDiscoveryMode("all", "plot");
      },
    },
    {
      key: "pg",
      label: strings.nav.pg,
      active: page === "discovery" && activeMode === "pg",
      onClick: () => {
        onSelectPage("discovery");
        onSelectDiscoveryMode("pg", "all");
      },
    },
    {
      key: "insights",
      label: strings.nav.insights,
      active: page === "insights",
      onClick: () => onSelectPage("insights"),
    },
  ];

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md min-w-0 flex-1">
          <button
            type="button"
            onClick={() => {
              onSelectPage("discovery");
              onSelectDiscoveryMode("all", "all");
            }}
            className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-sm shrink-0"
          >
            <span className="w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary inline-flex items-center justify-center">
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                domain
              </span>
            </span>
            <span
              className={`${FONT_SCALE.titleLg} text-light-on-surface dark:text-dark-on-surface tracking-tight`}
            >
              {strings.brandName}
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-gutter-sm xl:gap-gutter-md min-w-0 overflow-x-auto"
          >
            {navItems.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={item.onClick}
                className={`${FONT_SCALE.labelMd} xl:text-label-lg py-gutter-xs border-b-2 transition-colors duration-state-change ease-state-change whitespace-nowrap shrink-0 ${
                  item.active
                    ? "text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent hover:text-light-on-surface dark:hover:text-dark-on-surface"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-xs sm:gap-gutter-sm shrink-0">
          <div className="hidden md:flex items-center bg-light-surface-container-low dark:bg-dark-surface-container rounded-full border border-light-outline-variant dark:border-dark-outline-variant px-gutter-sm py-gutter-xs">
            <label htmlFor="role-context-select" className="sr-only">
              {strings.roles.label}
            </label>
            <select
              id="role-context-select"
              aria-label={strings.roles.label}
              value={activeRoleTab}
              onChange={(e) => onSwitchRole(e.target.value as ActiveRoleTab)}
              className={`bg-transparent border-0 p-0 pr-gutter-xs ${FONT_SCALE.labelMd} text-light-primary dark:text-dark-primary focus:ring-0 cursor-pointer`}
            >
              <option value="consumer">{strings.roles.consumer}</option>
              <option value="owner">{strings.roles.owner}</option>
              <option value="agent">{strings.roles.agent}</option>
              <option value="admin">{strings.roles.admin}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => onSwitchLanguage(language === "en" ? "hi" : "en")}
            aria-label="Toggle language"
            className={`px-gutter-sm h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant ${FONT_SCALE.labelMd} text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap`}
          >
            {language === "en" ? "EN / हिं" : "हिं / EN"}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle light or dark theme"
            className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              {theme === "light" ? "dark_mode" : "light_mode"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectPage("dashboard")}
            aria-label="Saved properties and activity"
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              favorite
            </span>
            {savedCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary text-[10px] font-label font-semibold inline-flex items-center justify-center">
                {savedCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onSelectPage("post")}
            className={`hidden sm:inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity duration-state-change whitespace-nowrap ${FONT_SCALE.labelMd}`}
          >
            {strings.nav.postProperty}
          </button>

          {currentUser ? (
            <div className="flex items-center gap-gutter-xs">
              <button
                type="button"
                onClick={() =>
                  onSelectPage(currentUser.role === "admin" ? "admin" : "dashboard")
                }
                className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant ${FONT_SCALE.labelMd} text-light-on-surface dark:text-dark-on-surface`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  account_circle
                </span>
                <span className="hidden md:inline max-w-[90px] truncate">{currentUser.name}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                title={strings.auth.signOut}
                aria-label={strings.auth.signOut}
                className="inline-flex items-center justify-center w-9 h-9 rounded-md border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  logout
                </span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className={`inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change whitespace-nowrap ${FONT_SCALE.labelMd}`}
            >
              {strings.auth.signIn}
            </button>
          )}
        </div>
      </div>

      {/* Mobile & tablet navigation strip */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-light-outline-variant dark:border-dark-outline-variant px-gutter-lg py-gutter-xs flex items-center gap-gutter-md overflow-x-auto"
      >
        {navItems.map((item) => (
          <button
            key={`mobile-${item.key}`}
            type="button"
            onClick={item.onClick}
            className={`${FONT_SCALE.labelMd} py-gutter-xs whitespace-nowrap border-b-2 ${
              item.active
                ? "text-light-primary dark:text-dark-primary border-light-primary dark:border-dark-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant border-transparent"
            }`}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </header>
  );
};
