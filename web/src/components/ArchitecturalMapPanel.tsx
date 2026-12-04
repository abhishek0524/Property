import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import { formatArea, formatPropertyPrice } from "../languages/languages";
import type { PropertyModel } from "../models/PropertyModel";
import type { AppStrings } from "../strings";

interface ArchitecturalMapPanelProps {
  properties: PropertyModel[];
  selectedProperty: PropertyModel | null;
  strings: AppStrings;
  onSelectPin: (id: string) => void;
  onOpenDetail: (id: string) => void;
}

export const ArchitecturalMapPanel: React.FC<ArchitecturalMapPanelProps> = ({
  properties,
  selectedProperty,
  strings,
  onSelectPin,
  onOpenDetail,
}) => {
  return (
    <aside
      className="lg:col-span-5 lg:sticky lg:top-36 bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-lg border border-light-outline-variant dark:border-dark-outline-variant overflow-hidden flex flex-col"
      aria-label="Neighborhood map"
    >
      <div className="p-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-lg text-light-primary dark:text-dark-primary" aria-hidden="true">
            map
          </span>
          <span className={`${FONT_SCALE.titleMd} text-light-on-surface dark:text-dark-on-surface`}>
            {strings.discovery.mapTitle}
          </span>
        </div>
        <span className={`${FONT_SCALE.labelMd} text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums`}>
          {properties.length} {strings.discovery.pinsVisible}
        </span>
      </div>

      <div className="relative h-96 lg:h-[520px] bg-light-surface-variant dark:bg-dark-surface-container-high overflow-hidden p-gutter-lg">
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(to right, #C0C8C4 1px, transparent 1px), linear-gradient(to bottom, #C0C8C4 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
        <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-14 bg-light-primary-container opacity-20 rotate-12" />

        {properties.slice(0, 12).map((prop, index) => {
          const isRent =
            prop.mode === "rent" || prop.mode === "commercial_lease" || prop.mode === "pg";
          const isSelected = selectedProperty?.id === prop.id;
          const x = prop.mapPosition?.xPct ?? 20 + ((index * 17) % 64);
          const y = prop.mapPosition?.yPct ?? 16 + ((index * 21) % 66);

          return (
            <button
              key={prop.id}
              type="button"
              onClick={() => onSelectPin(prop.id)}
              style={{ left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)" }}
              className={`absolute px-gutter-sm py-gutter-xs rounded-full ${FONT_SCALE.monoMd} border border-light-surface-container-lowest transition-transform duration-state-change ${
                isSelected ? "scale-110 z-20 ring-2 ring-light-primary" : "hover:scale-105 z-10"
              } ${
                isRent
                  ? "bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary"
                  : "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
              }`}
            >
              {formatPropertyPrice(prop.price, prop.mode, prop.currency, true)}
            </button>
          );
        })}

        {selectedProperty && (
          <div className="absolute top-gutter-md left-gutter-md right-gutter-md z-30 bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm flex items-center justify-between gap-gutter-sm shadow-sm">
            <div className="min-w-0">
              <p className={`${FONT_SCALE.labelLg} text-light-on-surface dark:text-dark-on-surface truncate`}>
                {selectedProperty.title}
              </p>
              <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums`}>
                {formatPropertyPrice(selectedProperty.price, selectedProperty.mode, selectedProperty.currency)} ·{" "}
                {formatArea(selectedProperty.areaSqFt)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenDetail(selectedProperty.id)}
              className={`px-gutter-sm py-gutter-xs rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary ${FONT_SCALE.labelMd} shrink-0`}
            >
              {strings.discovery.viewDetails}
            </button>
          </div>
        )}

        <div className="absolute bottom-gutter-md left-gutter-md right-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-sm flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <span className={`inline-flex items-center gap-gutter-xs ${FONT_SCALE.labelMd} text-light-on-surface dark:text-dark-on-surface`}>
              <span className="w-3 h-3 rounded-full bg-light-primary dark:bg-dark-primary" />
              {strings.badges.sale}
            </span>
            <span className={`inline-flex items-center gap-gutter-xs ${FONT_SCALE.labelMd} text-light-on-surface dark:text-dark-on-surface`}>
              <span className="w-3 h-3 rounded-full bg-light-secondary dark:bg-dark-secondary" />
              {strings.badges.rent}
            </span>
          </div>
          <span className={`${FONT_SCALE.bodySm} text-light-on-surface-variant dark:text-dark-on-surface-variant`}>
            {strings.discovery.clickPinHint}
          </span>
        </div>
      </div>
    </aside>
  );
};
