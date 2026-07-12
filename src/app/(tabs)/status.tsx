import { StyleSheet, Text, View } from "react-native";
import { colors, radius, space } from "@/theme";

const PLACEHOLDER = [
    { name: "PostgreSQL", ok: true, detail: "connected", ms: 3 as number | null },
    { name: "Garage (S3)", ok: true, detail: 'Bucket "vault" reachable', ms: 12 as number | null },
    { name: "Redis", ok: false, detail: "unreachable", ms: null as number | null },
];

export default function StatusScreen() {
    return (
        <View style={styles.screen}>
            <View style={styles.card}>
                {PLACEHOLDER.map((s, i) => (
                    <View key={s.name} style={[styles.row, i > 0 && styles.rowBorder]}>
                        <View style={[styles.dot, { backgroundColor: s.ok ? colors.foam : colors.love }]} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.name}>{s.name}</Text>
                            <Text style={styles.detail}>{s.detail}</Text>
                        </View>
                        <Text style={styles.ms}>{s.ms !== null ? `${s.ms} ms` : "—"}</Text>
                    </View>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.base, padding: space.lg },
    card: { backgroundColor: colors.surface, borderColor: colors.overlay, borderWidth: 1, borderRadius: radius.md, overflow: "hidden" },
    row: { flexDirection: "row", alignItems: "center", gap: space.md, padding: space.lg },
    rowBorder: { borderTopWidth: 1, borderTopColor: colors.overlay },
    dot: { width: 10, height: 10, borderRadius: 999 },
    name: { color: colors.text, fontSize: 15, fontWeight: "600" },
    detail: { color: colors.subtle, fontSize: 13, marginTop: 2 },
    ms: { color: colors.muted, fontSize: 13 },
});