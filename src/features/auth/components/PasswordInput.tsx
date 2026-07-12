import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { spacing, typography } from '@theme';

import { TextInput } from './TextInput';
import { useAuthTheme } from './useAuthTheme';

type PasswordInputProps = {
  error?: string;
  label: string;
  onBlur?: () => void;
  onChangeText: (value: string) => void;
  placeholder?: string;
  value: string;
};

export function PasswordInput({
  error,
  label,
  onBlur,
  onChangeText,
  placeholder,
  value,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);
  const theme = useAuthTheme();

  return (
    <View>
      <TextInput
        autoComplete="password"
        error={error}
        label={label}
        onBlur={onBlur}
        onChangeText={onChangeText}
        placeholder={placeholder}
        secureTextEntry={!isVisible}
        textContentType="password"
        value={value}
      />
      <Pressable
        accessibilityLabel={isVisible ? 'Hide password' : 'Show password'}
        accessibilityRole="button"
        onPress={() => setIsVisible((current) => !current)}
        style={styles.toggle}
      >
        <Text style={[styles.toggleText, { color: theme.colors.primary }]}>
          {isVisible ? 'Hide' : 'Show'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  toggle: {
    alignSelf: 'flex-end',
    marginRight: spacing[4],
    marginTop: -38,
    minHeight: 32,
    minWidth: 48,
    paddingHorizontal: spacing[2],
  },
  toggleText: {
    ...typography.bodySmall,
    fontWeight: '700',
    textAlign: 'center',
  },
});
