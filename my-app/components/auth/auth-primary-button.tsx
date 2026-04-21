import { Pressable, StyleSheet, Text } from 'react-native';

type AuthPrimaryButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
};

export function AuthPrimaryButton({ title, onPress, disabled = false }: AuthPrimaryButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && !disabled ? styles.buttonPressed : undefined, disabled ? styles.buttonDisabled : undefined]}>
      <Text style={[styles.text, disabled ? styles.textDisabled : undefined]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#5f6d4f',
    borderRadius: 12,
    justifyContent: 'center',
    marginTop: 8,
    minHeight: 50,
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonDisabled: {
    backgroundColor: '#a6ad9b',
  },
  text: {
    color: '#edf2e8',
    fontSize: 16,
    fontWeight: '800',
  },
  textDisabled: {
    color: '#f4f6f1',
  },
});
