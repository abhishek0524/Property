package com.keystone.property

import com.keystone.property.languages.AppLanguage
import com.keystone.property.languages.KeystoneFormatters
import com.keystone.property.models.ApiSuccessEnvelope
import com.keystone.property.models.PropertyListResponse
import com.keystone.property.models.QuickChipFilter
import com.keystone.property.services.ApiClient
import com.keystone.property.strings.AppStrings
import com.keystone.property.viewmodels.DiscoveryUiState
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class KeystonePropertyUnitTest {
    @Test
    fun stringsAndFormattersMatchWebAndIos() {
        val en = AppStrings.forLanguage(AppLanguage.EN)
        val hi = AppStrings.forLanguage(AppLanguage.HI)

        assertEquals("Keystone", en.brandName)
        assertEquals("Explore", en.tabExplore)
        assertEquals("खोजें", hi.tabExplore)

        assertEquals("$845,000", KeystoneFormatters.formatPropertyPrice(845000.0, "sale", "USD"))
        assertEquals("$845k", KeystoneFormatters.formatPropertyPrice(845000.0, "sale", "USD", compact = true))
        assertEquals("$3,250/mo", KeystoneFormatters.formatPropertyPrice(3250.0, "rent", "USD"))
        assertEquals("2,140 sq ft", KeystoneFormatters.formatArea(2140.0))
    }

    @Test
    fun decodesSharedApiEnvelopeAndPropertyModel() {
        val raw = """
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
                    "currency": "USD",
                    "areaSqFt": 2140,
                    "bedrooms": 3,
                    "bathrooms": 2.5,
                    "city": "Portland",
                    "locality": "Laurelhurst",
                    "addressLine": "742 Cedar Ridge Ln",
                    "reraApproved": true,
                    "screeningScore": 98
                  }
                ]
              },
              "meta": {
                "requestId": "req_123",
                "platform": "android"
              }
            }
        """.trimIndent()

        val decoded = ApiClient.json.decodeFromString(
            ApiSuccessEnvelope.serializer(PropertyListResponse.serializer()),
            raw
        )
        assertTrue(decoded.success)
        assertEquals("android", decoded.meta?.platform)
        assertEquals(845000.0, decoded.data.items.first().price, 0.01)
        assertEquals(98, decoded.data.items.first().screeningScore)
    }

    @Test
    fun discoveryUiStateRespectsGuestFavoritesAndChips() {
        val state = DiscoveryUiState(
            activeChip = QuickChipFilter.RENT,
            guestFavoriteIds = setOf("prop_1")
        )
        assertEquals(QuickChipFilter.RENT, state.activeChip)
        assertTrue(state.guestFavoriteIds.contains("prop_1"))
    }
}
