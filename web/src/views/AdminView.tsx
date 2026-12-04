import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import { formatPropertyPrice } from "../languages/languages";
import type { UserModel } from "../models/UserModel";
import type { AppStrings } from "../strings";
import { useAdminViewModel } from "../viewmodels/useAdminViewModel";

interface AdminViewProps {
  currentUser: UserModel | null;
  strings: AppStrings;
  onRequireAuth: () => void;
  onToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const AdminView: React.FC<AdminViewProps> = ({
  currentUser,
  strings,
  onRequireAuth,
  onToast,
}) => {
  const isAdmin = currentUser?.role === "admin";
  const vm = useAdminViewModel(isAdmin, onToast);

  if (!isAdmin) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-lg py-gutter-xl">
        <div className="p-gutter-xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-light-primary dark:text-dark-primary">
            admin_panel_settings
          </span>
          <h1 className={FONT_SCALE.headlineMd}>{strings.admin.title}</h1>
          <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant max-w-lg`}>
            Sign in with an Admin account (`admin@keystone.app` / `Keystone@2026`) to review Python
            screening scores, approve or flag listings, and verify owners/agents.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className={`px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
          >
            {strings.auth.signIn} as Admin
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className={FONT_SCALE.headlineLg}>{strings.admin.title}</h1>
          <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant`}>
            {strings.admin.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap gap-gutter-xs">
          {(["overview", "moderation", "users", "audit"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => vm.setActiveTab(tab)}
              className={`px-gutter-md py-gutter-sm rounded-full border ${FONT_SCALE.labelMd} ${
                vm.activeTab === tab
                  ? "bg-light-primary text-light-on-primary border-light-primary"
                  : "bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant"
              }`}
            >
              {strings.admin[`${tab}Tab`]}
            </button>
          ))}
        </div>
      </div>

      {vm.kpis && (
        <section className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm">
          {[
            { label: "Total Listings", value: vm.kpis.totalProperties },
            { label: "Approved", value: vm.kpis.approvedCount },
            { label: "Under Screening", value: vm.kpis.screeningCount },
            { label: "Flagged", value: vm.kpis.flaggedCount },
            { label: "Verified Listers", value: vm.kpis.verifiedListers },
            { label: "Inquiries + Tours", value: vm.kpis.totalInquiries + vm.kpis.totalTours },
          ].map((kpi) => (
            <div
              key={kpi.label}
              className="p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant"
            >
              <p className={`${FONT_SCALE.labelSm} text-light-on-surface-variant uppercase`}>
                {kpi.label}
              </p>
              <p className={`${FONT_SCALE.headlineMd} text-light-primary dark:text-dark-primary tabular-nums mt-gutter-xs`}>
                {kpi.value}
              </p>
            </div>
          ))}
        </section>
      )}

      {vm.activeTab === "overview" && (
        <section className="p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant">
          <h2 className={`${FONT_SCALE.titleLg} mb-gutter-sm`}>
            Python + MongoDB Live Marketplace Telemetry
          </h2>
          <pre className="p-gutter-md rounded-md bg-light-surface-container-low dark:bg-dark-surface-container text-body-sm font-mono overflow-x-auto">
            {JSON.stringify(vm.pythonAnalytics ?? vm.kpis, null, 2)}
          </pre>
        </section>
      )}

      {vm.activeTab === "moderation" && (
        <section className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap gap-gutter-xs">
            {["all", "under-screening", "flagged", "approved", "rejected"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => vm.setStatusFilter(st)}
                className={`px-gutter-md py-gutter-xs rounded-full border ${FONT_SCALE.labelMd} capitalize ${
                  vm.statusFilter === st
                    ? "bg-light-secondary text-light-on-secondary border-light-secondary"
                    : "border-light-outline-variant"
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            {vm.properties.map((prop) => (
              <div
                key={prop.id}
                className="p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
              >
                <div className="flex flex-col gap-gutter-xs min-w-0">
                  <div className="flex flex-wrap items-center gap-gutter-sm">
                    <span className={`px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container ${FONT_SCALE.labelSm} uppercase`}>
                      {prop.moderationStatus}
                    </span>
                    <span className={`${FONT_SCALE.monoMd} text-light-primary dark:text-dark-primary`}>
                      Python Score: {prop.screeningScore}/100
                    </span>
                    {prop.isVerified && (
                      <span className={`px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success ${FONT_SCALE.labelSm}`}>
                        {strings.admin.verifyToggle}
                      </span>
                    )}
                    {prop.isFeatured && (
                      <span className={`px-gutter-sm py-gutter-xs rounded-full bg-light-secondary text-light-on-secondary ${FONT_SCALE.labelSm}`}>
                        {strings.admin.featureToggle}
                      </span>
                    )}
                  </div>
                  <h3 className={FONT_SCALE.titleMd}>{prop.title}</h3>
                  <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant`}>
                    {formatPropertyPrice(prop.price, prop.mode, prop.currency)} · {prop.locality},{" "}
                    {prop.city} · Listed by {prop.listerName} ({prop.listerRole})
                  </p>
                  {prop.screeningFlags.length > 0 && (
                    <div className="flex flex-wrap gap-gutter-xs mt-gutter-xs">
                      {prop.screeningFlags.map((flag, i) => (
                        <span
                          key={`${prop.id}-flag-${i}`}
                          className="px-gutter-sm py-gutter-xs rounded-sm bg-light-error-container text-light-on-error-container text-body-sm"
                        >
                          {flag.code}: {flag.message}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-gutter-xs shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      void vm.moderateProperty(prop.id, "approved", { isVerified: true })
                    }
                    className={`px-gutter-sm py-gutter-xs rounded-md bg-success text-on-success ${FONT_SCALE.labelMd}`}
                  >
                    {strings.admin.approveBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      void vm.moderateProperty(prop.id, prop.moderationStatus, {
                        isFeatured: !prop.isFeatured,
                      })
                    }
                    className={`px-gutter-sm py-gutter-xs rounded-md border border-light-outline-variant ${FONT_SCALE.labelMd}`}
                  >
                    {prop.isFeatured ? "Unfeature" : strings.admin.featureToggle}
                  </button>
                  <button
                    type="button"
                    onClick={() => void vm.moderateProperty(prop.id, "flagged")}
                    className={`px-gutter-sm py-gutter-xs rounded-md bg-warning text-on-warning ${FONT_SCALE.labelMd}`}
                  >
                    {strings.admin.flagBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => void vm.moderateProperty(prop.id, "rejected")}
                    className={`px-gutter-sm py-gutter-xs rounded-md bg-light-error text-light-on-error ${FONT_SCALE.labelMd}`}
                  >
                    {strings.admin.rejectBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {vm.activeTab === "users" && (
        <section className="flex flex-col gap-gutter-sm">
          {vm.users.map((u) => (
            <div
              key={u.id}
              className="p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex items-center justify-between gap-gutter-md"
            >
              <div>
                <h3 className={FONT_SCALE.titleMd}>{u.name}</h3>
                <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant`}>
                  {u.email} · {u.phone} · Role: <strong className="uppercase">{u.role}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => void vm.toggleUserVerification(u.id, !u.isVerified)}
                className={`px-gutter-md py-gutter-xs rounded-full ${FONT_SCALE.labelMd} ${
                  u.isVerified
                    ? "bg-success text-on-success"
                    : "border border-light-outline-variant"
                }`}
              >
                {u.isVerified ? "Verified Lister" : "Verify Account"}
              </button>
            </div>
          ))}
        </section>
      )}

      {vm.activeTab === "audit" && (
        <section className="flex flex-col gap-gutter-xs">
          {vm.auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex justify-between gap-gutter-md"
            >
              <div>
                <p className={FONT_SCALE.labelLg}>
                  {log.action} · <span className="text-light-on-surface-variant">{log.actorName}</span>
                </p>
                <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant`}>
                  Target: {log.targetType} ({log.targetId})
                </p>
              </div>
              <span className={`${FONT_SCALE.monoMd} text-light-on-surface-variant`}>
                {new Date(log.createdAt).toLocaleString()}
              </span>
            </div>
          ))}
        </section>
      )}
    </main>
  );
};
