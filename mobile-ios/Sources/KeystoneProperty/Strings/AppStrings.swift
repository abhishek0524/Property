import Foundation

public struct AppStrings {
    public let brandName: String
    public let consumerViewBadge: String
    public let searchPlaceholder: String
    public let mapButton: String
    public let listButton: String

    // Tabs (5-tab bottom bar mirroring homes-in-portland-mobile.html)
    public let tabExplore: String
    public let tabSaved: String
    public let tabPost: String
    public let tabMessages: String
    public let tabProfile: String

    // Modes & Chips
    public let chipAll: String
    public let chipSale: String
    public let chipRent: String
    public let chipOwner: String
    public let chipVerified: String
    public let chipRera: String
    public let chipNewLaunch: String
    public let chipCommercial: String
    public let chipPlots: String
    public let chipPg: String

    // Roles
    public let roleConsumer: String
    public let roleOwner: String
    public let roleAgent: String
    public let roleAdmin: String

    // Discovery
    public let homesHeadingPrefix: String
    public let allMarkets: String
    public let homesCountSingular: String
    public let homesCountPlural: String
    public let viewDetails: String
    public let mapTitle: String
    public let pinsVisible: String
    public let clickPinHint: String
    public let noResultsTitle: String
    public let noResultsSubtitle: String
    public let resetFilters: String
    public let moreFilters: String

    // Badges
    public let badgeSale: String
    public let badgeRent: String
    public let badgeNewLaunch: String
    public let badgeCommercialBuy: String
    public let badgeCommercialLease: String
    public let badgePg: String
    public let badgeVerifiedAgent: String
    public let badgeDirectOwner: String
    public let badgeBuilderProject: String
    public let badgeRera: String

    // Detail & Actions
    public let overviewTitle: String
    public let amenitiesTitle: String
    public let valuationTitle: String
    public let emiTitle: String
    public let revealNumber: String
    public let saveHome: String
    public let savedHome: String
    public let contactLister: String
    public let scheduleTour: String
    public let sendInquiry: String
    public let submitTour: String
    public let close: String

    // Post Listing
    public let postTitle: String
    public let postSubtitle: String
    public let postStep1: String
    public let postStep2: String
    public let postStep3: String
    public let postSubmit: String
    public let postAuthRequired: String

    // Activity / Insights / Admin
    public let insightsTitle: String
    public let emiCalcTitle: String
    public let areaCalcTitle: String
    public let trendsTitle: String
    public let adminTitle: String
    public let adminOverviewTab: String
    public let adminModerationTab: String
    public let adminUsersTab: String
    public let adminAuditTab: String
    public let approveBtn: String
    public let flagBtn: String
    public let rejectBtn: String

    // Auth
    public let signIn: String
    public let register: String
    public let signOut: String
    public let demoAccounts: String

    public static func forLanguage(_ language: AppLanguage) -> AppStrings {
        switch language {
        case .en: return EnglishStrings.value
        case .hi: return HindiStrings.value
        }
    }
}
