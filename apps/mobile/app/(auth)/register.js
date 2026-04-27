"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = RegisterScreen;
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_query_1 = require("@tanstack/react-query");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const api_1 = require("@/lib/api");
const auth_1 = require("@/stores/auth");
function RegisterScreen() {
    const router = (0, expo_router_1.useRouter)();
    const { login } = (0, auth_1.useAuthStore)();
    const [email, setEmail] = (0, react_1.useState)('');
    const [password, setPassword] = (0, react_1.useState)('');
    const [confirmPassword, setConfirmPassword] = (0, react_1.useState)('');
    const [phone, setPhone] = (0, react_1.useState)('');
    const [showPassword, setShowPassword] = (0, react_1.useState)(false);
    const mutation = (0, react_query_1.useMutation)({
        mutationFn: () => api_1.authApi.register({ email, password, phone: phone || undefined }),
        onSuccess: async (response) => {
            const { user, tokens } = response.data.data;
            await login(user, tokens.accessToken, tokens.refreshToken);
            router.replace('/(tabs)');
        },
        onError: (error) => {
            react_native_1.Alert.alert('Errore', error.response?.data?.error?.message || 'Errore durante la registrazione');
        },
    });
    const handleRegister = () => {
        if (!email || !password) {
            react_native_1.Alert.alert('Errore', 'Email e password sono obbligatori');
            return;
        }
        if (password !== confirmPassword) {
            react_native_1.Alert.alert('Errore', 'Le password non coincidono');
            return;
        }
        if (password.length < 8) {
            react_native_1.Alert.alert('Errore', 'La password deve avere almeno 8 caratteri');
            return;
        }
        mutation.mutate();
    };
    return (<react_native_1.KeyboardAvoidingView style={styles.container} behavior={react_native_1.Platform.OS === 'ios' ? 'padding' : 'height'}>
      <react_native_1.ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Logo */}
        <react_native_1.View style={styles.logoContainer}>
          <react_native_1.View style={styles.logoBox}>
            <react_native_1.Text style={styles.logoText}>Z</react_native_1.Text>
          </react_native_1.View>
          <react_native_1.Text style={styles.appName}>Zanza</react_native_1.Text>
        </react_native_1.View>

        {/* Form */}
        <react_native_1.View style={styles.form}>
          <react_native_1.Text style={styles.title}>Crea account</react_native_1.Text>

          <react_native_1.View style={styles.inputContainer}>
            <vector_icons_1.Ionicons name="mail-outline" size={20} color="#9CA3AF" style={styles.inputIcon}/>
            <react_native_1.TextInput style={styles.input} placeholder="Email" placeholderTextColor="#9CA3AF" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email"/>
          </react_native_1.View>

          <react_native_1.View style={styles.inputContainer}>
            <vector_icons_1.Ionicons name="call-outline" size={20} color="#9CA3AF" style={styles.inputIcon}/>
            <react_native_1.TextInput style={styles.input} placeholder="Telefono (opzionale)" placeholderTextColor="#9CA3AF" value={phone} onChangeText={setPhone} keyboardType="phone-pad"/>
          </react_native_1.View>

          <react_native_1.View style={styles.inputContainer}>
            <vector_icons_1.Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" style={styles.inputIcon}/>
            <react_native_1.TextInput style={styles.input} placeholder="Password" placeholderTextColor="#9CA3AF" value={password} onChangeText={setPassword} secureTextEntry={!showPassword} autoCapitalize="none"/>
            <react_native_1.TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
              <vector_icons_1.Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color="#9CA3AF"/>
            </react_native_1.TouchableOpacity>
          </react_native_1.View>

          <react_native_1.View style={styles.inputContainer}>
            <vector_icons_1.Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" style={styles.inputIcon}/>
            <react_native_1.TextInput style={styles.input} placeholder="Conferma password" placeholderTextColor="#9CA3AF" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPassword} autoCapitalize="none"/>
          </react_native_1.View>

          <react_native_1.TouchableOpacity style={[styles.submitButton, mutation.isPending && styles.submitButtonDisabled]} onPress={handleRegister} disabled={mutation.isPending}>
            {mutation.isPending ? (<react_native_1.ActivityIndicator color="#FFFFFF"/>) : (<react_native_1.Text style={styles.submitButtonText}>Registrati</react_native_1.Text>)}
          </react_native_1.TouchableOpacity>

          <react_native_1.View style={styles.loginLink}>
            <react_native_1.Text style={styles.loginText}>Hai gia un account? </react_native_1.Text>
            <expo_router_1.Link href="/(auth)/login" asChild>
              <react_native_1.TouchableOpacity>
                <react_native_1.Text style={styles.loginLinkText}>Accedi</react_native_1.Text>
              </react_native_1.TouchableOpacity>
            </expo_router_1.Link>
          </react_native_1.View>
        </react_native_1.View>
      </react_native_1.ScrollView>
    </react_native_1.KeyboardAvoidingView>);
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 24,
    },
    logoContainer: {
        alignItems: 'center',
        marginBottom: 32,
    },
    logoBox: {
        width: 64,
        height: 64,
        borderRadius: 16,
        backgroundColor: '#F97316',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    logoText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#FFFFFF',
    },
    appName: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#111827',
    },
    form: {
        width: '100%',
    },
    title: {
        fontSize: 24,
        fontWeight: '600',
        color: '#111827',
        marginBottom: 24,
        textAlign: 'center',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F9FAFB',
        borderRadius: 12,
        paddingHorizontal: 16,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        height: 52,
        fontSize: 16,
        color: '#111827',
    },
    submitButton: {
        backgroundColor: '#F97316',
        borderRadius: 12,
        height: 52,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 8,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
    loginLink: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 24,
    },
    loginText: {
        fontSize: 14,
        color: '#6B7280',
    },
    loginLinkText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#F97316',
    },
});
//# sourceMappingURL=register.js.map