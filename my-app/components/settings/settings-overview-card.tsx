import { StyleSheet, Text, View } from 'react-native';

type SettingsOverviewCardProps = {
  title: string;
  subtitle: string;
  tag: string;
};

export function SettingsOverviewCard({ title, subtitle, tag }: SettingsOverviewCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.tagPill}>
        <Text style={styles.tagText}>{tag}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#5f6d4f',
    borderRadius: 16,
    marginBottom: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  tagPill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.16)',
    borderRadius: 16,
    marginBottom: 9,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  tagText: {
    color: '#eef2e9',
    fontSize: 11,
    fontWeight: '700',
  },
  title: {
    color: '#ffffff',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  subtitle: {
    color: '#d8e0cf',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 6,
  },
});
