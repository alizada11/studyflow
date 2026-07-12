import {
  StyleSheet,
  Text,
  TextInput as RNTextInput,
  View,
  type TextInputProps as RNTextInputProps,
} from 'react-native';

import { radius, spacing, typography } from '@theme';

import { useAuthTheme } from './useAuthTheme';

type TextInputProps = RNTextInputProps & {
  error?: string;
  label: string;
};

export function TextInput({
  accessibilityLabel,
  error,
  label,
  style,
  ...props
}: TextInputProps) {
  const theme = useAuthTheme();
  const hasError = Boolean(error);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: theme.colors.textSecondary }]}>
        {label}
      </Text>
      <RNTextInput
        accessibilityLabel={accessibilityLabel ?? label}
        autoCapitalize="none"
        placeholderTextColor={theme.colors.textTertiary}
        style={[
          styles.input,
          {
            backgroundColor: theme.colors.surface,
            borderColor: hasError ? theme.colors.danger : theme.colors.border,
            color: theme.colors.textPrimary,
          },
          style,
        ]}
        {...props}
      />
      {hasError ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: theme.colors.danger }]}
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing[2],
  },
  error: {
    ...typography.caption,
  },
  input: {
    ...typography.body,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: 52,
    paddingHorizontal: spacing[4],
  },
  label: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
});
