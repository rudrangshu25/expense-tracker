import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { TransactionType } from '@/types/transaction-api';

type DashboardTransactionRowProps = {
  title: string;
  subtitle: string;
  amount: string;
  amountType: TransactionType;
  onPressEdit: () => void;
  onPressDelete: () => void;
};

export function DashboardTransactionRow({
  title,
  subtitle,
  amount,
  amountType,
  onPressEdit,
  onPressDelete,
}: DashboardTransactionRowProps) {
  return (
    <View style={styles.card}>
      <View style={styles.leftBlock}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>

      <View style={styles.rightBlock}>
        <Text style={[styles.amount, amountType === 'income' ? styles.amountIncome : styles.amountExpense]}>
          {amount}
        </Text>

        <View style={styles.actionsRow}>
          <Pressable onPress={onPressEdit} style={styles.actionButton}>
            <Ionicons name="create-outline" size={15} color="#4f5d73" />
          </Pressable>
          <Pressable onPress={onPressDelete} style={styles.actionButton}>
            <Ionicons name="trash-outline" size={15} color="#b25858" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#e8ebef',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  leftBlock: {
    flex: 1,
    marginRight: 10,
  },
  title: {
    color: '#2f333b',
    fontSize: 14,
    fontWeight: '800',
  },
  subtitle: {
    color: '#848a94',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  rightBlock: {
    alignItems: 'flex-end',
  },
  amount: {
    fontSize: 14,
    fontWeight: '800',
  },
  amountIncome: {
    color: '#4f8e56',
  },
  amountExpense: {
    color: '#d65252',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 6,
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: '#eff2f5',
    borderRadius: 10,
    height: 22,
    justifyContent: 'center',
    width: 22,
  },
});
