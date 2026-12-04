package com.keystone.property.viewmodels

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.keystone.property.models.AreaConversionModel
import com.keystone.property.models.EmiResultModel
import com.keystone.property.models.MarketTrendsResponseModel
import com.keystone.property.services.InsightsService
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

data class InsightsUiState(
    val cityFilter: String = "",
    val trends: MarketTrendsResponseModel? = null,
    val principal: String = "650000",
    val interestRate: String = "6.5",
    val tenureYears: String = "30",
    val emiResult: EmiResultModel? = null,
    val areaValue: String = "2140",
    val areaUnit: String = "sqft",
    val areaResult: AreaConversionModel? = null
)

class InsightsViewModel : ViewModel() {
    private val _uiState = MutableStateFlow(InsightsUiState())
    val uiState: StateFlow<InsightsUiState> = _uiState.asStateFlow()

    fun update(transform: (InsightsUiState) -> InsightsUiState) {
        _uiState.update(transform)
    }

    fun loadAll() {
        val state = _uiState.value
        viewModelScope.launch {
            val trends = runCatching { InsightsService.getMarketTrends(state.cityFilter.ifBlank { null }) }.getOrNull()
            val principalVal = state.principal.toDoubleOrNull() ?: 650000.0
            val emi = runCatching {
                InsightsService.calculateEmi(
                    principal = principalVal,
                    annualInterestRate = state.interestRate.toDoubleOrNull() ?: 6.5,
                    tenureYears = state.tenureYears.toIntOrNull() ?: 30,
                    propertyValue = principalVal * 1.25
                )
            }.getOrNull()
            val area = runCatching {
                InsightsService.convertArea(state.areaValue.toDoubleOrNull() ?: 2140.0, state.areaUnit)
            }.getOrNull()
            _uiState.update { it.copy(trends = trends, emiResult = emi, areaResult = area) }
        }
    }
}
