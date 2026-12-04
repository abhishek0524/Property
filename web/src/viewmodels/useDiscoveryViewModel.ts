import { useCallback, useEffect, useMemo, useState } from "react";
import {
  INITIAL_DISCOVERY_FILTERS,
  type DiscoveryFilterState,
  type QuickChipFilter,
  type SortOrder,
} from "../models/FilterModel";
import type { PropertyModel } from "../models/PropertyModel";
import { PropertyService } from "../services/PropertyService";

export function useDiscoveryViewModel(
  isAuthenticated: boolean,
  onRequireAuth: () => void,
  onToast: (msg: string, type?: "success" | "error" | "info") => void,
) {
  const [filters, setFilters] = useState<DiscoveryFilterState>(INITIAL_DISCOVERY_FILTERS);
  const [activeChip, setActiveChip] = useState<QuickChipFilter>("all");
  const [properties, setProperties] = useState<PropertyModel[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [moreFiltersOpen, setMoreFiltersOpen] = useState(false);
  const [selectedPinPropertyId, setSelectedPinPropertyId] = useState<string | null>(null);
  const [activePropertyId, setActivePropertyId] = useState<string | null>(null);
  const [localSavedIds, setLocalSavedIds] = useState<Set<string>>(() => {
    try {
      const raw = localStorage.getItem("keystone_guest_favorites");
      return new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      return new Set();
    }
  });

  const fetchListings = useCallback(async (nextFilters: DiscoveryFilterState) => {
    setLoading(true);
    setError(null);
    try {
      const res = await PropertyService.searchProperties(nextFilters, 1, 24);
      setProperties(res.items);
      setTotalCount(res.pagination?.total ?? res.items.length);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load properties");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchListings(filters);
  }, [filters, fetchListings]);

  const displayedProperties = useMemo(
    () =>
      properties.map((p) => ({
        ...p,
        isFavorite: isAuthenticated ? p.isFavorite : localSavedIds.has(p.id),
      })),
    [properties, isAuthenticated, localSavedIds],
  );

  const selectedPinProperty = useMemo(
    () => displayedProperties.find((p) => p.id === selectedPinPropertyId) ?? null,
    [displayedProperties, selectedPinPropertyId],
  );

  const applyChip = useCallback((chip: QuickChipFilter) => {
    setActiveChip(chip);
    setFilters((prev) => ({
      ...prev,
      mode:
        chip === "sale"
          ? "sale"
          : chip === "rent"
            ? "rent"
            : chip === "new_launch"
              ? "new_launch"
              : "all",
      listerRole: chip === "owner" ? "owner" : "all",
      verifiedOnly: chip === "verified",
      reraOnly: chip === "rera",
    }));
  }, []);

  const selectNavMode = useCallback((mode: string, propertyType = "all") => {
    if (mode === "sale" || mode === "rent" || mode === "new_launch") {
      setActiveChip(mode);
    } else {
      setActiveChip("all");
    }
    setFilters((prev) => ({
      ...prev,
      mode,
      propertyType,
      listerRole: "all",
      verifiedOnly: false,
      reraOnly: false,
    }));
  }, []);

  const updateSearchQuery = useCallback((q: string) => {
    setFilters((prev) => ({ ...prev, q }));
  }, []);

  const updateSort = useCallback((sort: SortOrder) => {
    setFilters((prev) => ({ ...prev, sort }));
  }, []);

  const updateAdvancedFilters = useCallback((patch: Partial<DiscoveryFilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  }, []);

  const resetFilters = useCallback(() => {
    setActiveChip("all");
    setFilters(INITIAL_DISCOVERY_FILTERS);
    setSelectedPinPropertyId(null);
  }, []);

  const toggleFavorite = useCallback(
    async (propertyId: string) => {
      if (!isAuthenticated) {
        setLocalSavedIds((prev) => {
          const next = new Set(prev);
          if (next.has(propertyId)) {
            next.delete(propertyId);
            onToast("Removed from saved homes", "info");
          } else {
            next.add(propertyId);
            onToast("Saved locally — sign in to sync across web & mobile", "success");
          }
          localStorage.setItem("keystone_guest_favorites", JSON.stringify([...next]));
          return next;
        });
        return;
      }

      try {
        const result = await PropertyService.toggleFavorite(propertyId);
        setProperties((prev) =>
          prev.map((item) =>
            item.id === propertyId ? { ...item, isFavorite: result.isFavorite } : item,
          ),
        );
        onToast(
          result.isFavorite ? "Saved to your Keystone account" : "Removed from saved homes",
          "success",
        );
      } catch (err) {
        if (err instanceof Error && err.message.includes("Bearer")) {
          onRequireAuth();
        } else {
          onToast("Could not update favorite", "error");
        }
      }
    },
    [isAuthenticated, onRequireAuth, onToast],
  );

  const savedCount = useMemo(
    () => displayedProperties.filter((p) => p.isFavorite).length,
    [displayedProperties],
  );

  return {
    filters,
    activeChip,
    properties: displayedProperties,
    totalCount,
    loading,
    error,
    moreFiltersOpen,
    setMoreFiltersOpen,
    selectedPinProperty,
    selectedPinPropertyId,
    setSelectedPinPropertyId,
    activePropertyId,
    setActivePropertyId,
    savedCount,
    applyChip,
    selectNavMode,
    updateSearchQuery,
    updateSort,
    updateAdvancedFilters,
    resetFilters,
    toggleFavorite,
    refresh: () => fetchListings(filters),
  };
}
