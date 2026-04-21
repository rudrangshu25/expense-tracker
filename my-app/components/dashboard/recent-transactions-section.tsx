import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TransactionCategoryKey, TransactionDto } from '@/types/transaction-api';
import { DashboardTransactionRow } from './dashboard-transaction-row';

type RecentTransactionsSectionProps = {
  transactions: TransactionDto[];
  categoryLabelMap: Record<TransactionCategoryKey, string>;
  onEditTransaction: (transaction: TransactionDto) => void;
  onDeleteTransaction: (transaction: TransactionDto) => void;
  onPressViewAll: () => void;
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

const formatOccurredAt = (occurredAt: string): string => {
  const value = new Date(occurredAt);
  if (Number.isNaN(value.getTime())) {
    return 'Recorded';
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(value);
};

export function RecentTransactionsSection({
  transactions,
  categoryLabelMap,
  onEditTransaction,
  onDeleteTransaction,
  onPressViewAll,
}: RecentTransactionsSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>Recent Transactions</Text>
        <Pressable onPress={onPressViewAll}>
          <Text style={styles.link}>View All</Text>
        </Pressable>
      </View>

      {transactions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>No recent transactions yet.</Text>
        </View>
      ) : (
        transactions.map((transaction) => {
          const categoryLabel = categoryLabelMap[transaction.categoryKey] ?? transaction.categoryKey;
          const description = transaction.description?.trim();
          const subtitle = description
            ? `${categoryLabel} - ${formatOccurredAt(transaction.occurredAt)} - ${description}`
            : `${categoryLabel} - ${formatOccurredAt(transaction.occurredAt)}`;

          return (
            <DashboardTransactionRow
              key={transaction.transactionId}
              title={transaction.title}
              subtitle={subtitle}
              amount={`${transaction.type === 'income' ? '+' : '-'}${toCurrencyAmount(transaction.amount, transaction.currency)}`}
              amountType={transaction.type}
              onPressEdit={() => onEditTransaction(transaction)}
              onPressDelete={() => onDeleteTransaction(transaction)}
            />
          );
        })
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginBottom: 18,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  title: {
    color: '#3a3a3a',
    fontSize: 16,
    fontWeight: '700',
  },
  link: {
    color: '#6763d0',
    fontSize: 13,
    fontWeight: '700',
  },
  emptyCard: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#e8ebef',
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  emptyText: {
    color: '#8a909a',
    fontSize: 13,
    fontWeight: '600',
  },
});
