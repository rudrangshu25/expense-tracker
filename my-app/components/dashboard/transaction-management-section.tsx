import { StyleSheet, Text, View } from 'react-native';

import type { TransactionCategoryKey, TransactionDto } from '@/types/transaction-api';
import { DashboardTransactionRow } from './dashboard-transaction-row';

export type TransactionManagementSectionProps = {
  title: string;
  emptyMessage: string;
  transactions: TransactionDto[];
  categoryLabelMap: Record<TransactionCategoryKey, string>;
  onEditTransaction: (transaction: TransactionDto) => void;
  onDeleteTransaction: (transaction: TransactionDto) => void;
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

export function TransactionManagementSection({
  title,
  emptyMessage,
  transactions,
  categoryLabelMap,
  onEditTransaction,
  onDeleteTransaction,
}: TransactionManagementSectionProps) {
  return (
    <View style={styles.section}>
      <Text style={styles.title}>{title}</Text>

      {transactions.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>{emptyMessage}</Text>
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
    marginBottom: 16,
  },
  title: {
    color: '#3a3a3a',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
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