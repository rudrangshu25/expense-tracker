import type Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { budgetApi } from '@/api/budget';
import { categoryApi } from '@/api/category';
import { ApiRequestError } from '@/api/http';
import { transactionApi } from '@/api/transaction';
import {
  chartPeriods,
  ChartsPeriodSheet,
  ChartsPeriodToolbar,
  BudgetUsageCard,
  MonthlySpendingCard,
  TopCategoriesSection,
} from '@/components/charts';
import { useAuth } from '@/hooks/use-auth';
import { PageTitleHeader } from '@/components/ui/page-title-header';
import type { CategoryDto } from '@/types/category-api';
import type { CategorySpending, ChartPeriod, ChartSnapshot } from '@/types/charts';
import type { TransactionCategoryKey, TransactionDto } from '@/types/transaction-api';

type CategoryVisual = {
  label: string;
  color: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
};

type PeriodRange = {
  currentFrom: Date;
  currentTo: Date;
  previousFrom: Date;
  previousTo: Date;
};

const DAY_IN_MS = 24 * 60 * 60 * 1000;

const fallbackCategoryVisuals: Record<TransactionCategoryKey, CategoryVisual> = {
  food: { label: 'Food & Dining', color: '#5f6d4f', icon: 'restaurant' },
  transport: { label: 'Transport', color: '#6352cf', icon: 'bus' },
  shopping: { label: 'Shopping', color: '#7a776f', icon: 'bag-handle' },
  housing: { label: 'Housing', color: '#959ba5', icon: 'home' },
  utilities: { label: 'Utilities', color: '#6e8fb2', icon: 'flash' },
  health: { label: 'Health', color: '#5f8d7a', icon: 'medkit' },
  entertainment: { label: 'Entertainment', color: '#8a6eb3', icon: 'film' },
  other: { label: 'Other', color: '#8f8f8f', icon: 'apps' },
};

const summaryLabelByPeriod: Record<ChartPeriod, string> = {
  'Monthly Spending': 'Total Spent this Month',
  'Weekly Spending': 'Total Spent this Week',
  'Yearly Spending': 'Total Spent this Year',
};

const previousPeriodLabelByPeriod: Record<ChartPeriod, string> = {
  'Monthly Spending': 'last month',
  'Weekly Spending': 'last week',
  'Yearly Spending': 'last year',
};

