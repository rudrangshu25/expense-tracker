import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet } from 'react-native';

type FloatingActionButtonProps = {
  bottomOffset: number;
  onPress?: () => void;
};

export function FloatingActionButton({ bottomOffset, onPress }: FloatingActionButtonProps) {
  return (
    <Pressable onPress={onPress} style={[styles.button, { bottom: bottomOffset }]}>
      <Ionicons name="add" size={34} color="#000000" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#e7e9ef',
    borderRadius: 32,
    borderWidth: 1,
    elevation: 8,
    height: 64,
    justifyContent: 'center',
    left: '50%',
    marginLeft: -32,
    position: 'absolute',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 12,
    width: 64,
    zIndex: 10,
  },
});
