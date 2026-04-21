import { StyleSheet, Text, View } from 'react-native';

import type { ProfileActionItem, ProfileActionSection } from '@/types/profile';
import { ProfileActionRow } from './profile-action-row';

type ProfileActionsSectionProps = {
  section: ProfileActionSection;
  onPressAction: (item: ProfileActionItem) => void;
};

export function ProfileActionsSection({ section, onPressAction }: ProfileActionsSectionProps) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.sectionTitle}>{section.title}</Text>

      <View style={styles.card}>
        {section.items.map((item, index) => (
          <View key={item.id} style={index !== section.items.length - 1 ? styles.rowDivider : undefined}>
            <ProfileActionRow item={item} onPress={onPressAction} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginBottom: 12,
  },
  sectionTitle: {
    color: '#878d96',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.9,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  card: {
    backgroundColor: '#ffffff',
    borderColor: '#e8e8e8',
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  rowDivider: {
    borderBottomColor: '#ececef',
    borderBottomWidth: 1,
  },
});
