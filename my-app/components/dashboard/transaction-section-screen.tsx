import type Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { categoryApi } from '@/api/category';
import { ApiRequestError } from '@/api/http';
import { transactionApi } from '@/api/transaction';
import type { CategoryDto } from '@/types/category-api';
import type { TransactionCategoryKey, TransactionDto, TransactionType } from '@/types/transaction-api';
import { useAuth } from '@/hooks/use-auth';
import { PageTitleHeader } from '@/components/ui/page-title-header';
import { AddExpenseSheet } from './add-transaction-sheet';
import { ExpenseTransactionsSection } from './expense-transactions-section';
import { FloatingActionButton } from './floating-action-button';
import { IncomeTransactionsSection } from './income-transactions-section';

type AddExpenseCategoryOption = {
  id: TransactionCategoryKey;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
};

type TransactionSectionScreenProps = {
  title: string;
  transactionType: TransactionType;
};

const categoryFallbackTitle: Record<TransactionCategoryKey, string> = {
  food: 'Food & Dining',
  transport: 'Transport',
  shopping: 'Shopping',
  housing: 'Housing',
  utilities: 'Utilities',
  health: 'Health',
  entertainment: 'Entertainment',
  other: 'Other',
};

const toDashboardCategoryOptions = (categories: CategoryDto[]): AddExpenseCategoryOption[] => {
  return categories
    .map((category) => ({
      id: category.key as TransactionCategoryKey,
      label: category.label,
      icon: category.icon as React.ComponentProps<typeof Ionicons>['name'],
    }))
    .filter((category) => category.id in categoryFallbackTitle);
};

