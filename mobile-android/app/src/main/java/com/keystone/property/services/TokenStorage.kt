package com.keystone.property.services

import android.content.Context
import android.content.SharedPreferences

object TokenStorage {
    private const val PREF_NAME = "keystone_android_prefs"
    private const val KEY_ACCESS = "access_token"
    private const val KEY_REFRESH = "refresh_token"
    private const val KEY_LANG = "preferred_lang"
    private const val KEY_DARK = "dark_mode"
    private const val KEY_GUEST_FAVS = "guest_favs"

    private var prefs: SharedPreferences? = null
    private var memoryAccess: String? = null
    private var memoryRefresh: String? = null

    fun init(context: Context) {
        prefs = context.applicationContext.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
    }

    fun getAccessToken(): String? = prefs?.getString(KEY_ACCESS, null) ?: memoryAccess

    fun getRefreshToken(): String? = prefs?.getString(KEY_REFRESH, null) ?: memoryRefresh

    fun setTokens(access: String, refresh: String) {
        memoryAccess = access
        memoryRefresh = refresh
        prefs?.edit()?.putString(KEY_ACCESS, access)?.putString(KEY_REFRESH, refresh)?.apply()
    }

    fun clearTokens() {
        memoryAccess = null
        memoryRefresh = null
        prefs?.edit()?.remove(KEY_ACCESS)?.remove(KEY_REFRESH)?.apply()
    }

    fun getLanguageCode(): String = prefs?.getString(KEY_LANG, "en") ?: "en"

    fun setLanguageCode(code: String) {
        prefs?.edit()?.putString(KEY_LANG, code)?.apply()
    }

    fun isDarkMode(): Boolean = prefs?.getBoolean(KEY_DARK, false) ?: false

    fun setDarkMode(enabled: Boolean) {
        prefs?.edit()?.putBoolean(KEY_DARK, enabled)?.apply()
    }

    fun getGuestFavorites(): Set<String> =
        prefs?.getStringSet(KEY_GUEST_FAVS, emptySet())?.toSet() ?: emptySet()

    fun setGuestFavorites(ids: Set<String>) {
        prefs?.edit()?.putStringSet(KEY_GUEST_FAVS, ids)?.apply()
    }
}
