import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

type IoniconName = ComponentProps<typeof Ionicons>['name'];

type AuthInputProps = {
  label: string;
  value: string;
  placeholder: string;
  onChangeText: (text: string) => void;
  icon: IoniconName;
  secureTextEntry?: boolean;
  onToggleSecure?: () => void;
};

export function AuthInput({
  label,
  value,
  placeholder,
  onChangeText,
  icon,
  secureTextEntry,
  onToggleSecure,
}: AuthInputProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>

      <View style={styles.inputWrap}>
        <Ionicons name={icon} size={18} color="#7a808a" />

        <TextInput
          autoCapitalize="none"
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#a2a7b0"
          secureTextEntry={secureTextEntry}
          style={styles.input}
          value={value}
        />

        {onToggleSecure ? (
          <Pressable onPress={onToggleSecure} style={styles.eyeButton}>
            <Ionicons name={secureTextEntry ? 'eye-off-outline' : 'eye-outline'} size={18} color="#7a808a" />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 12,
  },
  label: {
    color: '#6f7580',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    marginBottom: 6,
  },
  inputWrap: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderColor: '#dfe3e9',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 48,
    paddingHorizontal: 12,
  },
  input: {
    color: '#262a31',
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  eyeButton: {
    alignItems: 'center',
    height: 28,
    justifyContent: 'center',
    width: 28,
  },
});
