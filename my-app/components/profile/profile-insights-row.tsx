import { StyleSheet, View } from 'react-native';

import type { ProfileInsight } from '@/types/profile';
import { ProfileInsightChip } from './profile-insight-chip';

type ProfileInsightsRowProps = {
  items: ProfileInsight[];
};

export function ProfileInsightsRow({ items }: ProfileInsightsRowProps) {
  return (
    <View style={styles.row}>
      {items.map((item) => (
        <ProfileInsightChip key={item.id} item={item} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
});
