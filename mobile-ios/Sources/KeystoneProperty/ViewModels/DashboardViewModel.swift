import Combine
import Foundation

@MainActor
public final class DashboardViewModel: ObservableObject {
    @Published public var savedHomes: [PropertyModel] = []
    @Published public var myListings: [PropertyModel] = []
    @Published public var inquiries: [InquiryModel] = []
    @Published public var tours: [TourModel] = []
    @Published public var loading = false

    public init() {}

    public func load(for user: UserModel?) async {
        guard let user else {
            savedHomes = []
            myListings = []
            inquiries = []
            tours = []
            return
        }
        loading = true
        defer { loading = false }

        let isLister = ["owner", "agent", "builder", "admin"].contains(user.role)
        async let favTask = PropertyService.getFavorites()
        async let inqTask = PropertyService.getInquiries(scope: isLister ? "received" : "sent")
        async let tourTask = PropertyService.getTours(scope: isLister ? "received" : "requested")

        savedHomes = (try? await favTask.items) ?? []
        if isLister {
            myListings = (try? await PropertyService.getMyListings()) ?? []
        } else {
            myListings = []
        }
        inquiries = (try? await inqTask) ?? []
        tours = (try? await tourTask) ?? []
    }
}
