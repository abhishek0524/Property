package com.keystone.property.services

object ApiConfig {
    /**
     * Android Emulator routes 10.0.2.2 -> host 127.0.0.1:4000.
     * For physical devices on LAN, override with your machine's LAN IP.
     */
    @Volatile
    var baseUrl: String = "http://10.0.2.2:4000/api/v1"
}
