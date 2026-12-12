import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { colors } from '../assets';
import { getAppVisual } from '../theme/appVisuals';
import { operationColors } from '../theme/operationColors';
import AppVisualBadge from './AppVisualBadge';
import { PptMotion, PptPressable } from './PptMotion';

const emptyForm = {
  name: '',
  category: '',
  monthlyCost: '',
  billingType: 'paid',
  renewalDay: '',
  trialDaysLeft: '',
  note: '',
};

const emptyInitialValues = {};

function AddSubModal({
  visible,
  onClose,
  onSave,
  initialValues = emptyInitialValues,
}) {
  const [form, setForm] = useState(emptyForm);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setForm({
        ...emptyForm,
        ...initialValues,
        monthlyCost:
          initialValues.monthlyCost === undefined
            ? ''
            : String(initialValues.monthlyCost),
      });
      setSaved(false);
      setError('');
    }
  }, [initialValues, visible]);

  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));

  const save = () => {
    if (!form.name.trim()) {
      setError('Add a subscription name to continue.');
      return;
    }
    if (form.billingType !== 'free' && form.monthlyCost.trim() === '') {
      setError('Enter the monthly cost, or choose Free tier.');
      return;
    }

    const cost = Number(form.monthlyCost);
    if (!Number.isFinite(cost) || cost < 0) {
      setError('Enter a valid monthly cost.');
      return;
    }

    onSave({
      name: form.name,
      category: form.category,
      monthlyCost: cost,
      status: form.billingType,
      renewalDay: form.renewalDay,
      trialDaysLeft: form.billingType === 'trial' ? form.trialDaysLeft : '',
      note: form.note,
    });
    setSaved(true);
    setError('');
  };

  const inputStyle = [styles.input];
  const formVisual = getAppVisual(
    form.name || 'New subscription',
    form.category,
  );
  const billingOptions = [
    { value: 'paid', label: 'Paid', icon: '₹', color: operationColors.primary },
    {
      value: 'trial',
      label: 'Free trial',
      icon: '⏳',
      color: operationColors.remind,
    },
    {
      value: 'free',
      label: 'Free tier',
      icon: '✓',
      color: operationColors.reward,
    },
  ];

  return (
    <Modal
      animationType="slide"
      onRequestClose={onClose}
      transparent
      visible={visible}
    >
      <View style={styles.backdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardWrap}
        >
          <View style={styles.sheet}>
            <View style={styles.handle} />
            {saved ? (
              <View style={styles.confirmation}>
                <PptMotion effect="zoomIn" style={styles.savedConfirmation}>
                  <AppVisualBadge
                    category="Savings"
                    icon="✓"
                    iconColor={operationColors.reward.accent}
                    name="Saved"
                    size={58}
                    style={styles.successIcon}
                  />
                  <Text style={styles.title}>Saved!</Text>
                  <Text style={styles.subtitle}>
                    {form.name} is now in your subscription list.
                  </Text>
                </PptMotion>
                <PptPressable onPress={onClose} style={styles.saveButton}>
                  <Text style={styles.saveButtonText}>Done</Text>
                </PptPressable>
              </View>
            ) : (
              <>
                <View style={styles.headingRow}>
                  <View>
                    <Text style={styles.title}>Add subscription</Text>
                    <Text style={styles.subtitle}>
                      Keep every recurring cost in view.
                    </Text>
                  </View>
                  <PptPressable
                    accessibilityLabel="Close"
                    onPress={onClose}
                    style={styles.closeButton}
                  >
                    <Text style={styles.closeText}>×</Text>
                  </PptPressable>
                </View>
                <View
                  style={[
                    styles.preview,
                    {
                      backgroundColor: formVisual.cardSurface,
                      borderColor: formVisual.border,
                    },
                  ]}
                >
                  <AppVisualBadge
                    category={form.category}
                    iconColor={formVisual.accent}
                    name={form.name || 'New subscription'}
                    size={42}
                  />
                  <View style={styles.previewCopy}>
                    <Text style={styles.previewTitle}>
                      {form.name.trim() || 'Your app icon'}
                    </Text>
                    <Text style={styles.previewSubtitle}>
                      Custom artwork updates as you type
                    </Text>
                  </View>
                  <Text style={[styles.previewSpark, { color: formVisual.secondary }]}>
                    ✦
                  </Text>
                </View>
                <ScrollView
                  contentContainerStyle={styles.form}
                  keyboardShouldPersistTaps="handled"
                  showsVerticalScrollIndicator={false}
                >
                  <Text style={styles.label}>NAME</Text>
                  <TextInput
                    onChangeText={(value) => update('name', value)}
                    placeholder="e.g. Netflix"
                    placeholderTextColor={colors.subtle}
                    style={inputStyle}
                    value={form.name}
                  />
                  <View style={styles.twoColumns}>
                    <View style={styles.column}>
                      <Text style={styles.label}>CATEGORY</Text>
                      <TextInput
                        onChangeText={(value) => update('category', value)}
                        placeholder="Streaming"
                        placeholderTextColor={colors.subtle}
                        style={inputStyle}
                        value={form.category}
                      />
                    </View>
                    <View style={styles.column}>
                      <Text style={styles.label}>MONTHLY COST (₹)</Text>
                      <TextInput
                        keyboardType="decimal-pad"
                        onChangeText={(value) => update('monthlyCost', value)}
                        placeholder="649"
                        placeholderTextColor={colors.subtle}
                        style={inputStyle}
                        value={form.monthlyCost}
                      />
                    </View>
                  </View>
                  <Text style={styles.label}>BILLING TYPE</Text>
                  <View style={styles.billingChoices}>
                    {billingOptions.map((option) => (
                      <PptPressable
                        key={option.value}
                        onPress={() => update('billingType', option.value)}
                        style={[
                          styles.billingChoice,
                          form.billingType === option.value && {
                            backgroundColor: option.color.surface,
                            borderColor: option.color.accent,
                          },
                        ]}
                      >
                        <AppVisualBadge
                          category="Billing"
                          icon={option.icon}
                          iconColor={option.color.accent}
                          name={option.label}
                          size={27}
                        />
                        <Text
                          style={[
                            styles.billingText,
                            { color: option.color.accent },
                          ]}
                        >
                          {option.label}
                        </Text>
                      </PptPressable>
                    ))}
                  </View>
                  <View style={styles.twoColumns}>
                    <View style={styles.column}>
                      <Text style={styles.label}>RENEWAL DAY</Text>
                      <TextInput
                        keyboardType="number-pad"
                        maxLength={2}
                        onChangeText={(value) => update('renewalDay', value)}
                        placeholder="18"
                        placeholderTextColor={colors.subtle}
                        style={inputStyle}
                        value={form.renewalDay}
                      />
                    </View>
                    {form.billingType === 'trial' ? (
                      <View style={styles.column}>
                        <Text style={styles.label}>TRIAL DAYS LEFT</Text>
                        <TextInput
                          keyboardType="number-pad"
                          onChangeText={(value) => update('trialDaysLeft', value)}
                          placeholder="7"
                          placeholderTextColor={colors.subtle}
                          style={inputStyle}
                          value={form.trialDaysLeft}
                        />
                      </View>
                    ) : null}
                  </View>
                  <Text style={styles.label}>NOTE (OPTIONAL)</Text>
                  <TextInput
                    onChangeText={(value) => update('note', value)}
                    placeholder="A reminder or helpful detail"
                    placeholderTextColor={colors.subtle}
                    style={[...inputStyle, styles.noteInput]}
                    value={form.note}
                  />
                  {error ? <Text style={styles.error}>{error}</Text> : null}
                  <PptPressable onPress={save} style={styles.saveButton}>
                    <Text style={styles.saveButtonText}>Save subscription</Text>
                  </PptPressable>
                </ScrollView>
              </>
            )}
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.68)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  keyboardWrap: {
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    borderWidth: 1,
    maxHeight: '92%',
    minHeight: 280,
    paddingHorizontal: 22,
    paddingTop: 12,
    paddingBottom: 28,
  },
  handle: {
    alignSelf: 'center',
    backgroundColor: colors.border,
    borderRadius: 3,
    height: 5,
    marginBottom: 19,
    width: 42,
  },
  headingRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  preview: {
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 8,
    padding: 10,
  },
  previewCopy: {
    flex: 1,
    marginLeft: 11,
  },
  previewTitle: {
    color: colors.text,
    fontSize: 12,
    fontWeight: '800',
  },
  previewSubtitle: {
    color: colors.muted,
    fontSize: 9,
    marginTop: 4,
  },
  previewSpark: {
    fontSize: 20,
  },
  title: {
    color: colors.text,
    fontSize: 21,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 5,
  },
  closeButton: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  closeText: {
    color: colors.muted,
    fontSize: 24,
    lineHeight: 27,
  },
  form: {
    paddingBottom: 6,
  },
  label: {
    color: colors.muted,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 12,
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    color: colors.text,
    fontSize: 14,
    minHeight: 46,
    paddingHorizontal: 13,
  },
  twoColumns: {
    flexDirection: 'row',
    gap: 12,
  },
  column: {
    flex: 1,
  },
  billingChoices: {
    flexDirection: 'row',
    gap: 8,
  },
  billingChoice: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 10,
    borderWidth: 1,
    flex: 1,
    gap: 5,
    justifyContent: 'center',
    minHeight: 67,
    paddingHorizontal: 3,
    paddingVertical: 7,
  },
  billingText: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '700',
  },
  noteInput: {
    minHeight: 70,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  error: {
    color: operationColors.cancel.accent,
    fontSize: 12,
    marginTop: 10,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: operationColors.primary.accent,
    borderRadius: 13,
    marginTop: 18,
    paddingVertical: 14,
  },
  saveButtonText: {
    color: colors.background,
    fontSize: 14,
    fontWeight: '800',
  },
  confirmation: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 48,
  },
  savedConfirmation: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  successIcon: {
    marginBottom: 18,
  },
});

export default AddSubModal;
