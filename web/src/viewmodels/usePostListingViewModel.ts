import { useState } from "react";
import type { CreatePropertyPayload, PropertyModel } from "../models/PropertyModel";
import { PropertyService } from "../services/PropertyService";

const INITIAL_DRAFT: CreatePropertyPayload = {
  title: "",
  description: "",
  mode: "sale",
  propertyType: "apartment",
  price: 650000,
  securityDeposit: undefined,
  currency: "USD",
  priceNegotiable: false,
  areaSqFt: 1650,
  areaType: "Super Built-up",
  bedrooms: 3,
  bathrooms: 2,
  balconies: 1,
  furnishing: "semi-furnished",
  constructionStatus: "ready-to-move",
  possessionDate: "",
  facing: "East",
  parkingSpaces: 1,
  city: "Portland",
  locality: "Laurelhurst",
  addressLine: "",
  postalCode: "",
  reraApproved: false,
  reraId: "",
  amenities: ["Lift", "Power Backup", "24x7 Security"],
  nearbyLandmarks: [],
  photos: [
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80",
  ],
  badgeNote: "",
};

export function usePostListingViewModel(
  onToast: (msg: string, type?: "success" | "error" | "info") => void,
  onSuccessCreated: () => void,
) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [draft, setDraft] = useState<CreatePropertyPayload>(INITIAL_DRAFT);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);
  const [submissionResult, setSubmissionResult] = useState<{
    property: PropertyModel;
    screening: { qualityScore: number; recommendedStatus: string; flags: unknown[] };
  } | null>(null);

  const updateField = <K extends keyof CreatePropertyPayload>(
    key: K,
    value: CreatePropertyPayload[K],
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
  };

  const toggleAmenity = (amenity: string) => {
    setDraft((prev) => {
      const exists = prev.amenities.includes(amenity);
      return {
        ...prev,
        amenities: exists
          ? prev.amenities.filter((a) => a !== amenity)
          : [...prev.amenities, amenity],
      };
    });
  };

  const uploadPhotos = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingPhotos(true);
    try {
      const urls = await PropertyService.uploadImages(Array.from(files));
      setDraft((prev) => ({ ...prev, photos: [...prev.photos, ...urls] }));
      onToast(`Uploaded ${urls.length} photo(s)`, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Upload failed", "error");
    } finally {
      setUploadingPhotos(false);
    }
  };

  const submitListing = async () => {
    if (!draft.title.trim() || !draft.addressLine.trim() || !draft.city.trim()) {
      onToast("Please fill in title, city, and address", "error");
      return;
    }
    if (draft.description.trim().length < 15) {
      onToast("Please add at least 15 characters to the description", "error");
      return;
    }
    setSubmitting(true);
    try {
      const result = await PropertyService.createProperty(draft);
      setSubmissionResult(result);
      onToast(
        `Submitted! Screening score: ${result.screening.qualityScore}/100`,
        "success",
      );
      onSuccessCreated();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Submission failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const resetWizard = () => {
    setDraft(INITIAL_DRAFT);
    setStep(1);
    setSubmissionResult(null);
  };

  return {
    step,
    setStep,
    draft,
    updateField,
    toggleAmenity,
    uploadPhotos,
    uploadingPhotos,
    submitting,
    submissionResult,
    submitListing,
    resetWizard,
  };
}
