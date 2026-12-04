package com.keystone.property.models

enum class QuickChipFilter(val rawValue: String) {
    ALL("all"),
    SALE("sale"),
    RENT("rent"),
    OWNER("owner"),
    VERIFIED("verified"),
    RERA("rera"),
    NEW_LAUNCH("new_launch"),
    COMMERCIAL("commercial"),
    PLOTS("plots"),
    PG("pg")
}

enum class SortOrder(val rawValue: String, val label: String) {
    RECOMMENDED("recommended", "Recommended"),
    NEWEST("newest", "Newest First"),
    PRICE_ASC("price_asc", "Price: Low to High"),
    PRICE_DESC("price_desc", "Price: High to Low"),
    AREA_DESC("area_desc", "Area: Largest First")
}

data class DiscoveryFilterState(
    val q: String = "",
    val mode: String = "all",
    val propertyType: String = "all",
    val listerRole: String = "all",
    val furnishing: String = "all",
    val constructionStatus: String = "all",
    val bedrooms: String = "",
    val minPrice: String = "",
    val maxPrice: String = "",
    val minArea: String = "",
    val verifiedOnly: Boolean = false,
    val reraOnly: Boolean = false,
    val sort: SortOrder = SortOrder.RECOMMENDED
)
