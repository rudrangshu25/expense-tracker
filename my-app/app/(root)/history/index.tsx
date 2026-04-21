import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ApiRequestError } from '@/api/http';
import { transactionApi } from '@/api/transaction';
import {
  HistoryEmptyState,
  HistoryFilterSheet,
  historyFilterOptions,
  HistoryPeriodFilter,
  historyTransactionFilters,
  HistoryTransactionSection,
} from '@/components/history';
import { useAuth } from '@/hooks/use-auth';
import { PageTitleHeader } from '@/components/ui/page-title-header';
import type { HistoryPeriod, TransactionFilter, TransactionItem, TransactionSection } from '@/types/history';
import type { TransactionCategoryKey, TransactionDto, TransactionType } from '@/types/transaction-api';

type CategoryAppearance = {
  icon: TransactionItem['icon'];
  iconColor: string;
  iconBackgroundColor: string;
};

const categoryAppearanceByKey: Record<TransactionCategoryKey, CategoryAppearance> = {
  food: { icon: 'restaurant', iconColor: '#b1544f', iconBackgroundColor: '#f4d7d3' },
  transport: { icon: 'bus', iconColor: '#7f7a6a', iconBackgroundColor: '#e7e3d8' },
  shopping: { icon: 'bag-handle', iconColor: '#6a62bc', iconBackgroundColor: '#ded9f5' },
  housing: { icon: 'home', iconColor: '#7b7566', iconBackgroundColor: '#ece6d8' },
  utilities: { icon: 'flash', iconColor: '#656c77', iconBackgroundColor: '#dae0e8' },
  health: { icon: 'fitness', iconColor: '#ab4f54', iconBackgroundColor: '#f3d8d9' },
  entertainment: { icon: 'film', iconColor: '#7a5bb3', iconBackgroundColor: '#e5dcf2' },
  other: { icon: 'apps', iconColor: '#6f7380', iconBackgroundColor: '#e8e9ec' },
};

const isSameDay = (left: Date, right: Date): boolean => {
  return (
    left.getFullYear() === right.getFullYear() &&
    left.getMonth() === right.getMonth() &&
    left.getDate() === right.getDate()
  );
};

const getPeriodRange = (period: HistoryPeriod): { from: string; to: string } => {
  const now = new Date();
  const start = new Date(now);

  if (period === 'Today') {
    start.setHours(0, 0, 0, 0);
  } else if (period === 'Weekly') {
    start.setDate(start.getDate() - 6);
    start.setHours(0, 0, 0, 0);
  } else {
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
  }

  return {
    from: start.toISOString(),
    to: now.toISOString(),
  };
};

const formatSignedAmount = (amount: number, type: TransactionType, currency: string): string => {
  const normalizedCurrency = currency.trim().toUpperCase();
  let formatted = `${normalizedCurrency} ${amount.toFixed(2)}`;

  try {
    formatted = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: normalizedCurrency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    // Keep the fallback text when currency code is not recognized by Intl.
  }

  return `${type === 'income' ? '+' : '-'}${formatted}`;
};

const formatSectionTitle = (date: Date): string => {
  const dateLabel = new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
  }).format(date);

  const now = new Date();
  if (isSameDay(date, now)) {
    return `Today, ${dateLabel}`;
  }

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(date, yesterday)) {
    return `Yesterday, ${dateLabel}`;
  }

  const weekdayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  return `${weekdayLabel}, ${dateLabel}`;
};

const formatTransactionSubtitle = (transaction: TransactionDto): string => {
  const occurredAt = new Date(transaction.occurredAt);
  const hasValidDate = !Number.isNaN(occurredAt.getTime());
  const timeLabel = hasValidDate
    ? new Intl.DateTimeFormat('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      }).format(occurredAt)
    : null;

  const details = transaction.description?.trim();
  if (timeLabel && details) {
    return `${timeLabel} - ${details}`;
  }

  if (timeLabel) {
    return `${timeLabel} - Recorded`; 
  }

  return details && details.length > 0 ? details : 'Recorded transaction';
};

const toHistoryItem = (transaction: TransactionDto): TransactionItem => {
  const appearance = categoryAppearanceByKey[transaction.categoryKey];

  return {
    id: transaction.transactionId,
    title: transaction.title,
    subtitle: formatTransactionSubtitle(transaction),
    amount: formatSignedAmount(transaction.amount, transaction.type, transaction.currency),
    amountType: transaction.type,
    icon: appearance.icon,
    iconColor: appearance.iconColor,
    iconBackgroundColor: appearance.iconBackgroundColor,
  };
};

const toSectionKey = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const groupTransactionsIntoSections = (transactions: TransactionDto[]): TransactionSection[] => {
  const grouped = new Map<string, { date: Date; items: TransactionItem[] }>();

  transactions.forEach((transaction) => {
    const occurredAt = new Date(transaction.occurredAt);
    if (Number.isNaN(occurredAt.getTime())) {
      return;
    }

    const key = toSectionKey(occurredAt);
    const existing = grouped.get(key);

    if (!existing) {
      grouped.set(key, {
        date: occurredAt,
        items: [toHistoryItem(transaction)],
      });
      return;
    }

    existing.items.push(toHistoryItem(transaction));
  });

  return Array.from(grouped.entries()).map(([key, section]) => ({
    id: key,
    title: formatSectionTitle(section.date),
    items: section.items,
  }));
};

const resolveRequestError = (error: unknown): string => {
  if (error instanceof ApiRequestError) {
    return error.message;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return 'Could not load transactions right now.';
};

const toHistoryPeriod = (value: string | string[] | undefined): HistoryPeriod | null => {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return null;
  }

  const normalized = raw.trim().toLowerCase();

  if (normalized === 'today') {
    return 'Today';
  }

  if (normalized === 'weekly' || normalized === 'week') {
    return 'Weekly';
  }

  if (normalized === 'monthly' || normalized === 'month') {
    return 'Monthly';
  }

  return null;
};

const toTransactionFilter = (value: string | string[] | undefined): TransactionFilter | null => {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) {
    return null;
  }

  const normalized = raw.trim().toLowerCase();

  if (normalized === 'all') {
    return 'All';
  }

  if (normalized === 'income' || normalized === 'incomes') {
    return 'Income';
  }

  if (normalized === 'expense' || normalized === 'expenses') {
    return 'Expenses';
  }

  return null;
};

