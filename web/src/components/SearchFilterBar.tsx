import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import type { QuickChipFilter } from "../models/FilterModel";
import type { AppStrings } from "../strings";

interface SearchFilterBarProps {
  strings: AppStrings;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  activeChip: QuickChipFilter;
  onSelectChip: (chip: QuickChipFilter) => void;
  onOpenMoreFilters: () => void;
  onResetFilters: () => void;
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  strings,
  searchQuery,
  onSearchChange,
  activeChip,
  onSelectChip,
  onOpenMoreFilters,
  onResetFilters,
}) => {
  const chips: Array<{ id: QuickChipFilter; label: string }> = [
    { id: "all", label: strings.search.chips.all },
    { id: "sale", label: strings.search.chips.sale },
    { id: "rent", label: strings.search.chips.rent },
    { id: "owner", label: strings.search.chips.owner },
    { id: "verified", label: strings.search.chips.verified },
    { id: "rera", label: strings.search.chips.rera },
    { id: "new_launch", label: strings.search.chips.newLaunch },
  ];

  return (
    <div className="bg-light-surface-container-low dark:bg-dark-surface-container border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-sm flex-1">
          <form
            role="search"
            onSubmit={(e) => e.preventDefault()}
            className="flex items-center w-full max-w-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-md border border-light-outline-variant dark:border-dark-outline-variant pl-gutter-md pr-gutter-xs py-gutter-xs focus-within:border-light-primary dark:focus-within:border-dark-primary focus-within:ring-1 focus-within:ring-light-primary transition-colors duration-state-change"
          >
            <span
              className="material-symbols-outlined text-title-lg text-light-on-surface-variant dark:text-dark-on-surface-variant mr-gutter-sm"
              aria-hidden="true"
            >
              location_on
            </span>
            <input
              id="search-input-web"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label={strings.search.placeholder}
              placeholder={strings.search.placeholder}
              className={`w-full bg-transparent border-0 p-0 ${FONT_SCALE.bodyMd} text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline focus:outline-none focus:ring-0`}
            />
            <button
              type="submit"
              aria-label={strings.search.searchButton}
              className="inline-flex items-center justify-center w-8 h-8 rounded-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:opacity-90 transition-opacity duration-state-change shrink-0"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                search
              </span>
            </button>
          </form>

          <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Listing filters">
            {chips.map((chip) => {
              const selected = activeChip === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectChip(chip.id)}
                  className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded-full transition-colors duration-state-change ${
                    selected
                      ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                      : "bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container"
                  }`}
                >
                  <span className={FONT_SCALE.labelMd}>{chip.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onResetFilters}
            className={`px-gutter-sm py-gutter-sm rounded-md ${FONT_SCALE.labelMd} text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface`}
          >
            {strings.search.clearFilters}
          </button>
          <button
            type="button"
            onClick={onOpenMoreFilters}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              tune
            </span>
            <span className={FONT_SCALE.labelLg}>{strings.search.moreFilters}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
