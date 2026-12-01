import { useMaterialColors, type MaterialColors } from '@expo/ui/jetpack-compose';
import { useColorScheme } from 'react-native';

/** Fraunces is loaded with expo-font in the root layout and used for titles only. */
export const TITLE_FONT = 'Fraunces_600SemiBold';

/** Bread-crust brown; Material 3 derives every role we do not override from it. */
export const SEED_COLOR = '#8B5A2B';

type Scheme = 'light' | 'dark';
type ColorOverrides = Partial<MaterialColors>;

/**
 * "Miga" (crumb) is the light tan background; "corteza" (crust) is the dark
 * brown for primary actions. Dark mode inverts it: dark crust background with
 * toasted-crumb actions.
 */
const OVERRIDES: Record<Scheme, ColorOverrides> = {
  light: {
    background: '#F3E7D7',
    onBackground: '#2B1D12',
    surface: '#F3E7D7',
    onSurface: '#2B1D12',
    surfaceVariant: '#EADBC8',
    onSurfaceVariant: '#5E4B3C',
    surfaceContainerLowest: '#FFFBF6',
    surfaceContainerLow: '#FBF4EA',
    surfaceContainer: '#EFDFCB',
    surfaceContainerHigh: '#EAD8C2',
    surfaceContainerHighest: '#E4D0B8',
    primary: '#5C3A1E',
    onPrimary: '#FFF8F0',
    primaryContainer: '#E8CDB0',
    onPrimaryContainer: '#3A220E',
    secondaryContainer: '#E9D3B9',
    onSecondaryContainer: '#3A2414',
    outline: '#8A7462',
    outlineVariant: '#D8C3AC',
  },
  dark: {
    background: '#1C140E',
    onBackground: '#F1E2D2',
    surface: '#1C140E',
    onSurface: '#F1E2D2',
    surfaceVariant: '#4A3B2E',
    onSurfaceVariant: '#D5C2B0',
    surfaceContainerLowest: '#160F0A',
    surfaceContainerLow: '#251B14',
    surfaceContainer: '#2A1F17',
    surfaceContainerHigh: '#33271E',
    surfaceContainerHighest: '#3E3127',
    primary: '#E6C29C',
    onPrimary: '#3D2511',
    primaryContainer: '#5C3A1E',
    onPrimaryContainer: '#FADDBF',
    secondaryContainer: '#4A3727',
    onSecondaryContainer: '#F3DCC4',
    outline: '#9E8B7A',
    outlineVariant: '#52432F',
  },
};

/**
 * "Expires soon" needs a fixed, saturated orange: amber tones would blend into
 * the brown palette. Expired uses the Material `error` role instead.
 */
const SOON_COLOR: Record<Scheme, string> = { light: '#B54A00', dark: '#FFB68A' };

function useScheme(): Scheme {
  return useColorScheme() === 'dark' ? 'dark' : 'light';
}

export function useColorOverrides(): ColorOverrides {
  return OVERRIDES[useScheme()];
}

/** Miga's palette: the seeded Material 3 scheme with the miga/corteza overrides. */
export function useAppColors(): MaterialColors {
  const seeded = useMaterialColors({ seedColor: SEED_COLOR });
  return { ...seeded, ...useColorOverrides() };
}

export function useSoonColor(): string {
  return SOON_COLOR[useScheme()];
}
