import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProfileActionItem } from '@/types/profile';

type ProfileActionRowProps = {
  item: ProfileActionItem;
  onPress: (item: ProfileActionItem) => void;
};

export function ProfileActionRow({ item, onPress }: ProfileActionRowProps) {
  return (
    <Pressable onPress={() => onPress(item)} style={styles.row}>
      <View style={styles.leftWrap}>
        <View style={[styles.iconWrap, { backgroundColor: item.iconBackgroundColor }]}>
          <Ionicons name={item.icon} size={16} color={item.iconColor} />
        </View>

        <View style={styles.textWrap}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={16} color="#8f949d" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  leftWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    gap: 10,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: 12,
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
  textWrap: {
    flex: 1,
  },
  title: {
    color: '#32363d',
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    color: '#8b9099',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 1,
  },
});
