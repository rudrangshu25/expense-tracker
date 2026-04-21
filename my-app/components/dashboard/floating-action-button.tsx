import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

type FloatingActionButtonProps = {
  bottomOffset: number;
  onPress?: () => void;
};

export function FloatingActionButton({ bottomOffset, onPress }: FloatingActionButtonProps) {
  return (
    <Pressable onPress={onPress} style={[styles.button, { bottom: bottomOffset }]}>
      <Ionicons name="add" size={30} color="#ffffff" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#7c3aed',
    borderColor: '#6d28d9',
    borderRadius: 32,
    borderWidth: 1,
    elevation: 8,
    height: 64,
    justifyContent: 'center',
    position: 'absolute',
    right: 20,
    shadowColor: '#4c1d95',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.28,
    shadowRadius: 12,
    width: 64,
    zIndex: 10,
  },
});
