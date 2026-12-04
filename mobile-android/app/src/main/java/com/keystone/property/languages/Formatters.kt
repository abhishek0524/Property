package com.keystone.property.languages

import java.text.NumberFormat
import java.util.Locale
import kotlin.math.roundToLong

object KeystoneFormatters {
    fun formatPropertyPrice(
        price: Double,
        mode: String,
        currency: String = "USD",
        compact: Boolean = false
    ): String {
        val isRent = mode == "rent" || mode == "commercial_lease" || mode == "pg"
        val symbol = if (currency == "INR") "₹" else "$"
        val formatted = if (compact && price >= 1000.0 && !isRent) {
            "$symbol${(price / 1000.0).roundToLong()}k"
        } else {
            val nf = NumberFormat.getNumberInstance(Locale.US)
            "$symbol${nf.format(price.roundToLong())}"
        }
        return if (isRent) "$formatted/mo" else formatted
    }

    fun formatArea(areaSqFt: Double): String {
        val nf = NumberFormat.getNumberInstance(Locale.US)
        return "${nf.format(areaSqFt.roundToLong())} sq ft"
    }

    fun formatNumber(value: Double): String {
        val nf = NumberFormat.getNumberInstance(Locale.US)
        return nf.format(value.roundToLong())
    }
}
