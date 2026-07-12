import { Redirect } from 'expo-router';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { useAuth } from '@features/auth/context/AuthProvider';
import { spacing, typography } from '@theme';

import { useAuthTheme } from '../components/useAuthTheme';

export function SplashScreen() {
  const { isAuthenticated, isLoading } = useAuth();
  const theme = useAuthTheme();

  if (!isLoading) {
    return <Redirect href={isAuthenticated ? '/(home)' : '/(auth)/welcome'} />;
  }

  return (
    <View style={[styles.root, { backgroundColor: theme.colors.background }]}>
      <Animated.View entering={FadeIn.duration(500)} style={styles.content}>
        <View
          accessibilityElementsHidden
          importantForAccessibility="no"
          style={[
            styles.mark,
            {
              backgroundColor: theme.colors.primaryContainer,
              borderColor: theme.colors.border,
            },
          ]}
        >
          <Text style={[styles.markText, { color: theme.colors.primary }]}>
            SF
          </Text>
        </View>
        <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
          StudyFlow
        </Text>
        <ActivityIndicator
          accessibilityLabel="Loading StudyFlow"
          color={theme.colors.primary}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    gap: spacing[5],
  },
  mark: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    height: 80,
    justifyContent: 'center',
    width: 80,
  },
  markText: {
    ...typography.title,
  },
  root: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: spacing[6],
  },
  title: {
    ...typography.h2,
  },
});
