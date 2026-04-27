import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { listingsApi } from '@/lib/api';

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

export default function CreateScreen() {
  const router = useRouter();
  const [verticalCode, setVerticalCode] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priceMode, setPriceMode] = useState('FIXED');
  const [priceValue, setPriceValue] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      listingsApi.create({
        verticalCode,
        title,
        description: description || undefined,
        priceMode,
        priceValue: parseFloat(priceValue),
        publicMetadata: {},
      }),
    onSuccess: (response) => {
      Alert.alert('Successo', 'Listing creato con successo!', [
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
    onError: (error: any) => {
      Alert.alert(
        'Errore',
        error.response?.data?.error?.message || 'Errore durante la creazione'
      );
    },
  });

  const handleSubmit = () => {
    if (!verticalCode) {
      Alert.alert('Errore', 'Seleziona una categoria');
      return;
    }
    if (!title || title.length < 5) {
      Alert.alert('Errore', 'Il titolo deve avere almeno 5 caratteri');
      return;
    }
    if (!priceValue || parseFloat(priceValue) < 0) {
      Alert.alert('Errore', 'Inserisci un prezzo valido');
      return;
    }
    mutation.mutate();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionTitle}>Categoria</Text>
        <View style={styles.verticalsGrid}>
          {verticals.map((vertical) => (
            <TouchableOpacity
              key={vertical.value}
              style={[
                styles.verticalCard,
                verticalCode === vertical.value && styles.verticalCardActive,
              ]}
              onPress={() => setVerticalCode(vertical.value)}
            >
              <Ionicons
                name={vertical.icon as any}
                size={24}
                color={verticalCode === vertical.value ? '#F97316' : '#6B7280'}
              />
              <Text
                style={[
                  styles.verticalLabel,
                  verticalCode === vertical.value && styles.verticalLabelActive,
                ]}
              >
                {vertical.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.sectionTitle}>Titolo</Text>
        <TextInput
          style={styles.input}
          placeholder="Es: Opportunita immobiliare zona centro"
          placeholderTextColor="#9CA3AF"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        <Text style={styles.sectionTitle}>Descrizione (opzionale)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descrivi l'informazione che stai vendendo..."
          placeholderTextColor="#9CA3AF"
          value={description}
          onChangeText={setDescription}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.sectionTitle}>Prezzo</Text>
        <View style={styles.priceRow}>
          <View style={styles.priceModeContainer}>
            {priceModes.map((mode) => (
              <TouchableOpacity
                key={mode.value}
                style={[
                  styles.priceModeButton,
                  priceMode === mode.value && styles.priceModeButtonActive,
                ]}
                onPress={() => setPriceMode(mode.value)}
              >
                <Text
                  style={[
                    styles.priceModeText,
                    priceMode === mode.value && styles.priceModeTextActive,
                  ]}
                >
                  {mode.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.priceInputContainer}>
            <Text style={styles.currencySymbol}>€</Text>
            <TextInput
              style={styles.priceInput}
              placeholder="0"
              placeholderTextColor="#9CA3AF"
              value={priceValue}
              onChangeText={setPriceValue}
              keyboardType="numeric"
            />
          </View>
        </View>

        <TouchableOpacity
          style={[styles.submitButton, mutation.isPending && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={mutation.isPending}
        >
          {mutation.isPending ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="add-circle" size={20} color="#FFFFFF" />
              <Text style={styles.submitButtonText}>Crea listing</Text>
            </>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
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
