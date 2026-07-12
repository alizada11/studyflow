import { ActivityIndicator, Modal, StyleSheet, Text, View } from 'react-native';

import { radius, spacing, typography } from '@theme';

import { useAuthTheme } from './useAuthTheme';

type LoadingOverlayProps = {
  message?: string;
  visible: boolean;
};

export function LoadingOverlay({
  message = 'Working securely...',
  visible,
}: LoadingOverlayProps) {
  const theme = useAuthTheme();

  return (
    <Modal animationType="fade" transparent visible={visible}>
      <View
        style={[styles.backdrop, { backgroundColor: theme.colors.overlay }]}
      >
        <View
          accessibilityLiveRegion="polite"
          style={[styles.panel, { backgroundColor: theme.colors.surface }]}
        >
          <ActivityIndicator color={theme.colors.primary} size="large" />
          <Text style={[styles.message, { color: theme.colors.textSecondary }]}>
            {message}
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing[6],
  },
  message: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  panel: {
    alignItems: 'center',
    borderRadius: radius.xl,
    gap: spacing[4],
    padding: spacing[6],
    width: '100%',
  },
});
