# ProGuard / R8 rules for Keystone Property Android App
-keepattributes *Annotation*
-keepclassmembers class * {
    @kotlinx.serialization.Serializable *;
}