const toCurrencyAmount = (amount: number, currency: string): string => {
  const normalizedCurrency = currency.trim().toUpperCase();

  try {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: normalizedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${normalizedCurrency} ${amount.toFixed(2)}`;
  }
};

const toRgba = (hexColor: string, alpha: number): string => {
  const hex = hexColor.trim().replace('#', '');

  const normalizedHex =
    hex.length === 3
      ? hex
          .split('')
          .map((part) => `${part}${part}`)
          .join('')
      : hex;

  if (!/^[0-9a-fA-F]{6}$/.test(normalizedHex)) {
    return `rgba(226, 230, 234, ${alpha})`;
  }

  const red = Number.parseInt(normalizedHex.slice(0, 2), 16);
  const green = Number.parseInt(normalizedHex.slice(2, 4), 16);
  const blue = Number.parseInt(normalizedHex.slice(4, 6), 16);

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
};

const getPeriodRange = (period: ChartPeriod): PeriodRange => {
  const now = new Date();

  if (period === 'Weekly Spending') {
    const currentTo = now;
    const currentFrom = new Date(now.getTime() - 6 * DAY_IN_MS);
    currentFrom.setHours(0, 0, 0, 0);

    const previousTo = new Date(currentFrom.getTime() - 1);
    const previousFrom = new Date(previousTo.getTime() - 6 * DAY_IN_MS);
    previousFrom.setHours(0, 0, 0, 0);

    return {
      currentFrom,
      currentTo,
      previousFrom,
      previousTo,
    };
  }

  if (period === 'Yearly Spending') {
    const currentFrom = new Date(now.getFullYear(), 0, 1);
    currentFrom.setHours(0, 0, 0, 0);

    const elapsed = now.getTime() - currentFrom.getTime();
    const previousFrom = new Date(now.getFullYear() - 1, 0, 1);
    previousFrom.setHours(0, 0, 0, 0);

    const startOfCurrentYear = new Date(now.getFullYear(), 0, 1).getTime();
    const previousTo = new Date(
      Math.min(previousFrom.getTime() + elapsed, startOfCurrentYear - 1),
    );

    return {
      currentFrom,
      currentTo: now,
      previousFrom,
      previousTo,
    };
  }

  const currentFrom = new Date(now.getFullYear(), now.getMonth(), 1);
  currentFrom.setHours(0, 0, 0, 0);

  const elapsed = now.getTime() - currentFrom.getTime();
  const previousFrom = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  previousFrom.setHours(0, 0, 0, 0);

  const startOfCurrentMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
  const previousTo = new Date(
    Math.min(previousFrom.getTime() + elapsed, startOfCurrentMonth - 1),
  );

  return {
    currentFrom,
    currentTo: now,
    previousFrom,
    previousTo,
  };
};

const getPeriodBudgetAmount = (period: ChartPeriod, monthlyLimit: number): number => {
  if (period === 'Weekly Spending') {
    return monthlyLimit / 4.345;
  }

  if (period === 'Yearly Spending') {
    return monthlyLimit * 12;
  }

  return monthlyLimit;
};

const toEmptySnapshot = (period: ChartPeriod): ChartSnapshot => ({
  summary: {
    label: summaryLabelByPeriod[period],
    amount: toCurrencyAmount(0, 'INR'),
    trend: `No spending yet compared to ${previousPeriodLabelByPeriod[period]}`,
    trendDirection: 'down',
  },
  budgetUsedPercent: 0,
  budgetSegments: [],
  topCategories: [],
});

const sumExpenseAmount = (transactions: TransactionDto[]): number => {
  return transactions.reduce((sum, transaction) => sum + transaction.amount, 0);
};

const resolveCategoryVisual = (
  categoryKey: TransactionCategoryKey,
  categoryMap: Map<string, CategoryDto>,
): CategoryVisual => {
  const fromApi = categoryMap.get(categoryKey);
  if (!fromApi) {
    return fallbackCategoryVisuals[categoryKey];
  }

  return {
    label: fromApi.label,
    color: fromApi.color,
    icon: fromApi.icon as React.ComponentProps<typeof Ionicons>['name'],
  };
};

const buildChartSnapshot = (params: {
  period: ChartPeriod;
  categories: CategoryDto[];
  currentTransactions: TransactionDto[];
  previousTransactions: TransactionDto[];
  monthlyLimit: number;
  currency: string;
}): ChartSnapshot => {
  const { period, categories, currentTransactions, previousTransactions, monthlyLimit, currency } = params;

  const categoryMap = new Map(categories.map((category) => [category.key, category]));

  const totalSpent = sumExpenseAmount(currentTransactions);
  const previousSpent = sumExpenseAmount(previousTransactions);
  const amountDelta = totalSpent - previousSpent;
  const changePercent =
    previousSpent === 0
      ? totalSpent === 0
        ? 0
        : 100
      : (Math.abs(amountDelta) / Math.abs(previousSpent)) * 100;

  let trend = `No change from ${previousPeriodLabelByPeriod[period]}`;
  if (amountDelta > 0) {
    trend = `${changePercent.toFixed(1)}% more than ${previousPeriodLabelByPeriod[period]}`;
  } else if (amountDelta < 0) {
    trend = `${changePercent.toFixed(1)}% less than ${previousPeriodLabelByPeriod[period]}`;
  }

  const expenseByCategory = new Map<TransactionCategoryKey, number>();
  currentTransactions.forEach((transaction) => {
    const key = transaction.categoryKey as TransactionCategoryKey;
    const previousAmount = expenseByCategory.get(key) ?? 0;
    expenseByCategory.set(key, previousAmount + transaction.amount);
  });

  const rankedCategories = Array.from(expenseByCategory.entries()).sort((left, right) => right[1] - left[1]);

  const categoriesForView: [TransactionCategoryKey, number][] =
    rankedCategories.length > 0
      ? rankedCategories.slice(0, 4)
      : (Object.keys(fallbackCategoryVisuals) as TransactionCategoryKey[])
          .slice(0, 4)
          .map((key) => [key, 0]);

  const topCategories: CategorySpending[] = categoriesForView.map(([categoryKey, amount]) => {
    const visual = resolveCategoryVisual(categoryKey, categoryMap);
    const percent = totalSpent > 0 ? Math.round((amount / totalSpent) * 100) : 0;

    return {
      id: categoryKey,
      name: visual.label,
      shareLabel: `${percent}% of total`,
      amount: toCurrencyAmount(amount, currency),
      percent,
      color: visual.color,
      icon: visual.icon,
      iconBackgroundColor: toRgba(visual.color, 0.2),
      iconColor: visual.color,
    };
  });

  const periodBudget = getPeriodBudgetAmount(period, monthlyLimit);
  const effectivePeriodBudget =
    periodBudget > 0 ? periodBudget : totalSpent > 0 ? totalSpent : 0;
  const usedPercent =
    effectivePeriodBudget > 0
      ? Math.min(999, Number(((totalSpent / effectivePeriodBudget) * 100).toFixed(0)))
      : 0;

  const donutUsedPercent = Math.max(0, Math.min(100, usedPercent));
  const isOverBudget = periodBudget > 0 && usedPercent > 100;
  const budgetSegments =
    donutUsedPercent > 0
      ? [
          {
            id: 'budget-used',
            label: 'Budget Used',
            percent: donutUsedPercent,
            color: isOverBudget ? '#b25858' : '#5f6d4f',
          },
        ]
      : [];

  return {
    summary: {
      label: summaryLabelByPeriod[period],
      amount: toCurrencyAmount(totalSpent, currency),
      trend,
      trendDirection: amountDelta > 0 ? 'up' : 'down',
    },
    budgetUsedPercent: usedPercent,
    budgetSegments,
    topCategories,
  };
};

const resolveRequestError = (error: unknown): string => {
  if (error instanceof ApiRequestError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Unable to load chart data right now.';
};

export default function ChartsRootScreen() {
  const { token } = useAuth();
  const [selectedPeriod, setSelectedPeriod] = useState<ChartPeriod>('Monthly Spending');
  const [isPeriodSheetOpen, setIsPeriodSheetOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [chartSnapshots, setChartSnapshots] = useState<Record<ChartPeriod, ChartSnapshot>>({
    'Monthly Spending': toEmptySnapshot('Monthly Spending'),
    'Weekly Spending': toEmptySnapshot('Weekly Spending'),
    'Yearly Spending': toEmptySnapshot('Yearly Spending'),
  });

  const loadChartSnapshot = useCallback(
    async (mode: 'default' | 'refresh' = 'default') => {
      if (!token) {
        setIsLoading(false);
        setIsRefreshing(false);
        setErrorMessage('Please sign in to view chart analytics.');
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setErrorMessage(null);

      try {
        const range = getPeriodRange(selectedPeriod);

        const [categoriesResponse, budgetResponse, currentTransactions, previousTransactions] = await Promise.all([
          categoryApi.list(token),
          budgetApi.get(token),
          transactionApi.listAll(token, {
            type: 'expense',
            from: range.currentFrom.toISOString(),
            to: range.currentTo.toISOString(),
          }),
          transactionApi.listAll(token, {
            type: 'expense',
            from: range.previousFrom.toISOString(),
            to: range.previousTo.toISOString(),
          }),
        ]);

        const currency = budgetResponse.budget.currency || currentTransactions[0]?.currency || 'INR';
        const snapshot = buildChartSnapshot({
          period: selectedPeriod,
          categories: categoriesResponse.categories,
          currentTransactions,
          previousTransactions,
          monthlyLimit: budgetResponse.budget.monthlyLimit,
          currency,
        });

        setChartSnapshots((previous) => ({
          ...previous,
          [selectedPeriod]: snapshot,
        }));
      } catch (error) {
        setErrorMessage(resolveRequestError(error));
      } finally {
        if (mode === 'refresh') {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    },
    [selectedPeriod, token],
  );

  useEffect(() => {
    void loadChartSnapshot('default');
  }, [loadChartSnapshot]);

  const handleRefresh = useCallback(() => {
    void loadChartSnapshot('refresh');
  }, [loadChartSnapshot]);

  const chartSnapshot = useMemo(() => chartSnapshots[selectedPeriod], [chartSnapshots, selectedPeriod]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <PageTitleHeader title="Charts" />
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
            <ChartsPeriodToolbar
              periodLabel={selectedPeriod}
              onPressPeriod={() => setIsPeriodSheetOpen(true)}
              onPressCalendar={() => Alert.alert('Calendar', 'Date range picker will be added next.')}
            />

            {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

            <MonthlySpendingCard summary={chartSnapshot.summary} />
            <BudgetUsageCard
              usedPercent={chartSnapshot.budgetUsedPercent}
              segments={chartSnapshot.budgetSegments}
            />
            <TopCategoriesSection items={chartSnapshot.topCategories} />
          </ScrollView>
        )}
      </View>

      <ChartsPeriodSheet
        visible={isPeriodSheetOpen}
        options={chartPeriods}
        selectedPeriod={selectedPeriod}
        onSelectPeriod={setSelectedPeriod}
        onClose={() => setIsPeriodSheetOpen(false)}
      />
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
    paddingBottom: 10,
    paddingHorizontal: 12,
    paddingTop: 0,
  },
  errorText: {
    color: '#b25858',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
});
