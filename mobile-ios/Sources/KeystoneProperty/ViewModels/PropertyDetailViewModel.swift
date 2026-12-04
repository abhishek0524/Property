import Combine
import Foundation

@MainActor
public final class PropertyDetailViewModel: ObservableObject {
    @Published public var property: PropertyModel?
    @Published public var valuation: ValuationEstimateModel?
    @Published public var emi: EmiResultModel?
    @Published public var revealedPhone: String?
    @Published public var loading = false

    @Published public var contactName = ""
    @Published public var contactPhone = ""
    @Published public var contactEmail = ""
    @Published public var inquiryMessage = "I would like full architectural specs and availability details."
    @Published public var tourDate = "2026-12-10"
    @Published public var tourSlot = "11:00 AM"
    @Published public var tourMode = "in_person"
    @Published public var submitting = false

    public init() {}

    public func prefill(user: UserModel?) {
        if let user {
            contactName = user.name
            contactPhone = user.phone
            contactEmail = user.email
        }
    }

    public func load(propertyId: String) async {
        loading = true
        revealedPhone = nil
        defer { loading = false }
        do {
            let prop = try await PropertyService.getProperty(id: propertyId)
            self.property = prop
            let isRent = prop.mode == "rent" || prop.mode == "commercial_lease" || prop.mode == "pg"
            async let valTask = InsightsService.estimateValuation(
                city: prop.city,
                locality: prop.locality,
                mode: isRent ? "rent" : "sale",
                propertyType: prop.propertyType,
                areaSqFt: prop.areaSqFt,
                bedrooms: prop.bedrooms,
                furnishing: prop.furnishing,
                constructionStatus: prop.constructionStatus,
                reraApproved: prop.reraApproved,
                amenitiesCount: prop.amenities.count
            )
            if !isRent {
                async let emiTask = InsightsService.calculateEmi(
                    principal: (prop.price * 0.8).rounded(),
                    annualInterestRate: 6.5,
                    tenureYears: 30,
                    propertyValue: prop.price
                )
                self.valuation = try? await valTask
                self.emi = try? await emiTask
            } else {
                self.valuation = try? await valTask
                self.emi = nil
            }
        } catch {
            self.property = nil
        }
    }

    public func revealNumber() async -> String? {
        guard let id = property?.id else { return nil }
        if let res = try? await PropertyService.revealPhone(propertyId: id) {
            revealedPhone = res.listerPhone
            return res.listerPhone
        }
        return nil
    }

    public func sendInquiry() async -> Bool {
        guard let id = property?.id, !contactName.isEmpty, !contactPhone.isEmpty, !contactEmail.isEmpty else {
            return false
        }
        submitting = true
        defer { submitting = false }
        do {
            _ = try await PropertyService.submitInquiry(
                propertyId: id,
                name: contactName,
                phone: contactPhone,
                email: contactEmail,
                message: inquiryMessage
            )
            return true
        } catch {
            return false
        }
    }

    public func requestTour() async -> Bool {
        guard let id = property?.id, !contactName.isEmpty, !contactPhone.isEmpty else {
            return false
        }
        submitting = true
        defer { submitting = false }
        do {
            _ = try await PropertyService.scheduleTour(
                propertyId: id,
                visitorName: contactName,
                visitorPhone: contactPhone,
                scheduledDate: tourDate,
                timeSlot: tourSlot,
                tourMode: tourMode
            )
            return true
        } catch {
            return false
        }
    }
}
