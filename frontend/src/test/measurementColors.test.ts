import { describe, expect, it } from 'vitest';
import { defaultMeasurementColor, measurementColorOptions, measurementColorValue } from '../book/measurementColors';

describe('measurement colors', () => {
  it('assigns a distinct stable default color to every supported unit', () => {
    const units = ['°C', '%', 'ppm', 'dB', 'hPa', 'mm', 'km/h', '°', '°F', 'in', 'inHg', 'mmHg', 'mph', 'm/s', 'Bft', 'kn'];
    const colors = units.map(defaultMeasurementColor);
    expect(new Set(colors).size).toBe(units.length);
    expect(defaultMeasurementColor('°C')).toBe(defaultMeasurementColor('°C'));
  });

  it('uses a deterministic palette color for an unrecognized unit', () => {
    expect(defaultMeasurementColor('custom-unit')).toBe(defaultMeasurementColor('custom-unit'));
    expect(measurementColorOptions.map(option => option.id)).toContain(defaultMeasurementColor('custom-unit'));
  });

  it('provides theme-appropriate color values for the same palette choice', () => {
    expect(measurementColorValue('orange', 'light')).toBe('#e65100');
    expect(measurementColorValue('orange', 'dark')).toBe('#ffb74d');
  });
});
