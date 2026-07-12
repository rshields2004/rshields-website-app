import { useState } from "react";
import { ActivityIndicator, Pressable, Text, TextInput, View, StyleSheet } from "react-native";
import { useAuth } from "@/lib/auth";
import { colors, radius, space } from "@/theme";

export default function LoginScreen() {
    const { signIn } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [pending, setPending] = useState(false);

    const onSubmit = async () => {
        setError(null);
        setPending(true);
        try {
            await signIn(email.trim(), password);
            // navigation handled by the root gate
        } catch (e) {
            setError(e instanceof Error ? e.message : "Login failed");
        } finally {
            setPending(false);
        }
    };

    return (
        <View style={styles.screen}>
            <View style={styles.card}>
                <Text style={styles.title}>Sign in</Text>

                <TextInput
                    style={styles.input}
                    placeholder="Email"
                    placeholderTextColor={colors.muted}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    value={email}
                    onChangeText={setEmail}
                />
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    placeholderTextColor={colors.muted}
                    secureTextEntry
                    value={password}
                    onChangeText={setPassword}
                    onSubmitEditing={onSubmit}
                />

                <Pressable style={[styles.btn, pending && { opacity: 0.6 }]} onPress={onSubmit} disabled={pending}>
                    {pending ? <ActivityIndicator color={colors.base} /> : <Text style={styles.btnText}>Sign in</Text>}
                </Pressable>

                {error ? <Text style={styles.error}>{error}</Text> : null}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.base, justifyContent: "center", padding: space.xl },
    card: { backgroundColor: colors.surface, borderColor: colors.overlay, borderWidth: 1, borderRadius: radius.md, padding: space.xl, gap: space.md },
    title: { color: colors.text, fontSize: 22, fontWeight: "600", marginBottom: space.sm },
    input: {
        backgroundColor: colors.base, borderColor: colors.overlay, borderWidth: 1, borderRadius: radius.sm,
        color: colors.text, paddingHorizontal: space.md, paddingVertical: space.sm, fontSize: 15,
    },
    btn: { backgroundColor: colors.foam, borderRadius: radius.sm, padding: space.md, alignItems: "center", marginTop: space.sm },
    btnText: { color: colors.base, fontWeight: "600", fontSize: 15 },
    error: { color: colors.love, fontSize: 14 },
});