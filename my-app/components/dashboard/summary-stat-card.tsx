import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { SummaryStat } from '@/types/dashboard';

type SummaryStatCardProps = {
  item: SummaryStat;
  onPress?: () => void;
};

export function SummaryStatCard({ item, onPress }: SummaryStatCardProps) {
  const isIncome = item.id === 'income';
  const iconName = item.trendDirection === 'up' ? 'arrow-up' : 'arrow-down';
  const iconColor = item.trendDirection === 'up' ? '#5b7a4a' : '#af5a5e';
  const iconBackgroundColor = item.trendDirection === 'up' ? '#e8f2df' : '#f8e3e3';

  return (
    <Pressable onPress={onPress} disabled={!onPress} style={styles.card}>
      <View style={styles.headRow}>
        <View style={[styles.iconBadge, { backgroundColor: iconBackgroundColor }]}>
          <Ionicons name={iconName} size={12} color={iconColor} />
        </View>
        <Text style={styles.label}>{item.label}</Text>
      </View>

      <Text style={styles.value}>{item.value}</Text>
      <Text style={[styles.trend, isIncome ? styles.positive : styles.negative]}>{item.trend}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e8e8e8',
    borderRadius: 16,
    borderWidth: 1,
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  headRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  iconBadge: {
    alignItems: 'center',
    borderRadius: 12,
    height: 20,
    justifyContent: 'center',
    width: 20,
  },
  label: {
    color: '#7a7a7a',
    fontSize: 13,
    fontWeight: '600',
  },
  value: {
    color: '#2b2b2b',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  trend: {
    fontSize: 12,
    fontWeight: '700',
    marginTop: 6,
  },
  positive: {
    color: '#5b7a4a',
  },
  negative: {
    color: '#af5a5e',
  },
});
