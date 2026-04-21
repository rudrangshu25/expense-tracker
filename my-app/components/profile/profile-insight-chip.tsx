import { StyleSheet, Text, View } from 'react-native';

import type { ProfileInsight } from '@/types/profile';

type ProfileInsightChipProps = {
  item: ProfileInsight;
};

export function ProfileInsightChip({ item }: ProfileInsightChipProps) {
  return (
    <View style={[styles.chip, { backgroundColor: item.backgroundColor }]}>
      <Text style={[styles.value, { color: item.color }]}>{item.value}</Text>
      <Text style={styles.label}>{item.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    borderRadius: 12,
    flex: 1,
    minHeight: 68,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  value: {
    fontSize: 18,
    fontWeight: '800',
  },
  label: {
    color: '#6f7580',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 3,
  },
});
