import { Stack, useRouter, useSegments } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { AuthProvider, useAuth } from "@/lib/auth";
import { colors } from "@/theme";

function RootNavigator() {
    const { email, loading } = useAuth();
    const segments = useSegments();
    const router = useRouter();

    useEffect(() => {
        if (loading) return;
        const onLogin = segments[0] === "login";
        if (!email && !onLogin) router.replace("/login");
        else if (email && onLogin) router.replace("/");
    }, [email, loading, segments, router]);

    if (loading) {
        return (
            <View style={{ flex: 1, backgroundColor: colors.base, justifyContent: "center", alignItems: "center" }}>
                <ActivityIndicator color={colors.foam} />
            </View>
        );
    }

    return (
        <Stack
            screenOptions={{
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                headerTitleStyle: { fontWeight: "600" },
                contentStyle: { backgroundColor: colors.base },
            }}
        >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="project/[id]" options={{ title: "Project" }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
        </Stack>
    );
}

export default function RootLayout() {
    return (
        <AuthProvider>
            <StatusBar style="light" />
            <RootNavigator />
        </AuthProvider>
    );
}