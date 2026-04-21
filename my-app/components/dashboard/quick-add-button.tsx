import { Pressable, StyleSheet, Text } from 'react-native';

type QuickAddButtonProps = {
  amount: number;
  onPress?: (amount: number) => void;
  disabled?: boolean;
};

export function QuickAddButton({ amount, onPress, disabled = false }: QuickAddButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={() => onPress?.(amount)}
      style={[styles.button, disabled ? styles.buttonDisabled : undefined]}>
      <Text style={styles.currency}>{'\u20B9'}</Text>
      <Text style={styles.amount}>{amount.toLocaleString('en-IN')}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#ececec',
    borderRadius: 10,
    justifyContent: 'center',
    paddingVertical: 11,
    width: '31%',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  currency: {
    color: '#515151',
    fontSize: 10,
    fontWeight: '700',
    marginBottom: 2,
  },
  amount: {
    color: '#2f2f2f',
    fontSize: 32,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
});
