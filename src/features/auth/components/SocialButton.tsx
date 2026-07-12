import { Pressable, StyleSheet, Text, View } from 'react-native';

import { radius, spacing, typography } from '@theme';

import { useAuthTheme } from './useAuthTheme';

type SocialButtonProps = {
  disabled?: boolean;
  label: string;
  onPress?: () => void;
};

export function SocialButton({ disabled, label, onPress }: SocialButtonProps) {
  const theme = useAuthTheme();

  return (
    <Pressable
      accessibilityHint="Google authentication is not enabled yet."
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.border,
          opacity: disabled ? 0.55 : pressed ? 0.82 : 1,
        },
      ]}
    >
      <View
        accessibilityElementsHidden
        importantForAccessibility="no"
        style={[styles.mark, { borderColor: theme.colors.borderStrong }]}
      >
        <Text style={[styles.markText, { color: theme.colors.textPrimary }]}>
          G
        </Text>
      </View>
      <Text style={[styles.label, { color: theme.colors.textPrimary }]}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: 'row',
    gap: spacing[3],
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: spacing[5],
  },
  label: {
    ...typography.button,
  },
  mark: {
    alignItems: 'center',
    borderRadius: radius.full,
    borderWidth: StyleSheet.hairlineWidth,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  markText: {
    ...typography.caption,
    fontWeight: '700',
  },
});
