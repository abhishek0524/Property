import React from "react";
import { PropertyCard } from "../components/PropertyCard";
import { FONT_SCALE } from "../fonts/fonts";
import type { UserModel } from "../models/UserModel";
import type { AppStrings } from "../strings";
import { useDashboardViewModel } from "../viewmodels/useDashboardViewModel";

interface DashboardViewProps {
  currentUser: UserModel | null;
  strings: AppStrings;
  onRequireAuth: () => void;
  onOpenDetail: (id: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  currentUser,
  strings,
  onRequireAuth,
  onOpenDetail,
  onToggleFavorite,
}) => {
  const vm = useDashboardViewModel(currentUser);

  if (!currentUser) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-lg py-gutter-xl">
        <div className="p-gutter-xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-light-primary">
            bookmarks
          </span>
          <h1 className={FONT_SCALE.headlineMd}>{strings.dashboard.title}</h1>
          <p className={FONT_SCALE.bodyMd}>
            Sign in to access synced saved homes, posted listings, buyer leads, and scheduled tours.
          </p>
          <button
            type="button"
            onClick={onRequireAuth}
            className={`px-gutter-lg py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
          >
            {strings.auth.signIn}
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h1 className={FONT_SCALE.headlineLg}>{strings.dashboard.title}</h1>
          <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant`}>
            {currentUser.name} · <span className="capitalize">{currentUser.role}</span>
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-xs">
          {[
            { id: "saved" as const, label: `${strings.dashboard.savedTab} (${vm.savedHomes.length})` },
            { id: "listings" as const, label: `${strings.dashboard.listingsTab} (${vm.myListings.length})` },
            { id: "inquiries" as const, label: `${strings.dashboard.inquiriesTab} (${vm.inquiries.length})` },
            { id: "tours" as const, label: `${strings.dashboard.toursTab} (${vm.tours.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => vm.setActiveTab(t.id)}
              className={`px-gutter-md py-gutter-sm rounded-full ${FONT_SCALE.labelMd} border ${
                vm.activeTab === t.id
                  ? "bg-light-primary text-light-on-primary border-light-primary"
                  : "bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {vm.activeTab === "saved" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {vm.savedHomes.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              strings={strings}
              onToggleFavorite={(id) => {
                onToggleFavorite(id);
                void vm.refresh();
              }}
              onSelectProperty={onOpenDetail}
            />
          ))}
        </div>
      )}

      {vm.activeTab === "listings" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-md">
          {vm.myListings.map((prop) => (
            <div key={prop.id} className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between px-gutter-xs">
                <span className={`${FONT_SCALE.labelSm} uppercase text-light-secondary`}>
                  {prop.moderationStatus}
                </span>
                <span className={`${FONT_SCALE.monoMd} text-light-on-surface-variant`}>
                  Score {prop.screeningScore}/100
                </span>
              </div>
              <PropertyCard
                property={prop}
                strings={strings}
                onToggleFavorite={onToggleFavorite}
                onSelectProperty={onOpenDetail}
              />
            </div>
          ))}
        </div>
      )}

      {vm.activeTab === "inquiries" && (
        <div className="flex flex-col gap-gutter-sm">
          {vm.inquiries.map((inq) => (
            <div
              key={inq.id}
              className="p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-wrap justify-between gap-gutter-md"
            >
              <div>
                <h3 className={FONT_SCALE.titleMd}>{inq.propertyTitle}</h3>
                <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant`}>{inq.message}</p>
                <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant mt-gutter-xs`}>
                  {inq.name} · {inq.phone} · {inq.email} ({inq.sourcePlatform})
                </p>
              </div>
              <span className={`self-start px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container ${FONT_SCALE.labelMd} uppercase`}>
                {inq.status}
              </span>
            </div>
          ))}
        </div>
      )}

      {vm.activeTab === "tours" && (
        <div className="flex flex-col gap-gutter-sm">
          {vm.tours.map((tour) => (
            <div
              key={tour.id}
              className="p-gutter-md rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-wrap justify-between gap-gutter-md"
            >
              <div>
                <h3 className={FONT_SCALE.titleMd}>{tour.propertyTitle}</h3>
                <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant`}>
                  {tour.scheduledDate} at {tour.timeSlot} ({tour.tourMode}) · Visitor: {tour.visitorName}
                </p>
              </div>
              <span className={`self-start px-gutter-sm py-gutter-xs rounded-full bg-light-primary text-light-on-primary ${FONT_SCALE.labelMd} uppercase`}>
                {tour.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};
