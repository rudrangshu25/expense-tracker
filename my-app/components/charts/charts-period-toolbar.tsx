import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ChartPeriod } from '@/types/charts';

type ChartsPeriodToolbarProps = {
  periodLabel: ChartPeriod;
  onPressPeriod: () => void;
  onPressCalendar: () => void;
};

export function ChartsPeriodToolbar({
  periodLabel,
  onPressPeriod,
  onPressCalendar,
}: ChartsPeriodToolbarProps) {
  return (
    <View style={styles.container}>
      <Pressable onPress={onPressPeriod} style={styles.periodButton}>
        <Text style={styles.periodText}>{periodLabel}</Text>
        <Ionicons name="chevron-down" size={14} color="#7a7f88" />
      </Pressable>

      <Pressable onPress={onPressCalendar} style={styles.calendarButton}>
        <Ionicons name="calendar" size={18} color="#5d636d" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  periodButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
    paddingVertical: 4,
  },
  periodText: {
    color: '#4d525b',
    fontSize: 20,
    fontWeight: '700',
  },
  calendarButton: {
    alignItems: 'center',
    backgroundColor: '#e9eaec',
    borderRadius: 10,
    height: 34,
    justifyContent: 'center',
    width: 34,
  },
});
