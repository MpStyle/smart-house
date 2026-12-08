import type { PaletteMode } from '@mui/material';
import { measurementColorIds, type MeasurementColor } from '../entity/MeasurementColor';

export const measurementColorOptions: {
  id: MeasurementColor; labelKey: string; light: string; dark: string;
}[] = [
  { id: 'blue', labelKey: 'colorBlue', light: '#1565c0', dark: '#90caf9' },
  { id: 'orange', labelKey: 'colorOrange', light: '#e65100', dark: '#ffb74d' },
  { id: 'green', labelKey: 'colorGreen', light: '#2e7d32', dark: '#81c784' },
  { id: 'red', labelKey: 'colorRed', light: '#c62828', dark: '#ef9a9a' },
  { id: 'purple', labelKey: 'colorPurple', light: '#6a1b9a', dark: '#ce93d8' },
  { id: 'brown', labelKey: 'colorBrown', light: '#6d4c41', dark: '#bcaaa4' },
  { id: 'pink', labelKey: 'colorPink', light: '#ad1457', dark: '#f48fb1' },
  { id: 'slate', labelKey: 'colorSlate', light: '#455a64', dark: '#b0bec5' },
  { id: 'cyan', labelKey: 'colorCyan', light: '#00838f', dark: '#80deea' },
  { id: 'lime', labelKey: 'colorLime', light: '#558b2f', dark: '#c5e1a5' },
  { id: 'teal', labelKey: 'colorTeal', light: '#00695c', dark: '#80cbc4' },
  { id: 'indigo', labelKey: 'colorIndigo', light: '#283593', dark: '#9fa8da' },
  { id: 'rust', labelKey: 'colorRust', light: '#bf360c', dark: '#ffab91' },
  { id: 'violet', labelKey: 'colorViolet', light: '#4527a0', dark: '#b39ddb' },
  { id: 'amber', labelKey: 'colorAmber', light: '#8d6e00', dark: '#ffe082' },
  { id: 'navy', labelKey: 'colorNavy', light: '#0d47a1', dark: '#82b1ff' },
];

// Unit strings currently returned by the API, including account-specific conversions.
const knownUnitColors = new Map<string, MeasurementColor>([
  ['°C', 'blue'], ['%', 'orange'], ['ppm', 'green'], ['dB', 'red'],
  ['hPa', 'purple'], ['mm', 'brown'], ['km/h', 'pink'], ['°', 'slate'],
  ['°F', 'cyan'], ['in', 'lime'], ['inHg', 'teal'], ['mmHg', 'indigo'],
  ['mph', 'rust'], ['m/s', 'violet'], ['Bft', 'amber'], ['kn', 'navy'],
]);

export function defaultMeasurementColor(unit: string): MeasurementColor {
  const knownColor = knownUnitColors.get(unit);
  if (knownColor) return knownColor;

  let hash = 0;
  for (let index = 0; index < unit.length; index += 1)
    hash = Math.imul(hash, 31) + unit.charCodeAt(index) | 0;

  return measurementColorIds[(hash >>> 0) % measurementColorIds.length];
}

export function measurementColorValue(color: MeasurementColor, mode: PaletteMode): string {
  const option = measurementColorOptions.find(item => item.id === color);
  if (!option) throw new Error(`Unknown measurement color: ${color}`);
  return mode === 'light' ? option.light : option.dark;
}
