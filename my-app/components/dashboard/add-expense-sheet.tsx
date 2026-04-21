import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { TransactionCategoryKey, TransactionType } from '@/types/transaction-api';

type ExpenseCategory = {
  id: TransactionCategoryKey;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
};

const defaultCategoryOptions: ExpenseCategory[] = [
  { id: 'food', label: 'Food', icon: 'restaurant' },
  { id: 'transport', label: 'Transport', icon: 'bus' },
  { id: 'shopping', label: 'Shopping', icon: 'bag-handle' },
  { id: 'housing', label: 'Housing', icon: 'home' },
  { id: 'utilities', label: 'Utilities', icon: 'flash' },
  { id: 'health', label: 'Health', icon: 'medkit' },
  { id: 'entertainment', label: 'Fun', icon: 'film' },
  { id: 'other', label: 'Other', icon: 'apps' },
];

type AddExpensePayload = {
  type: TransactionType;
  amount: number;
  categoryKey: TransactionCategoryKey;
  description: string;
};

type AddTransactionInitialValues = {
  type: TransactionType;
  amount: number;
  categoryKey: TransactionCategoryKey;
  description?: string | null;
};

type AddExpenseSheetProps = {
  visible: boolean;
  onClose: () => void;
  categories?: ExpenseCategory[];
  onAddTransaction?: (payload: AddExpensePayload) => Promise<boolean | void> | boolean | void;
  isSubmitting?: boolean;
  initialValues?: AddTransactionInitialValues;
  isEditMode?: boolean;
  sheetTitle?: string;
  submitLabel?: string;
  fixedType?: TransactionType;
};

const defaultCategoryId: TransactionCategoryKey = 'shopping';

