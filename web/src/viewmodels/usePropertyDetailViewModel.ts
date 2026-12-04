import { useEffect, useState } from "react";
import type { EmiResultModel, ValuationEstimateModel } from "../models/InsightsModel";
import type { PropertyModel } from "../models/PropertyModel";
import type { UserModel } from "../models/UserModel";
import { InsightsService } from "../services/InsightsService";
import { PropertyService } from "../services/PropertyService";

export function usePropertyDetailViewModel(
  propertyId: string | null,
  currentUser: UserModel | null,
  onRequireAuth: () => void,
  onToast: (msg: string, type?: "success" | "error" | "info") => void,
) {
  const [property, setProperty] = useState<PropertyModel | null>(null);
  const [valuation, setValuation] = useState<ValuationEstimateModel | null>(null);
  const [emi, setEmi] = useState<EmiResultModel | null>(null);
  const [revealedPhone, setRevealedPhone] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [inquiryName, setInquiryName] = useState(currentUser?.name ?? "");
  const [inquiryPhone, setInquiryPhone] = useState(currentUser?.phone ?? "");
  const [inquiryEmail, setInquiryEmail] = useState(currentUser?.email ?? "");
  const [inquiryMessage, setInquiryMessage] = useState(
    "I would like full architectural specs and availability details.",
  );

  const [tourDate, setTourDate] = useState("2026-12-10");
  const [tourSlot, setTourSlot] = useState("11:00 AM");
  const [tourMode, setTourMode] = useState<"in_person" | "video">("in_person");
  const [submittingAction, setSubmittingAction] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setInquiryName(currentUser.name);
      setInquiryPhone(currentUser.phone);
      setInquiryEmail(currentUser.email);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!propertyId) {
      setProperty(null);
      setValuation(null);
      setEmi(null);
      setRevealedPhone(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setRevealedPhone(null);

    PropertyService.getPropertyById(propertyId)
      .then(async (prop) => {
        if (cancelled) return;
        setProperty(prop);

        const isRent =
          prop.mode === "rent" || prop.mode === "commercial_lease" || prop.mode === "pg";
        const [valRes, emiRes] = await Promise.all([
          InsightsService.estimateValuation({
            city: prop.city,
            locality: prop.locality,
            mode: isRent ? "rent" : "sale",
            propertyType: prop.propertyType,
            areaSqFt: prop.areaSqFt,
            bedrooms: prop.bedrooms,
            furnishing: prop.furnishing,
            constructionStatus: prop.constructionStatus,
            reraApproved: prop.reraApproved,
            amenitiesCount: prop.amenities.length,
          }),
          !isRent
            ? InsightsService.calculateEmi({
                principal: Math.round(prop.price * 0.8),
                annualInterestRate: 6.5,
                tenureYears: 30,
                propertyValue: prop.price,
              })
            : Promise.resolve(null),
        ]);
        if (!cancelled) {
          setValuation(valRes);
          setEmi(emiRes);
        }
      })
      .catch(() => {
        if (!cancelled) onToast("Failed to load property details", "error");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [propertyId, onToast]);

  const revealContact = async () => {
    if (!property) return;
    if (!currentUser) {
      onRequireAuth();
      return;
    }
    try {
      const res = await PropertyService.revealPhone(property.id);
      setRevealedPhone(res.listerPhone);
    } catch {
      onToast("Unable to reveal lister phone", "error");
    }
  };

  const submitInquiry = async () => {
    if (!property) return;
    if (!inquiryName.trim() || !inquiryPhone.trim() || !inquiryEmail.trim()) {
      onToast("Please enter your name, phone, and email", "error");
      return;
    }
    setSubmittingAction(true);
    try {
      await PropertyService.submitInquiry({
        propertyId: property.id,
        name: inquiryName,
        phone: inquiryPhone,
        email: inquiryEmail,
        message: inquiryMessage,
      });
      onToast("Inquiry sent to lister", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to send inquiry", "error");
    } finally {
      setSubmittingAction(false);
    }
  };

  const scheduleTour = async () => {
    if (!property) return;
    if (!inquiryName.trim() || !inquiryPhone.trim()) {
      onToast("Please provide your name and phone number", "error");
      return;
    }
    setSubmittingAction(true);
    try {
      await PropertyService.scheduleTour({
        propertyId: property.id,
        visitorName: inquiryName,
        visitorPhone: inquiryPhone,
        scheduledDate: tourDate,
        timeSlot: tourSlot,
        tourMode,
      });
      onToast(`Tour requested for ${tourDate} at ${tourSlot}`, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Failed to schedule tour", "error");
    } finally {
      setSubmittingAction(false);
    }
  };

  return {
    property,
    valuation,
    emi,
    revealedPhone,
    loading,
    inquiryName,
    setInquiryName,
    inquiryPhone,
    setInquiryPhone,
    inquiryEmail,
    setInquiryEmail,
    inquiryMessage,
    setInquiryMessage,
    tourDate,
    setTourDate,
    tourSlot,
    setTourSlot,
    tourMode,
    setTourMode,
    submittingAction,
    revealContact,
    submitInquiry,
    scheduleTour,
  };
}
