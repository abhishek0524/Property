// swift-tools-version: 5.9
import PackageDescription

let package = Package(
    name: "KeystoneProperty",
    platforms: [
        .iOS(.v16),
        .macOS(.v13),
    ],
    products: [
        .library(
            name: "KeystoneProperty",
            targets: ["KeystoneProperty"]
        ),
    ],
    targets: [
        .target(
            name: "KeystoneProperty",
            path: "Sources/KeystoneProperty"
        ),
        .testTarget(
            name: "KeystonePropertyTests",
            dependencies: ["KeystoneProperty"],
            path: "Tests/KeystonePropertyTests"
        ),
    ]
)
