import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

import type { CategorySpending } from '@/types/charts';

type CategorySpendingRowProps = {
  item: CategorySpending;
};

export function CategorySpendingRow({ item }: CategorySpendingRowProps) {
  return (
    <View style={styles.rowCard}>
      <View style={styles.leftWrap}>
        <View style={[styles.iconWrap, { backgroundColor: item.iconBackgroundColor }]}>
          <Ionicons name={item.icon} size={14} color={item.iconColor} />
        </View>

        <View>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.shareText}>{item.shareLabel}</Text>
        </View>
      </View>

      <View style={styles.rightWrap}>
        <Text style={styles.amount}>{item.amount}</Text>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { backgroundColor: item.color, width: `${item.percent}%` }]} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowCard: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#eceef2',
    borderRadius: 11,
    borderWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  leftWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 9,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  name: {
    color: '#34373d',
    fontSize: 13,
    fontWeight: '700',
  },
  shareText: {
    color: '#9b9fa8',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 2,
  },
  rightWrap: {
    alignItems: 'flex-end',
    width: 98,
  },
  amount: {
    color: '#52565d',
    fontSize: 12,
    fontWeight: '700',
  },
  progressTrack: {
    backgroundColor: '#e4e7eb',
    borderRadius: 99,
    height: 4,
    marginTop: 6,
    width: 84,
  },
  progressFill: {
    borderRadius: 99,
    height: '100%',
  },
});
