import { useCallback, useEffect, useState } from "react";
import type { PropertyModel } from "../models/PropertyModel";
import type { InquiryModel, TourModel, UserModel } from "../models/UserModel";
import { PropertyService } from "../services/PropertyService";

export type DashboardTab = "saved" | "listings" | "inquiries" | "tours";

export function useDashboardViewModel(currentUser: UserModel | null) {
  const [activeTab, setActiveTab] = useState<DashboardTab>("saved");
  const [savedHomes, setSavedHomes] = useState<PropertyModel[]>([]);
  const [myListings, setMyListings] = useState<PropertyModel[]>([]);
  const [inquiries, setInquiries] = useState<InquiryModel[]>([]);
  const [tours, setTours] = useState<TourModel[]>([]);
  const [loading, setLoading] = useState(false);

  const loadDashboard = useCallback(async () => {
    if (!currentUser) {
      setSavedHomes([]);
      setMyListings([]);
      setInquiries([]);
      setTours([]);
      return;
    }
    setLoading(true);
    try {
      const isLister =
        currentUser.role === "owner" ||
        currentUser.role === "agent" ||
        currentUser.role === "builder" ||
        currentUser.role === "admin";

      const [favRes, listingsRes, inqRes, tourRes] = await Promise.all([
        PropertyService.getFavorites(),
        isLister ? PropertyService.getMyListings() : Promise.resolve([]),
        PropertyService.getInquiries(isLister ? "received" : "sent"),
        PropertyService.getTours(isLister ? "received" : "requested"),
      ]);
      setSavedHomes(favRes.items);
      setMyListings(listingsRes);
      setInquiries(inqRes);
      setTours(tourRes);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  return {
    activeTab,
    setActiveTab,
    savedHomes,
    myListings,
    inquiries,
    tours,
    loading,
    refresh: loadDashboard,
  };
}
