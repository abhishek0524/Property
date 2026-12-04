import XCTest
@testable import KeystoneProperty

final class KeystonePropertyTests: XCTestCase {
    func testStringsAndFormattersMatchWebAndDesignSystem() {
        let en = AppStrings.forLanguage(.en)
        let hi = AppStrings.forLanguage(.hi)

        XCTAssertEqual(en.brandName, "Keystone")
        XCTAssertEqual(en.tabExplore, "Explore")
        XCTAssertEqual(hi.tabExplore, "खोजें")

        XCTAssertEqual(KeystoneFormatters.formatPropertyPrice(845000, mode: "sale", currency: "USD"), "$845,000")
        XCTAssertEqual(KeystoneFormatters.formatPropertyPrice(845000, mode: "sale", currency: "USD", compact: true), "$845k")
        XCTAssertEqual(KeystoneFormatters.formatPropertyPrice(3250, mode: "rent", currency: "USD"), "$3,250/mo")
        XCTAssertEqual(KeystoneFormatters.formatArea(2140), "2,140 sq ft")
    }

    func testDecodesSharedApiEnvelopeAndPropertyModel() throws {
        let json = """
        {
          "success": true,
          "data": {
            "items": [
              {
                "id": "prop_1",
                "slug": "742-cedar-ridge-ln",
                "title": "742 Cedar Ridge Ln · Laurelhurst",
                "description": "Modern Craftsman home",
                "mode": "sale",
                "propertyType": "villa",
                "price": 845000,
                "pricePerSqFt": 394.86,
                "securityDeposit": null,
                "maintenanceFee": null,
                "currency": "USD",
                "priceNegotiable": false,
                "areaSqFt": 2140,
                "areaType": "Super Built-up",
                "bedrooms": 3,
                "bathrooms": 2.5,
                "balconies": 2,
                "furnishing": "semi-furnished",
                "constructionStatus": "ready-to-move",
                "possessionDate": null,
                "floorNumber": 1,
                "totalFloors": 2,
                "facing": "South",
                "parkingSpaces": 2,
                "city": "Portland",
                "locality": "Laurelhurst",
                "addressLine": "742 Cedar Ridge Ln",
                "postalCode": "97232",
                "coordinates": { "lat": 45.5262, "lng": -122.6261 },
                "mapPosition": { "xPct": 72, "yPct": 30 },
                "listerId": "user_1",
                "listerRole": "agent",
                "listerName": "Marcus Sterling",
                "listerPhone": "+1-••••198",
                "listerVerified": true,
                "reraApproved": true,
                "reraId": "RERA-OR-742",
                "isVerified": true,
                "isFeatured": true,
                "amenities": ["Garden Terrace"],
                "nearbyLandmarks": ["Laurelhurst Park"],
                "photos": ["https://example.com/1.jpg"],
                "badgeNote": "Open House Sat 11 AM",
                "moderationStatus": "approved",
                "moderationNote": null,
                "screeningScore": 98,
                "screeningFlags": [],
                "viewsCount": 10,
                "inquiryCount": 1,
                "isFavorite": false,
                "createdAt": "2026-12-01T10:00:00.000Z",
                "updatedAt": "2026-12-01T10:00:00.000Z"
              }
            ]
          },
          "meta": {
            "requestId": "req_123",
            "timestamp": "2026-12-01T10:00:00.000Z",
            "platform": "ios",
            "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1, "hasNext": false }
          }
        }
        """.data(using: .utf8)!

        let envelope = try JSONDecoder().decode(ApiSuccessEnvelope<PropertyListResponse>.self, from: json)
        XCTAssertTrue(envelope.success)
        XCTAssertEqual(envelope.meta?.platform, "ios")
        XCTAssertEqual(envelope.data.items.first?.price, 845000)
        XCTAssertEqual(envelope.data.items.first?.screeningScore, 98)
    }

    @MainActor
    func testDiscoveryViewModelAppliesChipsAndReset() {
        let vm = DiscoveryViewModel()
        vm.applyChip(.rent)
        XCTAssertEqual(vm.activeChip, .rent)
        XCTAssertEqual(vm.filters.mode, "rent")

        vm.applyChip(.owner)
        XCTAssertEqual(vm.filters.listerRole, "owner")

        vm.applyChip(.rera)
        XCTAssertTrue(vm.filters.reraOnly)

        vm.resetFilters()
        XCTAssertEqual(vm.activeChip, .all)
        XCTAssertEqual(vm.filters.mode, "all")
        XCTAssertFalse(vm.filters.reraOnly)
    }
}
