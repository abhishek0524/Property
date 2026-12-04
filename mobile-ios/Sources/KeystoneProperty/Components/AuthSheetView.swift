import SwiftUI

public struct AuthSheetView: View {
    @ObservedObject public var shell: AppShellViewModel
    public let palette: KeystoneColorScheme
    @State private var isRegister = false
    @State private var email = "consumer@keystone.app"
    @State private var password = "Keystone@2026"
    @State private var name = ""
    @State private var phone = "+1-503-555-0188"
    @State private var role = "consumer"
    @Environment(\.dismiss) private var dismiss

    private let demoAccounts: [(label: String, email: String)] = [
        ("Consumer", "consumer@keystone.app"),
        ("Owner", "owner@keystone.app"),
        ("Agent", "agent@keystone.app"),
        ("Builder", "builder@keystone.app"),
        ("Admin", "admin@keystone.app"),
    ]

    public init(shell: AppShellViewModel, palette: KeystoneColorScheme) {
        self.shell = shell
        self.palette = palette
    }

    public var body: some View {
        let strings = shell.strings
        NavigationStack {
            ScrollView {
                VStack(alignment: .leading, spacing: KeystoneSpacing.gutterMd) {
                    Picker("Mode", selection: $isRegister) {
                        Text(strings.signIn).tag(false)
                        Text(strings.register).tag(true)
                    }
                    .pickerStyle(.segmented)

                    if let err = shell.authError {
                        Text(err)
                            .font(KeystoneFonts.bodySm)
                            .foregroundColor(palette.onErrorContainer)
                            .padding(KeystoneSpacing.gutterSm)
                            .frame(maxWidth: .infinity, alignment: .leading)
                            .background(palette.errorContainer)
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.sm))
                    }

                    if isRegister {
                        TextField("Full Name", text: $name).textFieldStyle(.roundedBorder)
                        TextField("Phone Number", text: $phone).textFieldStyle(.roundedBorder)
                        Picker("Role", selection: $role) {
                            Text("Consumer").tag("consumer")
                            Text("Direct Owner").tag("owner")
                            Text("Agent").tag("agent")
                            Text("Builder").tag("builder")
                        }
                    }

                    TextField("Email", text: $email)
                        .textFieldStyle(.roundedBorder)
                    SecureField("Password", text: $password)
                        .textFieldStyle(.roundedBorder)

                    Button {
                        Task {
                            if isRegister {
                                _ = await shell.register(name: name, email: email, phone: phone, password: password, role: role)
                            } else {
                                _ = await shell.login(email: email, password: password)
                            }
                        }
                    } label: {
                        Text(shell.authLoading ? "Please wait..." : (isRegister ? strings.register : strings.signIn))
                            .font(KeystoneFonts.labelLg)
                            .foregroundColor(palette.onPrimary)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, KeystoneSpacing.gutterSm + 2)
                            .background(palette.primary)
                            .clipShape(RoundedRectangle(cornerRadius: KeystoneShapes.md))
                    }
                    .buttonStyle(.plain)

                    Divider()

                    Text(strings.demoAccounts.uppercased())
                        .font(KeystoneFonts.labelSm)
                        .foregroundColor(palette.onSurfaceVariant)

                    LazyVGrid(columns: [GridItem(.adaptive(minimum: 95), spacing: 8)], spacing: 8) {
                        ForEach(demoAccounts, id: \.email) { acct in
                            Button {
                                Task {
                                    _ = await shell.login(email: acct.email, password: "Keystone@2026")
                                }
                            } label: {
                                Text(acct.label)
                                    .font(KeystoneFonts.labelMd)
                                    .foregroundColor(palette.onSurface)
                                    .frame(maxWidth: .infinity)
                                    .padding(.vertical, KeystoneSpacing.gutterXs + 2)
                                    .background(palette.surfaceLow)
                                    .overlay(Capsule().stroke(palette.outlineVariant, lineWidth: 1))
                                    .clipShape(Capsule())
                            }
                            .buttonStyle(.plain)
                        }
                    }
                }
                .padding(KeystoneSpacing.gutterLg)
            }
            .background(palette.surface)
            .navigationTitle(isRegister ? strings.register : strings.signIn)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button(strings.close) { dismiss() }
                }
            }
        }
    }
}
