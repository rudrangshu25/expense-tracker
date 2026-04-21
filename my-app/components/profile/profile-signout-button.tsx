import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';

type ProfileSignoutButtonProps = {
  onPress: () => void;
  disabled?: boolean;
};

export function ProfileSignoutButton({ onPress, disabled = false }: ProfileSignoutButtonProps) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && !disabled ? styles.buttonPressed : undefined, disabled ? styles.buttonDisabled : undefined]}>
      <Ionicons name="log-out-outline" size={18} color="#a03c43" />
      <Text style={[styles.text, disabled ? styles.textDisabled : undefined]}>{disabled ? 'Signing out...' : 'Sign Out'}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#f5e7e8',
    borderRadius: 14,
    flexDirection: 'row',
    gap: 6,
    justifyContent: 'center',
    marginTop: 2,
    paddingVertical: 12,
  },
  buttonPressed: {
    opacity: 0.92,
  },
  buttonDisabled: {
    backgroundColor: '#efe2e3',
  },
  text: {
    color: '#a03c43',
    fontSize: 14,
    fontWeight: '800',
  },
  textDisabled: {
    color: '#bf777d',
  },
});
