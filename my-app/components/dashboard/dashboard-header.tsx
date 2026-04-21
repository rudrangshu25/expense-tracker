import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type DashboardHeaderProps = {
  onPressAvatar?: () => void;
};

export function DashboardHeader({ onPressAvatar }: DashboardHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Pressable onPress={onPressAvatar} style={styles.avatar}>
          <Ionicons name="person" size={18} color="#f5f5f5" />
        </Pressable>
        <Text style={styles.title}>Expense Tracker</Text>
      </View>

      <Pressable style={styles.iconButton}>
        <Ionicons name="notifications" size={20} color="#111111" />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  leftSection: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: '#1f2b37',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  title: {
    color: '#1e1e1e',
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
});
