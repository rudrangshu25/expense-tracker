import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type PageTitleHeaderProps = {
  title: string;
};

export function PageTitleHeader({ title }: PageTitleHeaderProps) {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Pressable onPress={() => router.replace('/(tabs)/home')} style={styles.backButton}>
        <Ionicons name="chevron-back" size={22} color="#1f2329" />
      </Pressable>

      <Text style={styles.title}>{title}</Text>
      <View style={styles.rightSpacer} />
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
  backButton: {
    alignItems: 'center',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  title: {
    color: '#1f2329',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  rightSpacer: {
    width: 36,
  },
});
