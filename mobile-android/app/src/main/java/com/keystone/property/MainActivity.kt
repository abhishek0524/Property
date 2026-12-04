package com.keystone.property

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import com.keystone.property.services.TokenStorage
import com.keystone.property.views.KeystoneAppRoot

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        TokenStorage.init(applicationContext)
        setContent {
            KeystoneAppRoot()
        }
    }
}
