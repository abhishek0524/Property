import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import { formatArea, formatPropertyPrice } from "../languages/languages";
import type { PropertyModel } from "../models/PropertyModel";
import type { AppStrings } from "../strings";

interface PropertyCardProps {
  property: PropertyModel;
  strings: AppStrings;
  highlighted?: boolean;
  onToggleFavorite: (id: string) => void;
  onSelectProperty: (id: string) => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  strings,
  highlighted = false,
  onToggleFavorite,
  onSelectProperty,
}) => {
  const isRentMode =
    property.mode === "rent" || property.mode === "commercial_lease" || property.mode === "pg";

  const modeLabel = strings.badges[property.mode] ?? property.mode;
  const listerBadge =
    property.listerRole === "owner"
      ? strings.badges.directOwner
      : property.listerRole === "builder"
        ? strings.badges.verifiedBuilder
        : strings.badges.verifiedAgent;

  const specsParts: string[] = [];
  if (property.bedrooms > 0) specsParts.push(`${property.bedrooms} bd`);
  if (property.bathrooms > 0) specsParts.push(`${property.bathrooms} ba`);
  specsParts.push(formatArea(property.areaSqFt));

  return (
    <article
      onClick={() => onSelectProperty(property.id)}
      className={`cursor-pointer h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low rounded-lg border overflow-hidden flex flex-col transition-colors duration-state-change ${
        highlighted
          ? "border-light-primary dark:border-dark-primary ring-2 ring-light-primary/25"
          : "border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary"
      }`}
    >
      <div className="relative h-48 bg-light-surface-container dark:bg-dark-surface-container overflow-hidden">
        <img
          src={
            property.photos[0] ??
            "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80"
          }
          alt={property.title}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-gutter-sm left-gutter-sm flex items-center gap-gutter-xs">
          <span
            className={`px-gutter-sm py-gutter-xs rounded-full ${FONT_SCALE.labelSm} ${
              isRentMode
                ? "bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary"
                : "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
            }`}
          >
            {modeLabel}
          </span>
          {property.reraApproved && (
            <span
              className={`px-gutter-sm py-gutter-xs rounded-full bg-success text-on-success ${FONT_SCALE.labelSm}`}
            >
              {strings.badges.rera}
            </span>
          )}
        </div>

        <button
          type="button"
          aria-label={`Save ${property.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite(property.id);
          }}
          className={`absolute top-gutter-sm right-gutter-sm w-9 h-9 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low inline-flex items-center justify-center border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low transition-colors duration-state-change ${
            property.isFavorite
              ? "text-light-secondary dark:text-dark-secondary"
              : "text-light-on-surface dark:text-dark-on-surface"
          }`}
        >
          <span
            className="material-symbols-outlined text-title-md"
            style={{ fontVariationSettings: property.isFavorite ? "'FILL' 1" : "'FILL' 0" }}
            aria-hidden="true"
          >
            favorite
          </span>
        </button>
      </div>

      <div className="p-gutter-md flex flex-col gap-gutter-xs flex-1 justify-between">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h2 className={`${FONT_SCALE.titleLg} text-light-on-surface dark:text-dark-on-surface tabular-nums`}>
              {formatPropertyPrice(property.price, property.mode, property.currency)}
            </h2>
            <span
              className={`${FONT_SCALE.labelMd} ${
                property.listerRole === "owner"
                  ? "text-light-secondary dark:text-dark-secondary"
                  : "text-light-primary dark:text-dark-primary"
              }`}
            >
              {listerBadge}
            </span>
          </div>
          <p className={`${FONT_SCALE.bodyMd} text-light-on-surface dark:text-dark-on-surface line-clamp-1`}>
            {property.title}
          </p>
          <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums`}>
            {specsParts.join(" · ")}
          </p>
        </div>

        <div className="pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between gap-gutter-sm">
          <span className={`${FONT_SCALE.bodySm} text-light-on-surface-variant dark:text-dark-on-surface-variant truncate`}>
            {property.badgeNote ?? `${property.locality}, ${property.city}`}
          </span>
          <span className={`${FONT_SCALE.labelMd} text-light-primary dark:text-dark-primary shrink-0`}>
            {strings.discovery.viewDetails}
          </span>
        </div>
      </div>
    </article>
  );
};
