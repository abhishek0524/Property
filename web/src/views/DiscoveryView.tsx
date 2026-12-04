import React from "react";
import { ArchitecturalMapPanel } from "../components/ArchitecturalMapPanel";
import { MoreFiltersDrawer } from "../components/MoreFiltersDrawer";
import { PropertyCard } from "../components/PropertyCard";
import { SearchFilterBar } from "../components/SearchFilterBar";
import { FONT_SCALE } from "../fonts/fonts";
import type { SortOrder } from "../models/FilterModel";
import type { AppStrings } from "../strings";
import type { useDiscoveryViewModel } from "../viewmodels/useDiscoveryViewModel";

interface DiscoveryViewProps {
  vm: ReturnType<typeof useDiscoveryViewModel>;
  strings: AppStrings;
}

export const DiscoveryView: React.FC<DiscoveryViewProps> = ({ vm, strings }) => {
  const headingCity = vm.filters.q.trim() || strings.discovery.allMarkets;

  return (
    <>
      <SearchFilterBar
        strings={strings}
        searchQuery={vm.filters.q}
        onSearchChange={vm.updateSearchQuery}
        activeChip={vm.activeChip}
        onSelectChip={vm.applyChip}
        onOpenMoreFilters={() => vm.setMoreFiltersOpen(true)}
        onResetFilters={vm.resetFilters}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-gutter-lg py-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
          <section className="lg:col-span-7 flex flex-col gap-gutter-md" aria-label="Property listings">
            <div className="flex flex-wrap items-baseline justify-between gap-gutter-sm">
              <div>
                <h1 className={`${FONT_SCALE.headlineLg} text-light-on-surface dark:text-dark-on-surface text-balance`}>
                  {strings.discovery.headingPrefix} {headingCity}
                </h1>
                <p
                  id="results-count"
                  className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums`}
                >
                  {vm.totalCount} {strings.discovery.verifiedSuffix}
                </p>
              </div>

              <div className="flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <label htmlFor="sort-select" className={FONT_SCALE.labelMd}>
                  {strings.search.sortLabel}
                </label>
                <select
                  id="sort-select"
                  value={vm.filters.sort}
                  onChange={(e) => vm.updateSort(e.target.value as SortOrder)}
                  className={`bg-transparent border-0 ${FONT_SCALE.labelMd} text-light-on-surface dark:text-dark-on-surface focus:ring-0 cursor-pointer`}
                >
                  <option value="recommended">{strings.search.sortOptions.recommended}</option>
                  <option value="newest">{strings.search.sortOptions.newest}</option>
                  <option value="price_asc">{strings.search.sortOptions.price_asc}</option>
                  <option value="price_desc">{strings.search.sortOptions.price_desc}</option>
                  <option value="area_desc">{strings.search.sortOptions.area_desc}</option>
                </select>
              </div>
            </div>

            {vm.error && (
              <div className="p-gutter-md rounded-lg bg-light-error-container text-light-on-error-container">
                {vm.error}
              </div>
            )}

            {vm.loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                {[1, 2, 3, 4].map((skeleton) => (
                  <div
                    key={skeleton}
                    className="h-72 rounded-lg bg-light-surface-container dark:bg-dark-surface-container animate-pulse border border-light-outline-variant"
                  />
                ))}
              </div>
            ) : vm.properties.length === 0 ? (
              <div className="p-gutter-xl rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-headline-lg text-light-outline">
                  home_work
                </span>
                <h2 className={FONT_SCALE.titleLg}>{strings.discovery.noResultsTitle}</h2>
                <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant max-w-md`}>
                  {strings.discovery.noResultsSubtitle}
                </p>
                <button
                  type="button"
                  onClick={vm.resetFilters}
                  className={`mt-gutter-xs px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
                >
                  {strings.search.clearFilters}
                </button>
              </div>
            ) : (
              <div id="listing-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
                {vm.properties.map((property) => (
                  <PropertyCard
                    key={property.id}
                    property={property}
                    strings={strings}
                    highlighted={vm.selectedPinPropertyId === property.id}
                    onToggleFavorite={vm.toggleFavorite}
                    onSelectProperty={(id) => vm.setActivePropertyId(id)}
                  />
                ))}
              </div>
            )}
          </section>

          <ArchitecturalMapPanel
            properties={vm.properties}
            selectedProperty={vm.selectedPinProperty}
            strings={strings}
            onSelectPin={(id) => vm.setSelectedPinPropertyId(id)}
            onOpenDetail={(id) => vm.setActivePropertyId(id)}
          />
        </div>
      </main>

      <MoreFiltersDrawer
        open={vm.moreFiltersOpen}
        filters={vm.filters}
        strings={strings}
        onUpdate={vm.updateAdvancedFilters}
        onReset={vm.resetFilters}
        onClose={() => vm.setMoreFiltersOpen(false)}
      />
    </>
  );
};
