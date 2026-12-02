import { useStore } from '../store/useStore';
import { colors } from './index';

export const useTheme = () => {
  const isDarkMode = useStore((state) => state.isDarkMode);
  const theme = isDarkMode ? colors.dark : colors.light;

  return {
    isDarkMode,
    colors: theme,
  };
};