export function AddExpenseSheet({
  visible,
  onClose,
  categories,
  onAddTransaction,
  isSubmitting = false,
  initialValues,
  isEditMode = false,
  sheetTitle = 'Add Transaction',
  submitLabel,
  fixedType,
}: AddExpenseSheetProps) {
  const insets = useSafeAreaInsets();
  const [selectedType, setSelectedType] = useState<TransactionType>('expense');
  const [amountText, setAmountText] = useState('0.00');
  const [selectedCategoryId, setSelectedCategoryId] = useState<TransactionCategoryKey>(defaultCategoryId);
  const [description, setDescription] = useState('');

  const categoryOptions = categories && categories.length > 0 ? categories : defaultCategoryOptions;

  const effectiveType = fixedType ?? selectedType;

  const resolvedSubmitLabel =
    submitLabel ??
    (isEditMode
      ? 'Save Changes'
      : `Add ${effectiveType === 'expense' ? 'Expense' : 'Income'}`);

  useEffect(() => {
    if (!visible) {
      return;
    }

    if (initialValues) {
      setSelectedType(fixedType ?? initialValues.type);
      setAmountText(initialValues.amount.toFixed(2));
      setSelectedCategoryId(initialValues.categoryKey);
      setDescription(initialValues.description?.trim() ?? '');
      return;
    }

    setSelectedType(fixedType ?? 'expense');
    setAmountText('0.00');
    setSelectedCategoryId(categoryOptions[0]?.id ?? defaultCategoryId);
    setDescription('');
  }, [categoryOptions, fixedType, initialValues, visible]);

  useEffect(() => {
    if (!fixedType) {
      return;
    }

    if (selectedType !== fixedType) {
      setSelectedType(fixedType);
    }
  }, [fixedType, selectedType]);

  useEffect(() => {
    const categoryExists = categoryOptions.some((category) => category.id === selectedCategoryId);
    if (categoryExists) {
      return;
    }

    setSelectedCategoryId(categoryOptions[0]?.id ?? defaultCategoryId);
  }, [categoryOptions, selectedCategoryId]);

  const parsedAmount = useMemo(() => {
    const value = Number.parseFloat(amountText);
    return Number.isFinite(value) ? value : 0;
  }, [amountText]);

  if (!visible) {
    return null;
  }

  const handleClose = () => {
    onClose();
  };

  const handleAdjustAmount = (delta: number) => {
    const nextAmount = Math.max(parsedAmount + delta, 0);
    setAmountText(nextAmount.toFixed(2));
  };

  const handleChangeAmount = (text: string) => {
    const sanitized = text.replace(/[^0-9.]/g, '');
    const decimalParts = sanitized.split('.');

    if (decimalParts.length > 2) {
      return;
    }

    if (decimalParts[1] && decimalParts[1].length > 2) {
      return;
    }

    setAmountText(sanitized);
  };

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    if (parsedAmount <= 0) {
      Alert.alert('Amount required', 'Please enter a valid amount.');
      return;
    }

    const payload: AddExpensePayload = {
      type: effectiveType,
      amount: parsedAmount,
      categoryKey: selectedCategoryId,
      description: description.trim(),
    };

    const result = await onAddTransaction?.(payload);
    if (result === false) {
      return;
    }

    onClose();
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.sheet}>
        <View style={styles.headerRow}>
          <Pressable onPress={handleClose} style={styles.headerButton}>
            <Ionicons name="chevron-back" size={22} color="#1f2329" />
          </Pressable>
          <Text style={styles.headerTitle}>{sheetTitle}</Text>
          <View style={styles.headerSpacer} />
        </View>

        {fixedType ? null : (
          <>
            <Text style={styles.sectionTitle}>TRANSACTION TYPE</Text>
            <View style={styles.typeRow}>
              <Pressable
                onPress={() => setSelectedType('expense')}
                style={[styles.typeButton, selectedType === 'expense' ? styles.typeButtonSelected : styles.typeButtonIdle]}>
                <Text
                  style={[
                    styles.typeButtonLabel,
                    selectedType === 'expense' ? styles.typeButtonLabelSelected : styles.typeButtonLabelIdle,
                  ]}>
                  Expense
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setSelectedType('income')}
                style={[styles.typeButton, selectedType === 'income' ? styles.typeButtonSelected : styles.typeButtonIdle]}>
                <Text
                  style={[
                    styles.typeButtonLabel,
                    selectedType === 'income' ? styles.typeButtonLabelSelected : styles.typeButtonLabelIdle,
                  ]}>
                  Income
                </Text>
              </Pressable>
            </View>
          </>
        )}

        <ScrollView
          style={styles.formScroll}
          contentContainerStyle={[styles.formContent, { paddingBottom: Math.max(20, insets.bottom + 12) }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionTitle}>ENTER AMOUNT</Text>
          <View style={styles.amountRow}>
            <Text style={styles.currencyText}>{'\u20B9'}</Text>
            <TextInput
              keyboardType="decimal-pad"
              onChangeText={handleChangeAmount}
              placeholder="0.00"
              placeholderTextColor="#d1d3d8"
              style={styles.amountInput}
              value={amountText}
            />
            <View style={styles.amountStepper}>
              <Pressable onPress={() => handleAdjustAmount(10)} style={styles.stepperButton}>
                <Ionicons name="caret-up" size={13} color="#7c818a" />
              </Pressable>
              <Pressable onPress={() => handleAdjustAmount(-10)} style={styles.stepperButton}>
                <Ionicons name="caret-down" size={13} color="#7c818a" />
              </Pressable>
            </View>
          </View>

          <Text style={styles.sectionTitle}>SELECT CATEGORY</Text>
          <View style={styles.categoriesGrid}>
            {categoryOptions.map((category) => {
              const isSelected = selectedCategoryId === category.id;

              return (
                <Pressable
                  key={category.id}
                  onPress={() => setSelectedCategoryId(category.id)}
                  style={[styles.categoryItem, isSelected ? styles.categoryItemSelected : styles.categoryItemIdle]}>
                  <View
                    style={[
                      styles.categoryIconWrap,
                      isSelected ? styles.categoryIconWrapSelected : styles.categoryIconWrapIdle,
                    ]}>
                    <Ionicons
                      color={isSelected ? '#e8efdd' : '#6f747d'}
                      name={category.icon}
                      size={16}
                    />
                  </View>
                  <Text style={[styles.categoryLabel, isSelected ? styles.categoryLabelSelected : styles.categoryLabelIdle]}>
                    {category.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={styles.sectionTitle}>DESCRIPTION</Text>
          <TextInput
            multiline
            onChangeText={setDescription}
            placeholder="Add note (optional)"
            placeholderTextColor="#a5aab3"
            style={styles.descriptionInput}
            textAlignVertical="top"
            value={description}
          />

          <Pressable
            disabled={isSubmitting}
            onPress={handleSubmit}
            style={[styles.addButton, isSubmitting && styles.addButtonDisabled]}>
            <Ionicons name="add" size={18} color="#edf2e8" />
            <Text style={styles.addButtonText}>{isSubmitting ? 'Saving...' : resolvedSubmitLabel}</Text>
          </Pressable>
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    backgroundColor: '#f3f3f3',
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 20,
  },
  sheet: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  formScroll: {
    flex: 1,
  },
  formContent: {
    paddingBottom: 20,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  headerButton: {
    alignItems: 'center',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  headerTitle: {
    color: '#1f2329',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  headerSpacer: {
    width: 36,
  },
  sectionTitle: {
    color: '#7f858f',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 10,
  },
  typeRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 4,
  },
  typeButton: {
    alignItems: 'center',
    borderRadius: 10,
    flex: 1,
    paddingVertical: 10,
  },
  typeButtonSelected: {
    backgroundColor: '#1f2329',
  },
  typeButtonIdle: {
    backgroundColor: '#ffffff',
    borderColor: '#e0e4ea',
    borderWidth: 1,
  },
  typeButtonLabel: {
    fontSize: 13,
    fontWeight: '700',
  },
  typeButtonLabelSelected: {
    color: '#f2f3f5',
  },
  typeButtonLabelIdle: {
    color: '#5a5f69',
  },
  amountRow: {
    alignItems: 'center',
    flexDirection: 'row',
    marginBottom: 12,
  },
  currencyText: {
    color: '#596645',
    fontSize: 38,
    fontWeight: '700',
    marginRight: 10,
  },
  amountInput: {
    borderRightColor: '#d8dbe0',
    borderRightWidth: 1,
    color: '#3b3d42',
    flex: 1,
    fontSize: 58,
    fontWeight: '600',
    paddingRight: 14,
  },
  amountStepper: {
    marginLeft: 10,
  },
  stepperButton: {
    alignItems: 'center',
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  categoriesGrid: {
    columnGap: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 10,
  },
  categoryItem: {
    alignItems: 'center',
    borderRadius: 12,
    minHeight: 82,
    paddingHorizontal: 8,
    paddingVertical: 10,
    width: '22%',
  },
  categoryItemSelected: {
    backgroundColor: '#5f6d4f',
  },
  categoryItemIdle: {
    backgroundColor: '#ffffff',
    borderColor: '#eceef2',
    borderWidth: 1,
  },
  categoryIconWrap: {
    alignItems: 'center',
    borderRadius: 10,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  categoryIconWrapSelected: {
    backgroundColor: 'rgba(255, 255, 255, 0.13)',
  },
  categoryIconWrapIdle: {
    backgroundColor: '#eef0eb',
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 6,
    textAlign: 'center',
  },
  categoryLabelSelected: {
    color: '#edf2e8',
  },
  categoryLabelIdle: {
    color: '#6e737d',
  },
  descriptionInput: {
    backgroundColor: '#ffffff',
    borderColor: '#dce1e8',
    borderRadius: 12,
    borderWidth: 1,
    color: '#2d3139',
    fontSize: 15,
    fontWeight: '600',
    height: 70,
    marginBottom: 14,
    paddingHorizontal: 12,
    paddingTop: 12,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: '#5f6d4f',
    borderRadius: 12,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginTop: 8,
    paddingVertical: 13,
  },
  addButtonDisabled: {
    opacity: 0.75,
  },
  addButtonText: {
    color: '#edf2e8',
    fontSize: 16,
    fontWeight: '800',
  },
});
