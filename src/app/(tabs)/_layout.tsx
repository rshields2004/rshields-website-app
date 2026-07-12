import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { colors } from "@/theme";
import { Pressable } from "react-native";
import { useAuth } from "@/lib/auth";


function SignOutButton() {
    const { signOut } = useAuth();
    return (
        <Pressable onPress={signOut} hitSlop={12} style={{ marginRight: 16 }}>
            <Ionicons name="log-out-outline" color={colors.subtle} size={22} />
        </Pressable>
    );
}

export default function TabsLayout() {
    return (
        <Tabs
            screenOptions={{
                headerStyle: { backgroundColor: colors.surface },
                headerTintColor: colors.text,
                headerTitleStyle: { fontWeight: "600" },
                tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.overlay },
                tabBarActiveTintColor: colors.foam,
                tabBarInactiveTintColor: colors.muted,
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: "Projects",
                    tabBarIcon: ({ color, size }) => <Ionicons name="folder-outline" color={color} size={size} />,
                    headerRight: () => <SignOutButton />
                }}
            />
            <Tabs.Screen
                name="status"
                options={{
                    title: "Status",
                    tabBarIcon: ({ color, size }) => <Ionicons name="pulse-outline" color={color} size={size} />,
                }}
            />
        </Tabs>
    );
}