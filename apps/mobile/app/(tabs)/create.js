"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = CreateScreen;
const react_1 = require("react");
const react_native_1 = require("react-native");
const react_query_1 = require("@tanstack/react-query");
const expo_router_1 = require("expo-router");
const vector_icons_1 = require("@expo/vector-icons");
const api_1 = require("@/lib/api");
const verticals = [
    { value: 'REAL_ESTATE', label: 'Immobiliare', icon: 'home' },
    { value: 'VEHICLES', label: 'Veicoli', icon: 'car' },
    { value: 'RECRUITING', label: 'Recruiting', icon: 'people' },
    { value: 'CONTACTS', label: 'Contatti', icon: 'call' },
    { value: 'COLLECTIBLES', label: 'Collezionismo', icon: 'diamond' },
];
const priceModes = [
    { value: 'FIXED', label: 'Fisso' },
    { value: 'NEGOTIABLE', label: 'Trattabile' },
];
function CreateScreen() {
    const router = (0, expo_router_1.useRouter)();
    const [verticalCode, setVerticalCode] = (0, react_1.useState)('');
    const [title, setTitle] = (0, react_1.useState)('');
    const [description, setDescription] = (0, react_1.useState)('');
    const [priceMode, setPriceMode] = (0, react_1.useState)('FIXED');
    const [priceValue, setPriceValue] = (0, react_1.useState)('');
    const mutation = (0, react_query_1.useMutation)({
        mutationFn: () => api_1.listingsApi.create({
            verticalCode,
            title,
            description: description || undefined,
            priceMode,
            priceValue: parseFloat(priceValue),
            publicMetadata: {},
        }),
        onSuccess: (response) => {
            react_native_1.Alert.alert('Successo', 'Listing creato con successo!', [
                {
                    text: 'Visualizza',
                    onPress: () => router.push(`/listing/${response.data.data.id}`),
                },
            ]);
            // Reset form
            setVerticalCode('');
            setTitle('');
            setDescription('');
            setPriceMode('FIXED');
            setPriceValue('');
        },
        onError: (error) => {
            react_native_1.Alert.alert('Errore', error.response?.data?.error?.message || 'Errore durante la creazione');
        },
    });
    const handleSubmit = () => {
        if (!verticalCode) {
            react_native_1.Alert.alert('Errore', 'Seleziona una categoria');
            return;
        }
        if (!title || title.length < 5) {
            react_native_1.Alert.alert('Errore', 'Il titolo deve avere almeno 5 caratteri');
            return;
        }
        if (!priceValue || parseFloat(priceValue) < 0) {
            react_native_1.Alert.alert('Errore', 'Inserisci un prezzo valido');
            return;
        }
        mutation.mutate();
    };
    return (<react_native_1.KeyboardAvoidingView style={styles.container} behavior={react_native_1.Platform.OS === 'ios' ? 'padding' : 'height'}>
      <react_native_1.ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <react_native_1.Text style={styles.sectionTitle}>Categoria</react_native_1.Text>
        <react_native_1.View style={styles.verticalsGrid}>
          {verticals.map((vertical) => (<react_native_1.TouchableOpacity key={vertical.value} style={[
                styles.verticalCard,
                verticalCode === vertical.value && styles.verticalCardActive,
            ]} onPress={() => setVerticalCode(vertical.value)}>
              <vector_icons_1.Ionicons name={vertical.icon} size={24} color={verticalCode === vertical.value ? '#F97316' : '#6B7280'}/>
              <react_native_1.Text style={[
                styles.verticalLabel,
                verticalCode === vertical.value && styles.verticalLabelActive,
            ]}>
                {vertical.label}
              </react_native_1.Text>
            </react_native_1.TouchableOpacity>))}
        </react_native_1.View>

        <react_native_1.Text style={styles.sectionTitle}>Titolo</react_native_1.Text>
        <react_native_1.TextInput style={styles.input} placeholder="Es: Opportunita immobiliare zona centro" placeholderTextColor="#9CA3AF" value={title} onChangeText={setTitle} maxLength={100}/>

        <react_native_1.Text style={styles.sectionTitle}>Descrizione (opzionale)</react_native_1.Text>
        <react_native_1.TextInput style={[styles.input, styles.textArea]} placeholder="Descrivi l'informazione che stai vendendo..." placeholderTextColor="#9CA3AF" value={description} onChangeText={setDescription} multiline numberOfLines={4} textAlignVertical="top"/>

        <react_native_1.Text style={styles.sectionTitle}>Prezzo</react_native_1.Text>
        <react_native_1.View style={styles.priceRow}>
          <react_native_1.View style={styles.priceModeContainer}>
            {priceModes.map((mode) => (<react_native_1.TouchableOpacity key={mode.value} style={[
                styles.priceModeButton,
                priceMode === mode.value && styles.priceModeButtonActive,
            ]} onPress={() => setPriceMode(mode.value)}>
                <react_native_1.Text style={[
                styles.priceModeText,
                priceMode === mode.value && styles.priceModeTextActive,
            ]}>
                  {mode.label}
                </react_native_1.Text>
              </react_native_1.TouchableOpacity>))}
          </react_native_1.View>
          <react_native_1.View style={styles.priceInputContainer}>
            <react_native_1.Text style={styles.currencySymbol}>€</react_native_1.Text>
            <react_native_1.TextInput style={styles.priceInput} placeholder="0" placeholderTextColor="#9CA3AF" value={priceValue} onChangeText={setPriceValue} keyboardType="numeric"/>
          </react_native_1.View>
        </react_native_1.View>

        <react_native_1.TouchableOpacity style={[styles.submitButton, mutation.isPending && styles.submitButtonDisabled]} onPress={handleSubmit} disabled={mutation.isPending}>
          {mutation.isPending ? (<react_native_1.ActivityIndicator color="#FFFFFF"/>) : (<>
              <vector_icons_1.Ionicons name="add-circle" size={20} color="#FFFFFF"/>
              <react_native_1.Text style={styles.submitButtonText}>Crea listing</react_native_1.Text>
            </>)}
        </react_native_1.TouchableOpacity>
      </react_native_1.ScrollView>
    </react_native_1.KeyboardAvoidingView>);
}
const styles = react_native_1.StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F9FAFB',
    },
    scrollContent: {
        padding: 16,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '600',
        color: '#374151',
        marginBottom: 8,
        marginTop: 16,
    },
    verticalsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    verticalCard: {
        width: '31%',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 12,
        alignItems: 'center',
        borderWidth: 2,
        borderColor: '#E5E7EB',
    },
    verticalCardActive: {
        borderColor: '#F97316',
        backgroundColor: '#FFF7ED',
    },
    verticalLabel: {
        fontSize: 12,
        fontWeight: '500',
        color: '#6B7280',
        marginTop: 4,
        textAlign: 'center',
    },
    verticalLabelActive: {
        color: '#F97316',
    },
    input: {
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        padding: 16,
        fontSize: 16,
        color: '#111827',
        borderWidth: 1,
        borderColor: '#E5E7EB',
    },
    textArea: {
        minHeight: 100,
    },
    priceRow: {
        flexDirection: 'row',
        gap: 12,
    },
    priceModeContainer: {
        flex: 1,
        flexDirection: 'row',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        overflow: 'hidden',
    },
    priceModeButton: {
        flex: 1,
        paddingVertical: 14,
        alignItems: 'center',
    },
    priceModeButtonActive: {
        backgroundColor: '#F97316',
    },
    priceModeText: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6B7280',
    },
    priceModeTextActive: {
        color: '#FFFFFF',
    },
    priceInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E5E7EB',
        paddingHorizontal: 16,
    },
    currencySymbol: {
        fontSize: 18,
        fontWeight: '600',
        color: '#6B7280',
        marginRight: 8,
    },
    priceInput: {
        flex: 1,
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
        paddingVertical: 14,
    },
    submitButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F97316',
        borderRadius: 12,
        paddingVertical: 16,
        marginTop: 24,
        gap: 8,
    },
    submitButtonDisabled: {
        opacity: 0.6,
    },
    submitButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#FFFFFF',
    },
});
//# sourceMappingURL=create.js.map