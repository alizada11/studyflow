import { LinearGradient } from 'expo-linear-gradient';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import type { ReactNode } from 'react';

import { radius, spacing, typography } from '@theme';

import { useAuthTheme } from './useAuthTheme';

type AuthScreenProps = {
  children: ReactNode;
  eyebrow?: string;
  footer?: ReactNode;
  subtitle: string;
  title: string;
};

export function AuthScreen({
  children,
  eyebrow,
  footer,
  subtitle,
  title,
}: AuthScreenProps) {
  const theme = useAuthTheme();

  return (
    <LinearGradient
      colors={
        theme.colorMode === 'dark'
          ? ['#020617', '#0F172A', '#111827']
          : ['#F8FAFC', '#EFF6FF', '#FFFFFF']
      }
      style={styles.root}
    >
      <KeyboardAvoidingView
        behavior={Platform.select({ ios: 'padding', default: undefined })}
        style={styles.keyboard}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Animated.View
            entering={FadeInDown.duration(500)}
            style={styles.hero}
          >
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
              <Text
                style={[
                  styles.markText,
                  { color: theme.colors.onPrimaryContainer },
                ]}
              >
                SF
              </Text>
            </View>
            {eyebrow ? (
              <Text style={[styles.eyebrow, { color: theme.colors.primary }]}>
                {eyebrow}
              </Text>
            ) : null}
            <Text style={[styles.title, { color: theme.colors.textPrimary }]}>
              {title}
            </Text>
            <Text
              style={[styles.subtitle, { color: theme.colors.textSecondary }]}
            >
              {subtitle}
            </Text>
          </Animated.View>

          <Animated.View
            entering={FadeInDown.delay(120).duration(500)}
            style={styles.form}
          >
            {children}
          </Animated.View>

          {footer ? (
            <Animated.View
              entering={FadeInDown.delay(220).duration(500)}
              style={styles.footer}
            >
              {footer}
            </Animated.View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: spacing[6],
  },
  eyebrow: {
    ...typography.overline,
    marginTop: spacing[5],
    textTransform: 'uppercase',
  },
  footer: {
    marginTop: spacing[6],
  },
  form: {
    gap: spacing[4],
    marginTop: spacing[8],
  },
  hero: {
    alignItems: 'center',
  },
  keyboard: {
    flex: 1,
  },
  mark: {
    alignItems: 'center',
    borderRadius: radius.xl,
    borderWidth: StyleSheet.hairlineWidth,
    height: 72,
    justifyContent: 'center',
    width: 72,
  },
  markText: {
    ...typography.title,
  },
  root: {
    flex: 1,
  },
  subtitle: {
    ...typography.body,
    marginTop: spacing[3],
    maxWidth: 320,
    textAlign: 'center',
  },
  title: {
    ...typography.displayMedium,
    marginTop: spacing[2],
    textAlign: 'center',
  },
});
