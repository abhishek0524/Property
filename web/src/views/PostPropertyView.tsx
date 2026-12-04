import React from "react";
import { FONT_SCALE } from "../fonts/fonts";
import type { PropertyMode, PropertyType } from "../models/PropertyModel";
import type { UserModel } from "../models/UserModel";
import type { AppStrings } from "../strings";
import { usePostListingViewModel } from "../viewmodels/usePostListingViewModel";

interface PostPropertyViewProps {
  currentUser: UserModel | null;
  strings: AppStrings;
  onRequireAuth: () => void;
  onToast: (msg: string, type?: "success" | "error" | "info") => void;
  onListingCreated: () => void;
}

const AMENITY_OPTIONS = [
  "Lift",
  "Power Backup",
  "24x7 Security",
  "EV Charger",
  "Gym",
  "Swimming Pool",
  "Garden Terrace",
  "Clubhouse",
  "Bike Storage",
  "Private Courtyard",
];

export const PostPropertyView: React.FC<PostPropertyViewProps> = ({
  currentUser,
  strings,
  onRequireAuth,
  onToast,
  onListingCreated,
}) => {
  const vm = usePostListingViewModel(onToast, onListingCreated);

  if (!currentUser) {
    return (
      <main className="flex-1 max-w-3xl w-full mx-auto px-gutter-lg py-gutter-xl">
        <div className="p-gutter-xl rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-display-lg text-light-primary dark:text-dark-primary">
            add_home_work
          </span>
          <h1 className={FONT_SCALE.headlineMd}>{strings.postListing.title}</h1>
          <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant max-w-lg`}>
            {strings.postListing.authRequired}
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
    <main className="flex-1 max-w-4xl w-full mx-auto px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg">
      <div>
        <h1 className={FONT_SCALE.headlineLg}>{strings.postListing.title}</h1>
        <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant`}>
          {strings.postListing.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-gutter-sm">
        {[
          { n: 1 as const, label: strings.postListing.step1 },
          { n: 2 as const, label: strings.postListing.step2 },
          { n: 3 as const, label: strings.postListing.step3 },
        ].map((s) => (
          <button
            key={s.n}
            type="button"
            onClick={() => vm.setStep(s.n)}
            className={`p-gutter-sm rounded-md border text-left ${FONT_SCALE.labelMd} ${
              vm.step === s.n
                ? "bg-light-primary text-light-on-primary border-light-primary"
                : "bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {vm.submissionResult ? (
        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <h2 className={FONT_SCALE.headlineSm}>Listing Submitted for Moderation</h2>
            <span className="px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-mono text-mono-md">
              Score: {vm.submissionResult.screening.qualityScore}/100
            </span>
          </div>
          <p className={FONT_SCALE.bodyMd}>
            <strong>{vm.submissionResult.property.title}</strong> is now in{" "}
            <strong className="uppercase">{vm.submissionResult.property.moderationStatus}</strong>{" "}
            status in MongoDB. An admin can approve and feature it from the Admin Console.
          </p>
          <button
            type="button"
            onClick={vm.resetWizard}
            className={`self-start px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
          >
            Post Another Listing
          </button>
        </div>
      ) : (
        <div className="p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant flex flex-col gap-gutter-md">
          {vm.step === 1 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Listing Title</label>
                <input
                  type="text"
                  placeholder="e.g. 512 Laurelhurst Courtyard Residence"
                  value={vm.draft.title}
                  onChange={(e) => vm.updateField("title", e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Transaction Mode</label>
                <select
                  value={vm.draft.mode}
                  onChange={(e) => vm.updateField("mode", e.target.value as PropertyMode)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                >
                  <option value="sale">Sell (For Sale)</option>
                  <option value="rent">List for Rent</option>
                  <option value="new_launch">New Launch Project</option>
                  <option value="commercial_buy">Commercial Sale</option>
                  <option value="commercial_lease">Commercial Lease</option>
                  <option value="pg">PG / Co-living</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Property Type</label>
                <select
                  value={vm.draft.propertyType}
                  onChange={(e) => vm.updateField("propertyType", e.target.value as PropertyType)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                >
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
                <label className={FONT_SCALE.labelMd}>City</label>
                <input
                  type="text"
                  value={vm.draft.city}
                  onChange={(e) => vm.updateField("city", e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Locality / Neighborhood</label>
                <input
                  type="text"
                  value={vm.draft.locality}
                  onChange={(e) => vm.updateField("locality", e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="md:col-span-2 flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Street Address</label>
                <input
                  type="text"
                  placeholder="Street number and building name"
                  value={vm.draft.addressLine}
                  onChange={(e) => vm.updateField("addressLine", e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>
            </div>
          )}

          {vm.step === 2 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Price / Monthly Rent</label>
                <input
                  type="number"
                  value={vm.draft.price}
                  onChange={(e) => vm.updateField("price", Number(e.target.value))}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Area (sq ft)</label>
                <input
                  type="number"
                  value={vm.draft.areaSqFt}
                  onChange={(e) => vm.updateField("areaSqFt", Number(e.target.value))}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Bedrooms (BHK)</label>
                <input
                  type="number"
                  value={vm.draft.bedrooms}
                  onChange={(e) => vm.updateField("bedrooms", Number(e.target.value))}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Bathrooms</label>
                <input
                  type="number"
                  step="0.5"
                  value={vm.draft.bathrooms}
                  onChange={(e) => vm.updateField("bathrooms", Number(e.target.value))}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Furnishing</label>
                <select
                  value={vm.draft.furnishing}
                  onChange={(e) =>
                    vm.updateField(
                      "furnishing",
                      e.target.value as "furnished" | "semi-furnished" | "unfurnished",
                    )
                  }
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                >
                  <option value="furnished">Furnished</option>
                  <option value="semi-furnished">Semi-Furnished</option>
                  <option value="unfurnished">Unfurnished</option>
                </select>
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Construction Status</label>
                <select
                  value={vm.draft.constructionStatus}
                  onChange={(e) =>
                    vm.updateField(
                      "constructionStatus",
                      e.target.value as "ready-to-move" | "under-construction" | "new-launch",
                    )
                  }
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                >
                  <option value="ready-to-move">Ready to Move</option>
                  <option value="under-construction">Under Construction</option>
                  <option value="new-launch">New Launch</option>
                </select>
              </div>

              <div className="md:col-span-3 flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Architectural Description</label>
                <textarea
                  rows={4}
                  placeholder="Describe natural light, materials, transit proximity, and verified terms..."
                  value={vm.draft.description}
                  onChange={(e) => vm.updateField("description", e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>
            </div>
          )}

          {vm.step === 3 && (
            <div className="flex flex-col gap-gutter-md">
              <div>
                <label className={`${FONT_SCALE.labelMd} block mb-gutter-xs`}>Amenities</label>
                <div className="flex flex-wrap gap-gutter-xs">
                  {AMENITY_OPTIONS.map((amenity) => {
                    const selected = vm.draft.amenities.includes(amenity);
                    return (
                      <button
                        key={amenity}
                        type="button"
                        onClick={() => vm.toggleAmenity(amenity)}
                        className={`px-gutter-md py-gutter-xs rounded-full border ${FONT_SCALE.labelMd} ${
                          selected
                            ? "bg-light-primary text-light-on-primary border-light-primary"
                            : "border-light-outline-variant"
                        }`}
                      >
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="inline-flex items-center gap-gutter-sm">
                  <input
                    type="checkbox"
                    checked={vm.draft.reraApproved}
                    onChange={(e) => vm.updateField("reraApproved", e.target.checked)}
                  />
                  <span className={FONT_SCALE.bodyMd}>RERA Approved</span>
                </label>

                <input
                  type="text"
                  placeholder="RERA Registration ID (optional)"
                  value={vm.draft.reraId ?? ""}
                  onChange={(e) => vm.updateField("reraId", e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container px-gutter-sm py-gutter-sm"
                />
              </div>

              <div className="flex flex-col gap-gutter-xs">
                <label className={FONT_SCALE.labelMd}>Upload Photos (Multipart API)</label>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => void vm.uploadPhotos(e.target.files)}
                  className="text-body-sm"
                />
                {vm.uploadingPhotos && <span className={FONT_SCALE.bodySm}>Uploading photos...</span>}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-gutter-md border-t border-light-outline-variant">
            <button
              type="button"
              disabled={vm.step === 1}
              onClick={() => vm.setStep((vm.step - 1) as 1 | 2 | 3)}
              className={`px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant ${FONT_SCALE.labelLg} disabled:opacity-40`}
            >
              {strings.postListing.prevStep}
            </button>

            {vm.step < 3 ? (
              <button
                type="button"
                onClick={() => vm.setStep((vm.step + 1) as 1 | 2 | 3)}
                className={`px-gutter-md py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
              >
                {strings.postListing.nextStep}
              </button>
            ) : (
              <button
                type="button"
                disabled={vm.submitting}
                onClick={() => void vm.submitListing()}
                className={`px-gutter-lg py-gutter-sm rounded-md bg-light-secondary text-light-on-secondary ${FONT_SCALE.labelLg}`}
              >
                {vm.submitting ? "Screening & Saving..." : strings.postListing.submitButton}
              </button>
            )}
          </div>
        </div>
      )}
    </main>
  );
};
