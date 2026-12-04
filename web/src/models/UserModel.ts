export type UserRole = "consumer" | "owner" | "agent" | "builder" | "admin";

export interface UserModel {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  isVerified: boolean;
  reraNumber: string | null;
  companyName: string | null;
  preferredLanguage: "en" | "hi";
  createdAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

export interface InquiryModel {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation?: string;
  name: string;
  phone: string;
  email: string;
  message: string;
  sourcePlatform: "web" | "ios" | "android";
  status: "new" | "contacted" | "closed";
  createdAt: string;
}

export interface TourModel {
  id: string;
  propertyId: string;
  propertyTitle: string;
  propertyLocation?: string;
  visitorName: string;
  visitorPhone: string;
  scheduledDate: string;
  timeSlot: string;
  tourMode: "in_person" | "video";
  status: "requested" | "confirmed" | "completed" | "cancelled";
  sourcePlatform: "web" | "ios" | "android";
  createdAt: string;
}
