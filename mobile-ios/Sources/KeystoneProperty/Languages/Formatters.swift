import Foundation

public enum KeystoneFormatters {
    public static func formatPropertyPrice(
        _ price: Double,
        mode: String,
        currency: String = "USD",
        compact: Bool = false
    ) -> String {
        let isRent = mode == "rent" || mode == "commercial_lease" || mode == "pg"
        let symbol = currency == "INR" ? "₹" : "$"
        let formatted: String
        if compact && price >= 1000 && !isRent {
            formatted = "\(symbol)\(Int((price / 1000.0).rounded()))k"
        } else {
            let nf = NumberFormatter()
            nf.numberStyle = .decimal
            nf.maximumFractionDigits = 0
            nf.locale = Locale(identifier: "en_US")
            let numStr = nf.string(from: NSNumber(value: price.rounded())) ?? "\(Int(price))"
            formatted = "\(symbol)\(numStr)"
        }
        return isRent ? "\(formatted)/mo" : formatted
    }

    public static func formatArea(_ areaSqFt: Double) -> String {
        let nf = NumberFormatter()
        nf.numberStyle = .decimal
        nf.maximumFractionDigits = 0
        nf.locale = Locale(identifier: "en_US")
        let numStr = nf.string(from: NSNumber(value: areaSqFt.rounded())) ?? "\(Int(areaSqFt))"
        return "\(numStr) sq ft"
    }

    public static func formatNumber(_ value: Double) -> String {
        let nf = NumberFormatter()
        nf.numberStyle = .decimal
        nf.maximumFractionDigits = 0
        nf.locale = Locale(identifier: "en_US")
        return nf.string(from: NSNumber(value: value.rounded())) ?? "\(Int(value))"
    }
}
