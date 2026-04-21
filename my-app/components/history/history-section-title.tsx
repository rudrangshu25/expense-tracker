import { StyleSheet, Text, View } from 'react-native';

type HistorySectionTitleProps = {
  title: string;
};

export function HistorySectionTitle({ title }: HistorySectionTitleProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 9,
    marginTop: 8,
  },
  title: {
    color: '#9297a0',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});
