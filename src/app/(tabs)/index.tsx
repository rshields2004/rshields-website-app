import { useCallback, useState } from "react";
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from "react-native";
import { Link, useFocusEffect } from "expo-router";
import { getProjects, type ProjectListItem } from "@/lib/api";
import { colors, radius, space } from "@/theme";

export default function ProjectsScreen() {
    const [projects, setProjects] = useState<ProjectListItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setError(null);
            setProjects(await getProjects());
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to load");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    // Re-fetch whenever the tab regains focus (e.g. returning from a detail view).
    useFocusEffect(useCallback(() => { load(); }, [load]));

    const onRefresh = useCallback(() => { setRefreshing(true); load(); }, [load]);

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator color={colors.foam} />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={styles.errorText}>{error}</Text>
                <Pressable style={styles.retry} onPress={() => { setLoading(true); load(); }}>
                    <Text style={styles.retryText}>Retry</Text>
                </Pressable>
            </View>
        );
    }

    return (
        <View style={styles.screen}>
            <FlatList
                data={projects}
                keyExtractor={(p) => String(p.id)}
                contentContainerStyle={{ padding: space.lg, gap: space.md, flexGrow: 1 }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.foam} />}
                ListEmptyComponent={<Text style={styles.empty}>No projects yet.</Text>}
                renderItem={({ item }) => (
                    <Link href={`/project/${item.id}`} asChild>
                        <Pressable style={styles.card}>
                            <View style={styles.cardHeader}>
                                <Text style={styles.title}>{item.title}</Text>
                                <View style={[styles.badge, item.status === "published" ? styles.badgePub : styles.badgeDraft]}>
                                    <Text style={[styles.badgeText, { color: item.status === "published" ? colors.foam : colors.gold }]}>
                                        {item.status}
                                    </Text>
                                </View>
                            </View>
                            {item.updatedAt ? (
                                <Text style={styles.meta}>Updated {new Date(item.updatedAt).toLocaleDateString()}</Text>
                            ) : null}
                        </Pressable>
                    </Link>
                )}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.base },
    center: { flex: 1, backgroundColor: colors.base, justifyContent: "center", alignItems: "center", padding: space.xl, gap: space.md },
    card: { backgroundColor: colors.surface, borderColor: colors.overlay, borderWidth: 1, borderRadius: radius.md, padding: space.lg },
    cardHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space.sm },
    title: { color: colors.text, fontSize: 17, fontWeight: "600", flexShrink: 1 },
    meta: { color: colors.muted, fontSize: 13, marginTop: space.sm },
    badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
    badgePub: { backgroundColor: "rgba(156,207,216,0.15)" },
    badgeDraft: { backgroundColor: "rgba(246,193,119,0.15)" },
    badgeText: { fontSize: 12, fontWeight: "500" },
    empty: { color: colors.muted, textAlign: "center", marginTop: space.xl },
    errorText: { color: colors.love, fontSize: 15, textAlign: "center" },
    retry: { backgroundColor: colors.overlay, borderRadius: radius.sm, paddingHorizontal: space.lg, paddingVertical: space.sm },
    retryText: { color: colors.text, fontWeight: "500" },
});