package com.keystone.property.languages

enum class AppLanguage(val code: String, val toggleBadge: String) {
    EN("en", "EN / हिं"),
    HI("hi", "हिं / EN");

    companion object {
        fun fromCode(code: String?): AppLanguage = if (code == "hi") HI else EN
    }
}
