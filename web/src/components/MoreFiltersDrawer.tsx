import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import type { DiscoveryFilterState } from "../models/FilterModel";
import type { AppStrings } from "../strings";

interface MoreFiltersDrawerProps {
  open: boolean;
  filters: DiscoveryFilterState;
  strings: AppStrings;
  onUpdate: (patch: Partial<DiscoveryFilterState>) => void;
  onReset: () => void;
  onClose: () => void;
}

export const MoreFiltersDrawer: React.FC<MoreFiltersDrawerProps> = ({
  open,
  filters,
  strings,
  onUpdate,
  onReset,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" role="dialog" aria-modal="true">
      <div className="w-full max-w-md h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-l border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg overflow-y-auto flex flex-col justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
            <h2 className={`${FONT_SCALE.headlineSm} text-light-on-surface dark:text-dark-on-surface`}>
              {strings.search.moreFilters}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={strings.detail.close}
              className="w-8 h-8 rounded-full inline-flex items-center justify-center hover:bg-light-surface-container"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className={`${FONT_SCALE.labelMd} text-light-on-surface dark:text-dark-on-surface`}>
              Property Type
            </label>
            <select
              value={filters.propertyType}
              onChange={(e) => onUpdate({ propertyType: e.target.value })}
              className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm text-body-md"
            >
              <option value="all">All Types</option>
              <option value="apartment">Flat / Apartment</option>
              <option value="builder_floor">Builder Floor / Townhome</option>
              <option value="villa">Independent House / Villa</option>
              <option value="plot">Residential Plot / Land</option>
              <option value="studio">1 RK / Studio</option>
              <option value="office">Commercial Office</option>
              <option value="shop">Retail Shop</option>
              <option value="warehouse">Warehouse</option>
              <option value="pg_room">PG / Co-living Room</option>
            </select>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className={`${FONT_SCALE.labelMd} text-light-on-surface dark:text-dark-on-surface`}>
              Bedrooms (BHK)
            </label>
            <div className="flex flex-wrap gap-gutter-xs">
              {[
                { label: "Any", val: "" },
                { label: "1 BHK", val: "1" },
                { label: "2 BHK", val: "2" },
                { label: "3 BHK", val: "3" },
                { label: "4+ BHK", val: "4" },
              ].map((b) => (
                <button
                  key={b.label}
                  type="button"
                  onClick={() => onUpdate({ bedrooms: b.val })}
                  className={`px-gutter-md py-gutter-xs rounded-full border ${FONT_SCALE.labelMd} ${
                    filters.bedrooms === b.val
                      ? "bg-light-primary text-light-on-primary border-light-primary"
                      : "border-light-outline-variant text-light-on-surface dark:text-dark-on-surface"
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <label className={`${FONT_SCALE.labelMd}`}>Min Budget</label>
              <input
                type="number"
                placeholder="e.g. 2000"
                value={filters.minPrice}
                onChange={(e) => onUpdate({ minPrice: e.target.value })}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <label className={`${FONT_SCALE.labelMd}`}>Max Budget</label>
              <input
                type="number"
                placeholder="e.g. 1000000"
                value={filters.maxPrice}
                onChange={(e) => onUpdate({ maxPrice: e.target.value })}
                className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className={`${FONT_SCALE.labelMd}`}>Minimum Area (sq ft)</label>
            <input
              type="number"
              placeholder="e.g. 1200"
              value={filters.minArea}
              onChange={(e) => onUpdate({ minArea: e.target.value })}
              className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
            />
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className={`${FONT_SCALE.labelMd}`}>Furnishing Status</label>
            <select
              value={filters.furnishing}
              onChange={(e) => onUpdate({ furnishing: e.target.value })}
              className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
            >
              <option value="all">Any</option>
              <option value="furnished">Furnished</option>
              <option value="semi-furnished">Semi-Furnished</option>
              <option value="unfurnished">Unfurnished</option>
            </select>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <label className={`${FONT_SCALE.labelMd}`}>Construction Status</label>
            <select
              value={filters.constructionStatus}
              onChange={(e) => onUpdate({ constructionStatus: e.target.value })}
              className="rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
            >
              <option value="all">Any</option>
              <option value="ready-to-move">Ready to Move</option>
              <option value="under-construction">Under Construction</option>
              <option value="new-launch">New Launch</option>
            </select>
          </div>

          <div className="flex flex-col gap-gutter-sm pt-gutter-sm">
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={filters.verifiedOnly}
                onChange={(e) => onUpdate({ verifiedOnly: e.target.checked })}
              />
              <span className={FONT_SCALE.bodyMd}>{strings.search.chips.verified} only</span>
            </label>
            <label className="inline-flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={filters.reraOnly}
                onChange={(e) => onUpdate({ reraOnly: e.target.checked })}
              />
              <span className={FONT_SCALE.bodyMd}>{strings.search.chips.rera} only</span>
            </label>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant pt-gutter-md">
          <button
            type="button"
            onClick={() => {
              onReset();
              onClose();
            }}
            className={`flex-1 py-gutter-sm rounded-md border border-light-outline-variant ${FONT_SCALE.labelLg}`}
          >
            {strings.search.clearFilters}
          </button>
          <button
            type="button"
            onClick={onClose}
            className={`flex-1 py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
          >
            Apply Filters
          </button>
        </div>
      </div>
    </div>
  );
};
