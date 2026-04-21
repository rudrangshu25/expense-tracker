import type Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiRequestError } from '@/api/http';
import { categoryApi } from '@/api/category';
import { transactionApi } from '@/api/transaction';
import { useAuth } from '@/hooks/use-auth';
import type { CategoryDto } from '@/types/category-api';
import type { SpendingCategory, SummaryStat } from '@/types/dashboard';
import type { TransactionCategoryKey, TransactionDto, TransactionType } from '@/types/transaction-api';

import {
  AddExpenseSheet,
  DashboardHeader,
  FloatingActionButton,
  RecentTransactionsSection,
  SpendingByCategory,
  SummaryCards,
  BalanceCard,
} from '@/components/dashboard';

type AddExpenseCategoryOption = {
  id: TransactionCategoryKey;
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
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

const getMonthRange = (monthOffset: number): { from: string; to: string } => {
  const now = new Date();
  const targetMonthDate = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);

  const from = new Date(targetMonthDate);
  from.setHours(0, 0, 0, 0);

  const to = new Date(targetMonthDate.getFullYear(), targetMonthDate.getMonth() + 1, 1);
  to.setHours(0, 0, 0, 0);

  return {
    from: from.toISOString(),
    to: to.toISOString(),
  };
};

const isWithinRange = (occurredAt: string, range: { from: string; to: string }): boolean => {
  const value = new Date(occurredAt).getTime();
  if (Number.isNaN(value)) {
    return false;
  }

  return value >= new Date(range.from).getTime() && value < new Date(range.to).getTime();
};

