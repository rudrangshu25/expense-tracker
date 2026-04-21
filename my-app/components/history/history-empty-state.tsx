import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, Text, View } from 'react-native';

type HistoryEmptyStateProps = {
  message: string;
};

export function HistoryEmptyState({ message }: HistoryEmptyStateProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconWrap}>
        <Ionicons name="funnel" size={18} color="#7c7f86" />
      </View>
      <Text style={styles.title}>No transactions found</Text>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#ececec',
    borderRadius: 14,
    borderWidth: 1,
    marginTop: 6,
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  iconWrap: {
    alignItems: 'center',
    backgroundColor: '#e8e8eb',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    marginBottom: 10,
    width: 32,
  },
  title: {
    color: '#31343b',
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  message: {
    color: '#7f838c',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});
