import { zodResolver } from '@hookform/resolvers/zod';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { exchangePasswordResetCode, updatePassword } from '@services/auth';
import { spacing, typography } from '@theme';

import {
  AuthScreen,
  LoadingOverlay,
  PasswordInput,
  PrimaryButton,
} from '../components';
import { useAuthTheme } from '../components/useAuthTheme';
import { resetPasswordSchema, type ResetPasswordFormValues } from '../schemas';

const firstParamValue = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

export function ResetPasswordScreen() {
  const theme = useAuthTheme();
  const params = useLocalSearchParams<{
    code?: string | string[];
  }>();
  const code = useMemo(() => firstParamValue(params.code), [params.code]);
  const [exchangeError, setExchangeError] = useState<string | null>(null);
  const [isExchangingCode, setIsExchangingCode] = useState(Boolean(code));

  const {
    control,
    formState: { errors, isSubmitting },
    handleSubmit,
    setError,
  } = useForm<ResetPasswordFormValues>({
    defaultValues: {
      confirmPassword: '',
      password: '',
    },
    resolver: zodResolver(resetPasswordSchema),
  });

  useEffect(() => {
    if (!code) {
      return;
    }

    const exchangeCode = async () => {
      const result = await exchangePasswordResetCode(code);

      if (!result.ok) {
        setExchangeError(result.error.message);
      }

      setIsExchangingCode(false);
    };

    void exchangeCode();
  }, [code]);

  const onSubmit = handleSubmit(async ({ password }) => {
    const result = await updatePassword(password);

    if (!result.ok) {
      setError('root', { message: result.error.message });
      return;
    }

    router.replace('/(home)');
  });

  return (
    <AuthScreen
      eyebrow="Secure reset"
      footer={
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/(auth)/login')}
        >
          <Text style={[styles.footerText, { color: theme.colors.primary }]}>
            Return to sign in
          </Text>
        </Pressable>
      }
      subtitle="Choose a new password for your StudyFlow account."
      title="Create new password"
    >
      {exchangeError ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: theme.colors.danger }]}
        >
          {exchangeError}
        </Text>
      ) : null}
      <Controller
        control={control}
        name="password"
        render={({ field: { onBlur, onChange, value } }) => (
          <PasswordInput
            error={errors.password?.message}
            label="New password"
            onBlur={onBlur}
            onChangeText={onChange}
            placeholder="At least 8 characters"
            value={value}
          />
        )}
      />
      <Controller
        control={control}
        name="confirmPassword"
        render={({ field: { onBlur, onChange, value } }) => (
          <PasswordInput
            error={errors.confirmPassword?.message}
            label="Confirm new password"
            onBlur={onBlur}
            onChangeText={onChange}
            placeholder="Repeat your new password"
            value={value}
          />
        )}
      />
      {errors.root?.message ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.error, { color: theme.colors.danger }]}
        >
          {errors.root.message}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <PrimaryButton
          disabled={Boolean(exchangeError)}
          label="Update password"
          loading={isSubmitting}
          onPress={onSubmit}
        />
      </View>
      <LoadingOverlay
        message={
          isExchangingCode ? 'Verifying reset link...' : 'Updating password...'
        }
        visible={isSubmitting || isExchangingCode}
      />
    </AuthScreen>
  );
}

const styles = StyleSheet.create({
  actions: {
    marginTop: spacing[2],
  },
  error: {
    ...typography.bodySmall,
    textAlign: 'center',
  },
  footerText: {
    ...typography.bodySmall,
    fontWeight: '700',
    textAlign: 'center',
  },
});
