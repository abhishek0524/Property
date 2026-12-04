package com.keystone.property.services

import com.keystone.property.models.ApiSuccessEnvelope
import com.keystone.property.models.ContactRevealResponse
import com.keystone.property.models.CreatePropertyPayload
import com.keystone.property.models.CreatePropertyResponse
import com.keystone.property.models.DiscoveryFilterState
import com.keystone.property.models.FavoriteListResponse
import com.keystone.property.models.FavoriteToggleResponse
import com.keystone.property.models.InquiryCreateResponse
import com.keystone.property.models.InquiryListResponse
import com.keystone.property.models.InquiryModel
import com.keystone.property.models.PropertyDetailResponse
import com.keystone.property.models.PropertyListResponse
import com.keystone.property.models.PropertyModel
import com.keystone.property.models.TourCreateResponse
import com.keystone.property.models.TourListResponse
import com.keystone.property.models.TourModel
import kotlinx.serialization.Serializable
import java.net.URLEncoder

object PropertyService {
    @Serializable
    private data class InquiryBody(
        val propertyId: String,
        val name: String,
        val phone: String,
        val email: String,
        val message: String
    )

    @Serializable
    private data class TourBody(
        val propertyId: String,
        val visitorName: String,
        val visitorPhone: String,
        val scheduledDate: String,
        val timeSlot: String,
        val tourMode: String
    )

    suspend fun searchProperties(
        filters: DiscoveryFilterState,
        page: Int = 1,
        limit: Int = 24
    ): Pair<List<PropertyModel>, Int> {
        val params = buildList {
            add("page=$page")
            add("limit=$limit")
            add("sort=${filters.sort.rawValue}")
            if (filters.q.isNotBlank()) add("q=${URLEncoder.encode(filters.q.trim(), "UTF-8")}")
            if (filters.mode != "all") add("mode=${filters.mode}")
            if (filters.propertyType != "all") add("propertyType=${filters.propertyType}")
            if (filters.listerRole != "all") add("listerRole=${filters.listerRole}")
            if (filters.furnishing != "all") add("furnishing=${filters.furnishing}")
            if (filters.constructionStatus != "all") add("constructionStatus=${filters.constructionStatus}")
            if (filters.bedrooms.isNotBlank()) add("bedrooms=${filters.bedrooms}")
            if (filters.minPrice.isNotBlank()) add("minPrice=${filters.minPrice}")
            if (filters.maxPrice.isNotBlank()) add("maxPrice=${filters.maxPrice}")
            if (filters.minArea.isNotBlank()) add("minArea=${filters.minArea}")
            if (filters.verifiedOnly) add("verifiedOnly=true")
            if (filters.reraOnly) add("reraOnly=true")
        }.joinToString("&")

        val res = ApiClient.request(
            path = "/properties?$params",
            deserializer = ApiSuccessEnvelope.serializer(PropertyListResponse.serializer())
        )
        return res.data.items to (res.meta?.pagination?.total ?: res.data.items.size)
    }

    suspend fun getProperty(id: String): PropertyModel {
        val res = ApiClient.request(
            path = "/properties/$id",
            deserializer = ApiSuccessEnvelope.serializer(PropertyDetailResponse.serializer())
        )
        return res.data.property
    }

    suspend fun getMyListings(): List<PropertyModel> {
        val res = ApiClient.request(
            path = "/properties/my-listings",
            deserializer = ApiSuccessEnvelope.serializer(PropertyListResponse.serializer())
        )
        return res.data.items
    }

    suspend fun createProperty(payload: CreatePropertyPayload): CreatePropertyResponse {
        val body = ApiClient.json.encodeToString(CreatePropertyPayload.serializer(), payload)
        val res = ApiClient.request(
            path = "/properties",
            deserializer = ApiSuccessEnvelope.serializer(CreatePropertyResponse.serializer()),
            method = "POST",
            jsonBody = body
        )
        return res.data
    }

    suspend fun getFavorites(): FavoriteListResponse {
        val res = ApiClient.request(
            path = "/favorites",
            deserializer = ApiSuccessEnvelope.serializer(FavoriteListResponse.serializer())
        )
        return res.data
    }

    suspend fun toggleFavorite(propertyId: String): FavoriteToggleResponse {
        val res = ApiClient.request(
            path = "/favorites/$propertyId/toggle",
            deserializer = ApiSuccessEnvelope.serializer(FavoriteToggleResponse.serializer()),
            method = "POST"
        )
        return res.data
    }

    suspend fun revealPhone(propertyId: String): ContactRevealResponse {
        val res = ApiClient.request(
            path = "/properties/$propertyId/contact-reveal",
            deserializer = ApiSuccessEnvelope.serializer(ContactRevealResponse.serializer()),
            method = "POST"
        )
        return res.data
    }

    suspend fun submitInquiry(
        propertyId: String,
        name: String,
        phone: String,
        email: String,
        message: String
    ): InquiryModel {
        val body = ApiClient.json.encodeToString(
            InquiryBody.serializer(),
            InquiryBody(propertyId, name, phone, email, message)
        )
        val res = ApiClient.request(
            path = "/inquiries",
            deserializer = ApiSuccessEnvelope.serializer(InquiryCreateResponse.serializer()),
            method = "POST",
            jsonBody = body
        )
        return res.data.inquiry
    }

    suspend fun getInquiries(scope: String): List<InquiryModel> {
        val res = ApiClient.request(
            path = "/inquiries?scope=$scope",
            deserializer = ApiSuccessEnvelope.serializer(InquiryListResponse.serializer())
        )
        return res.data.items
    }

    suspend fun scheduleTour(
        propertyId: String,
        visitorName: String,
        visitorPhone: String,
        scheduledDate: String,
        timeSlot: String,
        tourMode: String
    ): TourModel {
        val body = ApiClient.json.encodeToString(
            TourBody.serializer(),
            TourBody(propertyId, visitorName, visitorPhone, scheduledDate, timeSlot, tourMode)
        )
        val res = ApiClient.request(
            path = "/tours",
            deserializer = ApiSuccessEnvelope.serializer(TourCreateResponse.serializer()),
            method = "POST",
            jsonBody = body
        )
        return res.data.tour
    }

    suspend fun getTours(scope: String): List<TourModel> {
        val res = ApiClient.request(
            path = "/tours?scope=$scope",
            deserializer = ApiSuccessEnvelope.serializer(TourListResponse.serializer())
        )
        return res.data.items
    }
}