const resolveRequestError = (error: unknown): string => {
  if (error instanceof ApiRequestError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Please try again.';
};

export function TransactionSectionScreen({ title, transactionType }: TransactionSectionScreenProps) {
  const { token } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [categoryOptions, setCategoryOptions] = useState<AddExpenseCategoryOption[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<TransactionDto | null>(null);

  const categoryLabelMap = useMemo(() => {
    return categoryOptions.reduce(
      (acc, category) => {
        acc[category.id] = category.label;
        return acc;
      },
      {} as Record<TransactionCategoryKey, string>,
    );
  }, [categoryOptions]);

  const loadTransactions = useCallback(
    async (mode: 'default' | 'refresh' | 'silent' = 'default') => {
      if (mode === 'default') {
        setIsLoading(true);
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      }

      try {
        if (!token) {
          setTransactions([]);
          setCategoryOptions([]);
          return;
        }

        const [categoriesResponse, transactionsResponse] = await Promise.all([
          categoryApi.list(token),
          transactionApi.listAll(token, { type: transactionType }),
        ]);

        const sorted = [...transactionsResponse].sort(
          (left, right) => new Date(right.occurredAt).getTime() - new Date(left.occurredAt).getTime(),
        );

        setTransactions(sorted);
        setCategoryOptions(toDashboardCategoryOptions(categoriesResponse.categories));
      } catch (error) {
        Alert.alert('Could not load transactions', resolveRequestError(error));
      } finally {
        if (mode === 'default') {
          setIsLoading(false);
        }

        if (mode === 'refresh') {
          setIsRefreshing(false);
        }
      }
    },
    [token, transactionType],
  );

  useEffect(() => {
    void loadTransactions('default');
  }, [loadTransactions]);

  const handleRefresh = useCallback(() => {
    void loadTransactions('refresh');
  }, [loadTransactions]);

  const handleDeleteTransaction = useCallback(
    (transaction: TransactionDto) => {
      if (!token) {
        Alert.alert('Session expired', 'Please sign in again to continue.');
        return;
      }

      Alert.alert('Delete transaction', 'This action cannot be undone.', [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void (async () => {
              try {
                await transactionApi.remove(token, transaction.transactionId);
                await loadTransactions('silent');
              } catch (error) {
                Alert.alert('Could not delete transaction', resolveRequestError(error));
              }
            })();
          },
        },
      ]);
    },
    [loadTransactions, token],
  );

  const handleOpenEdit = useCallback((transaction: TransactionDto) => {
    setEditingTransaction(transaction);
    setIsSheetOpen(true);
  }, []);

  const handleOpenCreate = () => {
    setEditingTransaction(null);
    setIsSheetOpen(true);
  };

  const handleCloseSheet = () => {
    setEditingTransaction(null);
    setIsSheetOpen(false);
  };

  const handleSubmitTransaction = async (payload: {
    type: TransactionType;
    amount: number;
    categoryKey: TransactionCategoryKey;
    description: string;
  }): Promise<boolean> => {
    if (!token) {
      Alert.alert('Session expired', 'Please sign in again to continue.');
      return false;
    }

    const normalizedType = transactionType;
    const cleanedDescription = payload.description.trim();
    const categoryLabel = categoryLabelMap[payload.categoryKey] ?? categoryFallbackTitle[payload.categoryKey];
    const transactionLabel = normalizedType === 'income' ? 'Income' : 'Expense';
    const titleText = cleanedDescription.length > 0 ? cleanedDescription : `${categoryLabel} ${transactionLabel}`;

    setIsSubmitting(true);

    try {
      if (editingTransaction) {
        await transactionApi.update(token, editingTransaction.transactionId, {
          type: normalizedType,
          amount: payload.amount,
          categoryKey: payload.categoryKey,
          title: titleText,
          description: cleanedDescription.length > 0 ? cleanedDescription : undefined,
        });
      } else {
        await transactionApi.create(token, {
          type: normalizedType,
          amount: payload.amount,
          categoryKey: payload.categoryKey,
          title: titleText,
          description: cleanedDescription.length > 0 ? cleanedDescription : undefined,
        });
      }

      await loadTransactions('silent');
      setEditingTransaction(null);
      setIsSheetOpen(false);

      Alert.alert(
        editingTransaction ? 'Transaction Updated' : `${transactionLabel} Added`,
        `₹ ${payload.amount.toFixed(2)} saved for ${categoryLabel}.`,
      );

      return true;
    } catch (error) {
      Alert.alert(
        editingTransaction ? 'Could not update transaction' : `Could not add ${transactionLabel.toLowerCase()}`,
        resolveRequestError(error),
      );
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const initialValues = editingTransaction
    ? {
        type: editingTransaction.type,
        amount: editingTransaction.amount,
        categoryKey: editingTransaction.categoryKey,
        description: editingTransaction.description,
      }
    : {
        type: transactionType,
        amount: 0,
        categoryKey: (categoryOptions[0]?.id ?? 'other') as TransactionCategoryKey,
        description: '',
      };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <PageTitleHeader title={title} />
        </View>

        {isLoading ? (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#5f6d4f" />
          </View>
        ) : (
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.content}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefreshing}
                onRefresh={handleRefresh}
                tintColor="#5f6d4f"
                colors={['#5f6d4f']}
              />
            }>
            {transactionType === 'income' ? (
              <IncomeTransactionsSection
                transactions={transactions}
                categoryLabelMap={categoryLabelMap}
                onEditTransaction={handleOpenEdit}
                onDeleteTransaction={handleDeleteTransaction}
              />
            ) : (
              <ExpenseTransactionsSection
                transactions={transactions}
                categoryLabelMap={categoryLabelMap}
                onEditTransaction={handleOpenEdit}
                onDeleteTransaction={handleDeleteTransaction}
              />
            )}
          </ScrollView>
        )}

        <FloatingActionButton bottomOffset={24} onPress={handleOpenCreate} />

        <AddExpenseSheet
          visible={isSheetOpen}
          onClose={handleCloseSheet}
          categories={categoryOptions}
          isSubmitting={isSubmitting}
          onAddTransaction={handleSubmitTransaction}
          initialValues={initialValues}
          isEditMode={Boolean(editingTransaction)}
          sheetTitle={editingTransaction ? `Edit ${transactionType === 'income' ? 'Income' : 'Expense'}` : `Add ${transactionType === 'income' ? 'Income' : 'Expense'}`}
          submitLabel={editingTransaction ? 'Save Changes' : `Add ${transactionType === 'income' ? 'Income' : 'Expense'}`}
          fixedType={transactionType}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#f3f3f3',
    flex: 1,
  },
  container: {
    flex: 1,
    position: 'relative',
  },
  headerWrap: {
    paddingHorizontal: 14,
    paddingTop: 12,
  },
  scroll: {
    flex: 1,
  },
  loaderContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  content: {
    paddingBottom: 24,
    paddingHorizontal: 14,
    paddingTop: 0,
  },
});
