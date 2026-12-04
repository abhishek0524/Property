package com.keystone.property.components

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.AssistChip
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Tab
import androidx.compose.material3.TabRow
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.keystone.property.fonts.KeystoneTypography
import com.keystone.property.strings.AppStrings
import com.keystone.property.theme.KeystoneSpacing
import com.keystone.property.theme.LocalKeystoneColors

private val DEMO_ACCOUNTS = listOf(
    "Consumer" to "consumer@keystone.app",
    "Owner" to "owner@keystone.app",
    "Agent" to "agent@keystone.app",
    "Builder" to "builder@keystone.app",
    "Admin" to "admin@keystone.app"
)

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun AuthDialog(
    loading: Boolean,
    error: String?,
    strings: AppStrings,
    onDismiss: () -> Unit,
    onLogin: (String, String) -> Unit,
    onRegister: (String, String, String, String, String) -> Unit
) {
    val palette = LocalKeystoneColors.current
    var tab by remember { mutableIntStateOf(0) }
    var email by remember { mutableStateOf("consumer@keystone.app") }
    var password by remember { mutableStateOf("Keystone@2026") }
    var name by remember { mutableStateOf("") }
    var phone by remember { mutableStateOf("+1-503-555-0188") }
    var role by remember { mutableStateOf("consumer") }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(if (tab == 0) strings.signIn else strings.register, style = KeystoneTypography.headlineSm)
        },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(KeystoneSpacing.gutterSm)) {
                TabRow(selectedTabIndex = tab) {
                    Tab(selected = tab == 0, onClick = { tab = 0 }, text = { Text(strings.signIn) })
                    Tab(selected = tab == 1, onClick = { tab = 1 }, text = { Text(strings.register) })
                }

                if (error != null) {
                    Text(error, style = KeystoneTypography.bodySm, color = palette.error)
                }

                if (tab == 1) {
                    OutlinedTextField(
                        value = name,
                        onValueChange = { name = it },
                        label = { Text("Full Name") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = phone,
                        onValueChange = { phone = it },
                        label = { Text("Phone") },
                        modifier = Modifier.fillMaxWidth()
                    )
                    OutlinedTextField(
                        value = role,
                        onValueChange = { role = it },
                        label = { Text("Role (consumer/owner/agent/builder)") },
                        modifier = Modifier.fillMaxWidth()
                    )
                }

                OutlinedTextField(
                    value = email,
                    onValueChange = { email = it },
                    label = { Text("Email") },
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = password,
                    onValueChange = { password = it },
                    label = { Text("Password") },
                    modifier = Modifier.fillMaxWidth()
                )

                Button(
                    enabled = !loading,
                    onClick = {
                        if (tab == 0) onLogin(email, password)
                        else onRegister(name, email, phone, password, role)
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = palette.primary),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(if (loading) "Please wait..." else if (tab == 0) strings.signIn else strings.register)
                }

                Text(
                    strings.demoAccounts,
                    style = KeystoneTypography.labelSm,
                    color = palette.onSurfaceVariant,
                    modifier = Modifier.padding(top = KeystoneSpacing.gutterXs)
                )
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    DEMO_ACCOUNTS.forEach { (label, demoEmail) ->
                        AssistChip(
                            onClick = { onLogin(demoEmail, "Keystone@2026") },
                            label = { Text(label, style = KeystoneTypography.labelMd) }
                        )
                    }
                }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text(strings.close) }
        }
    )
}
