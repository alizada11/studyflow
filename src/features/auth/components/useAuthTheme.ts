import { useColorScheme } from 'react-native';

import { colors } from '@theme';

export const useAuthTheme = () => {
  const scheme = useColorScheme();
  const colorMode = scheme === 'dark' ? 'dark' : 'light';

  return {
    colorMode,
    colors: colors[colorMode],
  };
};
