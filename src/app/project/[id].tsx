import { useCallback, useState } from "react";
import { ActivityIndicator, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useNavigation } from "expo-router";
import { getProject, type ProjectDetail } from "@/lib/api";
import { colors, radius, space } from "@/theme";

export default function ProjectDetailScreen() {
    const { id } = useLocalSearchParams<{ id: string }>();
    const navigation = useNavigation();
    const [project, setProject] = useState<ProjectDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        try {
            setError(null);
            const p = await getProject(Number(id));
            setProject(p);
            navigation.setOptions({ title: p.title });   // put the real title in the header
        } catch (e) {
            setError(e instanceof Error ? e.message : "Failed to load");
        } finally {
            setLoading(false);
        }
    }, [id, navigation]);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    if (loading) return <View style={styles.center}><ActivityIndicator color={colors.foam} /></View>;
    if (error || !project) return <View style={styles.center}><Text style={styles.errorText}>{error ?? "Not found"}</Text></View>;

    const tags = Array.isArray(project.techStack) ? project.techStack : [];

    return (
        <ScrollView style={styles.screen} contentContainerStyle={{ padding: space.lg }}>
            <View style={styles.headerRow}>
                <Text style={styles.title}>{project.title}</Text>
                <View style={[styles.badge, project.status === "published" ? styles.badgePub : styles.badgeDraft]}>
                    <Text style={[styles.badgeText, { color: project.status === "published" ? colors.foam : colors.gold }]}>
                        {project.status}
                    </Text>
                </View>
            </View>

            {project.category ? <Text style={styles.category}>{project.category}</Text> : null}
            {project.shortDescription ? <Text style={styles.lead}>{project.shortDescription}</Text> : null}
            {project.description ? <Text style={styles.body}>{project.description}</Text> : null}

            {tags.length > 0 ? (
                <View style={styles.tags}>
                    {tags.map((t) => (
                        <View key={t} style={styles.tag}><Text style={styles.tagText}>{t}</Text></View>
                    ))}
                </View>
            ) : null}

            {(project.liveUrl || project.repoUrl) ? (
                <View style={styles.links}>
                    {project.liveUrl ? (
                        <Pressable style={styles.linkBtn} onPress={() => Linking.openURL(project.liveUrl!)}>
                            <Text style={styles.linkText}>Live →</Text>
                        </Pressable>
                    ) : null}
                    {project.repoUrl ? (
                        <Pressable style={styles.linkBtn} onPress={() => Linking.openURL(project.repoUrl!)}>
                            <Text style={styles.linkText}>Code →</Text>
                        </Pressable>
                    ) : null}
                </View>
            ) : null}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.base },
    center: { flex: 1, backgroundColor: colors.base, justifyContent: "center", alignItems: "center", padding: space.xl },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: space.sm },
    title: { color: colors.text, fontSize: 24, fontWeight: "600", flexShrink: 1 },
    category: { color: colors.iris, fontSize: 13, marginTop: space.xs, textTransform: "uppercase", letterSpacing: 0.5 },
    lead: { color: colors.subtle, fontSize: 16, lineHeight: 24, marginTop: space.md },
    body: { color: colors.text, fontSize: 15, lineHeight: 23, marginTop: space.md },
    tags: { flexDirection: "row", flexWrap: "wrap", gap: space.sm, marginTop: space.lg },
    tag: { backgroundColor: colors.overlay, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
    tagText: { color: colors.subtle, fontSize: 12 },
    links: { flexDirection: "row", gap: space.md, marginTop: space.xl },
    linkBtn: { backgroundColor: colors.overlay, borderColor: colors.highlightMed, borderWidth: 1, borderRadius: radius.sm, paddingHorizontal: space.lg, paddingVertical: space.sm },
    linkText: { color: colors.foam, fontWeight: "500", fontSize: 15 },
});