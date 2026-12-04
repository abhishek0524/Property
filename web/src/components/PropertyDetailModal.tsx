import React, { useState } from "react";
import { FONT_SCALE } from "../fonts/fonts";
import { formatArea, formatPropertyPrice } from "../languages/languages";
import type { UserModel } from "../models/UserModel";
import type { AppStrings } from "../strings";
import { usePropertyDetailViewModel } from "../viewmodels/usePropertyDetailViewModel";

interface PropertyDetailModalProps {
  propertyId: string | null;
  currentUser: UserModel | null;
  strings: AppStrings;
  onClose: () => void;
  onRequireAuth: () => void;
  onToggleFavorite: (id: string) => void;
  onToast: (msg: string, type?: "success" | "error" | "info") => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  propertyId,
  currentUser,
  strings,
  onClose,
  onRequireAuth,
  onToggleFavorite,
  onToast,
}) => {
  const vm = usePropertyDetailViewModel(propertyId, currentUser, onRequireAuth, onToast);
  const [actionTab, setActionTab] = useState<"inquiry" | "tour">("inquiry");

  if (!propertyId) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-gutter-md"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
        <div className="sticky top-0 z-10 flex items-center justify-between px-gutter-lg py-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
          <div className="min-w-0">
            <h2 className={`${FONT_SCALE.headlineSm} text-light-on-surface dark:text-dark-on-surface truncate`}>
              {vm.property?.title ?? strings.discovery.loading}
            </h2>
            {vm.property && (
              <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant dark:text-dark-on-surface-variant`}>
                {vm.property.addressLine} · {vm.property.locality}, {vm.property.city}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.detail.close}
            className="w-9 h-9 rounded-full inline-flex items-center justify-center border border-light-outline-variant hover:bg-light-surface-container"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {vm.loading || !vm.property ? (
          <div className="p-gutter-xl text-center">{strings.discovery.loading}</div>
        ) : (
          <div className="p-gutter-lg flex flex-col gap-gutter-lg">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
              <img
                src={vm.property.photos[0]}
                alt={vm.property.title}
                className="w-full h-64 object-cover rounded-lg border border-light-outline-variant"
              />
              <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col justify-between gap-gutter-sm">
                <div>
                  <div className="flex items-baseline justify-between">
                    <span className={`${FONT_SCALE.headlineLg} text-light-primary dark:text-dark-primary tabular-nums`}>
                      {formatPropertyPrice(vm.property.price, vm.property.mode, vm.property.currency)}
                    </span>
                    <span className={`${FONT_SCALE.monoMd} text-light-on-surface-variant`}>
                      ${vm.property.pricePerSqFt}/sq ft
                    </span>
                  </div>
                  <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant mt-gutter-xs`}>
                    {vm.property.bedrooms > 0 ? `${vm.property.bedrooms} bd · ` : ""}
                    {vm.property.bathrooms > 0 ? `${vm.property.bathrooms} ba · ` : ""}
                    {formatArea(vm.property.areaSqFt)} ({vm.property.areaType})
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-gutter-xs text-body-sm border-t border-light-outline-variant pt-gutter-sm">
                  <div>
                    <span className="text-light-on-surface-variant">Furnishing:</span>{" "}
                    <strong className="capitalize">{vm.property.furnishing}</strong>
                  </div>
                  <div>
                    <span className="text-light-on-surface-variant">Status:</span>{" "}
                    <strong className="capitalize">{vm.property.constructionStatus}</strong>
                  </div>
                  <div>
                    <span className="text-light-on-surface-variant">Lister:</span>{" "}
                    <strong>{vm.property.listerName}</strong>
                  </div>
                  <div>
                    <span className="text-light-on-surface-variant">RERA ID:</span>{" "}
                    <strong>{vm.property.reraId ?? "N/A"}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-gutter-sm pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(vm.property!.id)}
                    className={`px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant ${FONT_SCALE.labelMd} inline-flex items-center gap-gutter-xs`}
                  >
                    <span className="material-symbols-outlined text-title-md">favorite</span>
                    {vm.property.isFavorite ? strings.detail.savedHome : strings.detail.saveHome}
                  </button>
                  <button
                    type="button"
                    onClick={vm.revealContact}
                    className={`px-gutter-md py-gutter-sm rounded-md bg-light-secondary text-light-on-secondary ${FONT_SCALE.labelMd}`}
                  >
                    {vm.revealedPhone ?? strings.detail.revealPhone}
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
              <div className="md:col-span-2 flex flex-col gap-gutter-md">
                <section>
                  <h3 className={`${FONT_SCALE.titleMd} mb-gutter-xs`}>{strings.detail.overview}</h3>
                  <p className={`${FONT_SCALE.bodyMd} text-light-on-surface-variant dark:text-dark-on-surface-variant`}>
                    {vm.property.description}
                  </p>
                </section>

                <section>
                  <h3 className={`${FONT_SCALE.titleMd} mb-gutter-xs`}>{strings.detail.amenities}</h3>
                  <div className="flex flex-wrap gap-gutter-xs">
                    {vm.property.amenities.map((a) => (
                      <span
                        key={a}
                        className={`px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant ${FONT_SCALE.labelMd}`}
                      >
                        {a}
                      </span>
                    ))}
                    {vm.property.nearbyLandmarks.map((l) => (
                      <span
                        key={l}
                        className={`px-gutter-sm py-gutter-xs rounded-full bg-light-surface-variant dark:bg-dark-surface-variant ${FONT_SCALE.labelMd}`}
                      >
                        {l}
                      </span>
                    ))}
                  </div>
                </section>

                {vm.valuation && (
                  <section className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant">
                    <div className="flex items-center justify-between mb-gutter-xs">
                      <h3 className={FONT_SCALE.titleMd}>{strings.detail.valuationTitle}</h3>
                      <span className={`px-gutter-sm py-gutter-xs rounded-full bg-light-primary text-light-on-primary ${FONT_SCALE.labelSm} uppercase`}>
                        {vm.valuation.confidence} confidence
                      </span>
                    </div>
                    <p className={`${FONT_SCALE.headlineSm} text-light-primary dark:text-dark-primary tabular-nums`}>
                      ${new Intl.NumberFormat("en-US").format(Math.round(vm.valuation.estimatedValue))}
                    </p>
                    <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant mt-gutter-xs`}>
                      Range: ${new Intl.NumberFormat("en-US").format(Math.round(vm.valuation.minValue))} – $
                      {new Intl.NumberFormat("en-US").format(Math.round(vm.valuation.maxValue))} · Est. Yield{" "}
                      {vm.valuation.grossRentalYieldPct}%
                    </p>
                    <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant mt-gutter-xs`}>
                      {vm.valuation.methodology}
                    </p>
                  </section>
                )}

                {vm.emi && (
                  <section className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant">
                    <h3 className={FONT_SCALE.titleMd}>{strings.detail.emiTitle}</h3>
                    <p className={`${FONT_SCALE.headlineSm} text-light-secondary dark:text-dark-secondary tabular-nums mt-gutter-xs`}>
                      ${new Intl.NumberFormat("en-US").format(Math.round(vm.emi.monthlyEmi))}/mo
                    </p>
                    <p className={`${FONT_SCALE.bodySm} text-light-on-surface-variant`}>
                      20% down payment · 6.5% APR · 30 yrs · Est. stamp duty $
                      {new Intl.NumberFormat("en-US").format(Math.round(vm.emi.estimatedStampDuty ?? 0))}
                    </p>
                  </section>
                )}
              </div>

              <div className="bg-light-surface-container-low dark:bg-dark-surface-container rounded-lg border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
                <div className="flex gap-gutter-xs">
                  <button
                    type="button"
                    onClick={() => setActionTab("inquiry")}
                    className={`flex-1 py-gutter-xs rounded-md ${FONT_SCALE.labelMd} ${
                      actionTab === "inquiry"
                        ? "bg-light-primary text-light-on-primary"
                        : "bg-light-surface-container-lowest border border-light-outline-variant"
                    }`}
                  >
                    {strings.detail.contactLister}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActionTab("tour")}
                    className={`flex-1 py-gutter-xs rounded-md ${FONT_SCALE.labelMd} ${
                      actionTab === "tour"
                        ? "bg-light-primary text-light-on-primary"
                        : "bg-light-surface-container-lowest border border-light-outline-variant"
                    }`}
                  >
                    {strings.detail.scheduleTour}
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Your Name"
                  value={vm.inquiryName}
                  onChange={(e) => vm.setInquiryName(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                />
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={vm.inquiryPhone}
                  onChange={(e) => vm.setInquiryPhone(e.target.value)}
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                />

                {actionTab === "inquiry" ? (
                  <>
                    <input
                      type="email"
                      placeholder="Email Address"
                      value={vm.inquiryEmail}
                      onChange={(e) => vm.setInquiryEmail(e.target.value)}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                    />
                    <textarea
                      rows={3}
                      value={vm.inquiryMessage}
                      onChange={(e) => vm.setInquiryMessage(e.target.value)}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                    />
                    <button
                      type="button"
                      disabled={vm.submittingAction}
                      onClick={vm.submitInquiry}
                      className={`py-gutter-sm rounded-md bg-light-primary text-light-on-primary ${FONT_SCALE.labelLg}`}
                    >
                      {strings.detail.sendInquiry}
                    </button>
                  </>
                ) : (
                  <>
                    <input
                      type="date"
                      value={vm.tourDate}
                      onChange={(e) => vm.setTourDate(e.target.value)}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                    />
                    <select
                      value={vm.tourSlot}
                      onChange={(e) => vm.setTourSlot(e.target.value)}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                    >
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="02:30 PM">02:30 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                    </select>
                    <select
                      value={vm.tourMode}
                      onChange={(e) => vm.setTourMode(e.target.value as "in_person" | "video")}
                      className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs text-body-md"
                    >
                      <option value="in_person">In-Person Visit</option>
                      <option value="video">Live Video Tour</option>
                    </select>
                    <button
                      type="button"
                      disabled={vm.submittingAction}
                      onClick={vm.scheduleTour}
                      className={`py-gutter-sm rounded-md bg-light-secondary text-light-on-secondary ${FONT_SCALE.labelLg}`}
                    >
                      {strings.detail.submitTour}
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
