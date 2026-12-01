import { Host } from '@expo/ui/jetpack-compose';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SEED_COLOR, useColorOverrides } from './theme';

type Props = {
  children: ReactNode;
  /** Tab screens skip it: the native tab bar already handles the bottom inset. */
  bottomInset?: boolean;
};

/** Full-screen Compose host themed with Miga's palette, inside the safe area. */
export function Screen({ children, bottomInset = true }: Props) {
  const insets = useSafeAreaInsets();
  const colorOverrides = useColorOverrides();

  return (
    <View style={{ flex: 1, paddingTop: insets.top, paddingBottom: bottomInset ? insets.bottom : 0 }}>
      <Host seedColor={SEED_COLOR} colorOverrides={colorOverrides} style={{ flex: 1 }}>
        {children}
      </Host>
    </View>
  );
}