export default function HistoryRootScreen() {
  const searchParams = useLocalSearchParams<{ period?: string; filter?: string }>();
  const initialPeriod = toHistoryPeriod(searchParams.period) ?? 'Today';
  const initialFilter = toTransactionFilter(searchParams.filter) ?? 'All';

  const [selectedPeriod, setSelectedPeriod] = useState<HistoryPeriod>(initialPeriod);
  const [selectedFilter, setSelectedFilter] = useState<TransactionFilter>(initialFilter);
  const [isFilterSheetOpen, setIsFilterSheetOpen] = useState(false);
  const [sections, setSections] = useState<TransactionSection[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const { token } = useAuth();

  const activeTypeFilter = useMemo<TransactionType | undefined>(() => {
    if (selectedFilter === 'Income') {
      return 'income';
    }

    if (selectedFilter === 'Expenses') {
      return 'expense';
    }

    return undefined;
  }, [selectedFilter]);

  useEffect(() => {
    const nextPeriod = toHistoryPeriod(searchParams.period);
    if (nextPeriod) {
      setSelectedPeriod(nextPeriod);
    }

    const nextFilter = toTransactionFilter(searchParams.filter);
    if (nextFilter) {
      setSelectedFilter(nextFilter);
    }
  }, [searchParams.filter, searchParams.period]);

  const loadTransactions = useCallback(
    async (mode: 'default' | 'refresh' = 'default') => {
      if (!token) {
        setSections([]);
        setErrorMessage('Please sign in to view your transactions.');
        setIsLoading(false);
        setIsRefreshing(false);
        return;
      }

      if (mode === 'refresh') {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      setErrorMessage(null);

      try {
        const periodRange = getPeriodRange(selectedPeriod);
        const response = await transactionApi.list(token, {
          type: activeTypeFilter,
          from: periodRange.from,
          to: periodRange.to,
          page: 1,
          limit: 200,
        });

        setSections(groupTransactionsIntoSections(response.items));
      } catch (error) {
        setSections([]);
        setErrorMessage(resolveRequestError(error));
      } finally {
        if (mode === 'refresh') {
          setIsRefreshing(false);
        } else {
          setIsLoading(false);
        }
      }
    },
    [activeTypeFilter, selectedPeriod, token],
  );

  useEffect(() => {
    void loadTransactions('default');
  }, [loadTransactions]);

  const handleRefresh = useCallback(() => {
    void loadTransactions('refresh');
  }, [loadTransactions]);

  const visibleSections = sections;

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <View style={styles.container}>
        <View style={styles.headerWrap}>
          <PageTitleHeader title="History" />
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
            <HistoryPeriodFilter
              options={historyFilterOptions}
              selectedPeriod={selectedPeriod}
              selectedFilter={selectedFilter}
              onSelectPeriod={setSelectedPeriod}
              onOpenFilter={() => setIsFilterSheetOpen(true)}
            />

            {visibleSections.map((section) => (
              <HistoryTransactionSection key={section.id} section={section} />
            ))}

            {visibleSections.length === 0 ? (
              <HistoryEmptyState message={errorMessage ?? 'Try another period or reset your filter.'} />
            ) : null}
          </ScrollView>
        )}
      </View>

      <HistoryFilterSheet
        visible={isFilterSheetOpen}
        selectedFilter={selectedFilter}
        filters={historyTransactionFilters}
        onSelectFilter={setSelectedFilter}
        onClose={() => setIsFilterSheetOpen(false)}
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
});
