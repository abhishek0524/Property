import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PropertyCard } from "../src/components/PropertyCard";
import { formatArea, formatPropertyPrice } from "../src/languages/languages";
import type { PropertyModel } from "../src/models/PropertyModel";
import { getStrings } from "../src/strings";

const sampleProperty: PropertyModel = {
  id: "prop-1",
  slug: "742-cedar-ridge-ln",
  title: "742 Cedar Ridge Ln · Laurelhurst",
  description: "Modern Craftsman home.",
  mode: "sale",
  propertyType: "villa",
  price: 845000,
  pricePerSqFt: 394.86,
  securityDeposit: null,
  maintenanceFee: null,
  currency: "USD",
  priceNegotiable: false,
  areaSqFt: 2140,
  areaType: "Super Built-up",
  bedrooms: 3,
  bathrooms: 2.5,
  balconies: 2,
  furnishing: "semi-furnished",
  constructionStatus: "ready-to-move",
  possessionDate: null,
  floorNumber: 1,
  totalFloors: 2,
  facing: "South",
  parkingSpaces: 2,
  city: "Portland",
  locality: "Laurelhurst",
  addressLine: "742 Cedar Ridge Ln",
  postalCode: "97232",
  coordinates: { lat: 45.5262, lng: -122.6261 },
  mapPosition: { xPct: 72, yPct: 30 },
  listerId: "user-1",
  listerRole: "agent",
  listerName: "Marcus Sterling",
  listerPhone: "+1-••••198",
  listerVerified: true,
  reraApproved: true,
  reraId: "RERA-OR-742",
  isVerified: true,
  isFeatured: true,
  amenities: ["Garden Terrace"],
  nearbyLandmarks: ["Laurelhurst Park"],
  photos: ["https://example.com/house.jpg"],
  badgeNote: "Open House Sat 11 AM",
  moderationStatus: "approved",
  moderationNote: null,
  screeningScore: 98,
  screeningFlags: [],
  viewsCount: 12,
  inquiryCount: 1,
  isFavorite: false,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

describe("Keystone React MVVM Layers", () => {
  it("loads separate English and Hindi string tables and formatters", () => {
    const en = getStrings("en");
    const hi = getStrings("hi");
    expect(en.nav.buy).toBe("Buy");
    expect(hi.nav.buy).toBe("खरीदें");
    expect(formatPropertyPrice(845000, "sale", "USD")).toBe("$845,000");
    expect(formatPropertyPrice(3250, "rent", "USD")).toBe("$3,250/mo");
    expect(formatArea(2140)).toBe("2,140 sq ft");
  });

  it("renders PropertyCard and triggers favorite and selection callbacks", () => {
    const onFav = vi.fn();
    const onSelect = vi.fn();

    render(
      <PropertyCard
        property={sampleProperty}
        strings={getStrings("en")}
        onToggleFavorite={onFav}
        onSelectProperty={onSelect}
      />,
    );

    expect(screen.getByText("$845,000")).toBeInTheDocument();
    expect(screen.getByText("742 Cedar Ridge Ln · Laurelhurst")).toBeInTheDocument();
    expect(screen.getByText("Verified Agent")).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("Save 742 Cedar Ridge Ln · Laurelhurst"));
    expect(onFav).toHaveBeenCalledWith("prop-1");
    expect(onSelect).not.toHaveBeenCalled();

    fireEvent.click(screen.getByText("742 Cedar Ridge Ln · Laurelhurst"));
    expect(onSelect).toHaveBeenCalledWith("prop-1");
  });
});