const toCurrencyAmount = (amount: number, currency: string, maximumFractionDigits = 0): string => {
  const normalizedCurrency = currency.trim().toUpperCase();

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: normalizedCurrency,
      maximumFractionDigits,
      minimumFractionDigits: maximumFractionDigits,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toFixed(maximumFractionDigits)}`;
  }
};

const calculatePercentChange = (currentValue: number, previousValue: number): number => {
  if (previousValue === 0) {
    return currentValue === 0 ? 0 : 100;
  }

  return ((currentValue - previousValue) / Math.abs(previousValue)) * 100;
};

const formatSignedPercent = (value: number): string => {
  const rounded = Number.isFinite(value) ? value : 0;
  return `${rounded >= 0 ? '+' : ''}${rounded.toFixed(1)}%`;
};

const sumTransactionTotals = (transactions: TransactionDto[]): { income: number; expense: number } => {
  return transactions.reduce(
    (acc, transaction) => {
      if (transaction.type === 'income') {
        acc.income += transaction.amount;
      } else {
        acc.expense += transaction.amount;
      }

      return acc;
    },
    { income: 0, expense: 0 },
  );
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

const toSpendingCategories = (
  categories: CategoryDto[],
  transactions: TransactionDto[],
  currency: string,
): SpendingCategory[] => {
  const expensesByCategory = new Map<TransactionCategoryKey, number>();
  let totalExpense = 0;

  transactions.forEach((transaction) => {
    if (transaction.type !== 'expense') {
      return;
    }

    const key = transaction.categoryKey as TransactionCategoryKey;
    const previous = expensesByCategory.get(key) ?? 0;
    expensesByCategory.set(key, previous + transaction.amount);
    totalExpense += transaction.amount;
  });

  const mapped = categories
    .filter((category) => (category.key as TransactionCategoryKey) in categoryFallbackTitle)
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map((category) => {
      const key = category.key as TransactionCategoryKey;
      const amount = expensesByCategory.get(key) ?? 0;

      return {
        id: key,
        name: category.label,
        amount: toCurrencyAmount(amount, currency, 0),
        progress: totalExpense > 0 ? Math.min(amount / totalExpense, 1) : 0,
        color: category.color,
      } satisfies SpendingCategory;
    });

  const nonZero = mapped.filter((item) => item.progress > 0);
  if (nonZero.length > 0) {
    return nonZero.slice(0, 4);
  }

  return mapped.slice(0, 3);
};

const defaultBalanceCardData = {
  totalBalance: toCurrencyAmount(0, 'INR', 2),
  trend: '+0.0% from last month',
};

const defaultSummaryStats: SummaryStat[] = [
  {
    id: 'income',
    label: 'Income',
    value: toCurrencyAmount(0, 'INR', 0),
    trend: '+0.0%',
    trendDirection: 'up',
  },
  {
    id: 'expenses',
    label: 'Expenses',
    value: toCurrencyAmount(0, 'INR', 0),
    trend: '+0.0%',
    trendDirection: 'up',
  },
];

type DashboardLoadMode = 'initial' | 'refresh' | 'silent';

export default function DashboardScreen() {
  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false);
  const [isCreatingTransaction, setIsCreatingTransaction] = useState(false);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [balanceCardData, setBalanceCardData] = useState(defaultBalanceCardData);
  const [summaryCardItems, setSummaryCardItems] = useState<SummaryStat[]>(defaultSummaryStats);
  const [spendingCategoryItems, setSpendingCategoryItems] = useState<SpendingCategory[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<TransactionDto[]>([]);
  const [editingTransaction, setEditingTransaction] = useState<TransactionDto | null>(null);
  const [categoryOptions, setCategoryOptions] = useState<AddExpenseCategoryOption[]>([]);
  const router = useRouter();
  const { token } = useAuth();

  const categoryLabelMap = useMemo(() => {
    return categoryOptions.reduce(
      (acc, category) => {
        acc[category.id] = category.label;
        return acc;
      },
      {} as Record<TransactionCategoryKey, string>,
    );
  }, [categoryOptions]);

  const loadDashboardData = useCallback(
    async (mode: DashboardLoadMode = 'initial'): Promise<void> => {
      if (mode === 'initial') {
        setIsInitialLoading(true);
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      }

      try {
        if (!token) {
          setBalanceCardData(defaultBalanceCardData);
          setSummaryCardItems(defaultSummaryStats);
          setSpendingCategoryItems([]);
          setRecentTransactions([]);
          setCategoryOptions([]);
          return;
        }

        const currentMonth = getMonthRange(0);
        const previousMonth = getMonthRange(-1);

        const [categoriesResponse, allTransactionsResponse] = await Promise.all([
          categoryApi.list(token),
          transactionApi.listAll(token),
        ]);

        const sortedTransactions = [...allTransactionsResponse].sort(
          (left, right) => new Date(right.occurredAt).getTime() - new Date(left.occurredAt).getTime(),
        );
        const currentTransactions = sortedTransactions.filter((transaction) =>
          isWithinRange(transaction.occurredAt, currentMonth),
        );
        const previousTransactions = sortedTransactions.filter((transaction) =>
          isWithinRange(transaction.occurredAt, previousMonth),
        );
        const categories = categoriesResponse.categories;

        const fallbackCurrency = currentTransactions[0]?.currency ?? previousTransactions[0]?.currency ?? 'INR';
        const currentTotals = sumTransactionTotals(currentTransactions);
        const previousTotals = sumTransactionTotals(previousTransactions);
        const currentBalance = currentTotals.income - currentTotals.expense;
        const previousBalance = previousTotals.income - previousTotals.expense;

        const balanceChange = calculatePercentChange(currentBalance, previousBalance);
        const incomeChange = calculatePercentChange(currentTotals.income, previousTotals.income);
        const expenseChange = calculatePercentChange(currentTotals.expense, previousTotals.expense);

        setBalanceCardData({
          totalBalance: toCurrencyAmount(currentBalance, fallbackCurrency, 2),
          trend: `${formatSignedPercent(balanceChange)} from last month`,
        });

        setSummaryCardItems([
          {
            id: 'income',
            label: 'Income',
            value: toCurrencyAmount(currentTotals.income, fallbackCurrency, 0),
            trend: formatSignedPercent(incomeChange),
            trendDirection: incomeChange >= 0 ? 'up' : 'down',
          },
          {
            id: 'expenses',
            label: 'Expenses',
            value: toCurrencyAmount(currentTotals.expense, fallbackCurrency, 0),
            trend: formatSignedPercent(expenseChange),
            trendDirection: expenseChange >= 0 ? 'up' : 'down',
          },
        ]);

        setSpendingCategoryItems(toSpendingCategories(categories, currentTransactions, fallbackCurrency));
        setRecentTransactions(sortedTransactions.slice(0, 8));
        setCategoryOptions(toDashboardCategoryOptions(categories));
      } catch (error) {
        console.warn('Failed to load dashboard data', error);
      } finally {
        if (mode === 'initial') {
          setIsInitialLoading(false);
        }

        if (mode === 'refresh') {
          setIsRefreshing(false);
        }
      }
    },
    [token],
  );

  useEffect(() => {
    void loadDashboardData('initial');
  }, [loadDashboardData]);

  const handleRefresh = useCallback(() => {
    void loadDashboardData('refresh');
  }, [loadDashboardData]);

  const resolveRequestError = (error: unknown): string => {
    if (error instanceof ApiRequestError) {
      return error.message;
    }

    if (error instanceof Error && error.message.trim().length > 0) {
      return error.message;
    }

    return 'Please try again.';
  };

  const handleSubmitTransaction = async (payload: {
    type: TransactionType;
    amount: number;
    categoryKey: TransactionCategoryKey;
    description: string;
  }): Promise<boolean> => {
    if (!token) {
      Alert.alert('Session expired', 'Please sign in again to add a transaction.');
      return false;
    }

    const cleanedDescription = payload.description.trim();
    const categoryLabel = categoryLabelMap[payload.categoryKey] ?? categoryFallbackTitle[payload.categoryKey];
    const transactionLabel = payload.type === 'income' ? 'Income' : 'Expense';
    const title =
      cleanedDescription.length > 0 ? cleanedDescription : `${categoryLabel} ${transactionLabel}`;

    setIsCreatingTransaction(true);

    try {
      if (editingTransaction) {
        await transactionApi.update(token, editingTransaction.transactionId, {
          type: payload.type,
          amount: payload.amount,
          categoryKey: payload.categoryKey,
          title,
          description: cleanedDescription.length > 0 ? cleanedDescription : undefined,
        });
      } else {
        await transactionApi.create(token, {
          type: payload.type,
          amount: payload.amount,
          categoryKey: payload.categoryKey,
          title,
          description: cleanedDescription.length > 0 ? cleanedDescription : undefined,
        });
      }

      await loadDashboardData('silent');
      setEditingTransaction(null);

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
      setIsCreatingTransaction(false);
    }
  };

  const handleDeleteTransaction = useCallback((transaction: TransactionDto) => {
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
              await loadDashboardData('silent');
            } catch (error) {
              Alert.alert('Could not delete transaction', resolveRequestError(error));
            }
          })();
        },
      },
    ]);
  }, [loadDashboardData, resolveRequestError, token]);

  const handleOpenEditTransaction = useCallback((transaction: TransactionDto) => {
    setEditingTransaction(transaction);
    setIsAddExpenseOpen(true);
  }, []);

  const handleOpenCreateTransaction = () => {
    setEditingTransaction(null);
    setIsAddExpenseOpen(true);
  };

  const handlePressSummaryCard = useCallback(
    (item: SummaryStat) => {
      if (item.id === 'income') {
        router.push('/(tabs)/income');
        return;
      }

      if (item.id === 'expenses') {
        router.push('/(tabs)/expense');
      }
    },
    [router],
  );

  const handleViewAllTransactions = useCallback(() => {
    router.push('/(tabs)/history?filter=All&period=Monthly');
  }, [router]);

  const handleViewAllCategories = useCallback(() => {
    router.push('/(tabs)/charts');
  }, [router]);

  const handleCloseTransactionSheet = () => {
    setIsAddExpenseOpen(false);
    setEditingTransaction(null);
  };

  const createInitialValues = editingTransaction
    ? {
      type: editingTransaction.type,
      amount: editingTransaction.amount,
      categoryKey: editingTransaction.categoryKey,
      description: editingTransaction.description,
    }
    : undefined;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <DashboardHeader onPressAvatar={() => router.push('/(tabs)/profile')} />
        </View>

        {isInitialLoading ? (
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
            <BalanceCard totalBalance={balanceCardData.totalBalance} trend={balanceCardData.trend} />
            <SummaryCards items={summaryCardItems} onPressItem={handlePressSummaryCard} />
            <RecentTransactionsSection
              transactions={recentTransactions}
              categoryLabelMap={categoryLabelMap}
              onEditTransaction={handleOpenEditTransaction}
              onDeleteTransaction={handleDeleteTransaction}
              onPressViewAll={handleViewAllTransactions}
            />
            <SpendingByCategory items={spendingCategoryItems} onPressViewAll={handleViewAllCategories} />
          </ScrollView>
        )}

        <FloatingActionButton bottomOffset={24} onPress={handleOpenCreateTransaction} />

        <AddExpenseSheet
          visible={isAddExpenseOpen}
          onClose={handleCloseTransactionSheet}
          categories={categoryOptions}
          isSubmitting={isCreatingTransaction}
          onAddTransaction={handleSubmitTransaction}
          initialValues={createInitialValues}
          isEditMode={Boolean(editingTransaction)}
          sheetTitle={editingTransaction ? 'Edit Transaction' : 'Add Transaction'}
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
