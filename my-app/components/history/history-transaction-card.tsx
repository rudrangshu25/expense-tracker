import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { TransactionItem } from '@/types/history';

type HistoryTransactionCardProps = {
  item: TransactionItem;
};

export function HistoryTransactionCard({ item }: HistoryTransactionCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.leftBlock}>
        <View style={[styles.iconWrap, { backgroundColor: item.iconBackgroundColor }]}>
          <Ionicons name={item.icon} size={19} color={item.iconColor} />
        </View>

        <View style={styles.textBlock}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>

      <Text style={[styles.amount, item.amountType === 'income' ? styles.amountIncome : styles.amountExpense]}>
        {item.amount}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#ececec',
    borderRadius: 13,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 9,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  leftBlock: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: 10,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 15,
    height: 31,
    justifyContent: 'center',
    width: 31,
  },
  textBlock: {
    flexShrink: 1,
  },
  title: {
    color: '#333740',
    fontSize: 15,
    fontWeight: '800',
  },
  subtitle: {
    color: '#8a8f99',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  amount: {
    fontSize: 15,
    fontWeight: '800',
  },
  amountIncome: {
    color: '#4f8e56',
  },
  amountExpense: {
    color: '#d65252',
  },
});
