# Keep kotlinx.serialization generated serializers for protocol classes.
-keepclassmembers class com.mdm.agent.proto.** {
    *** Companion;
}
-keepclasseswithmembers class com.mdm.agent.proto.** {
    kotlinx.serialization.KSerializer serializer(...);
}
