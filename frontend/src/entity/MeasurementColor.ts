export const measurementColorIds = [
  'blue', 'orange', 'green', 'red', 'purple', 'brown', 'pink', 'slate',
  'cyan', 'lime', 'teal', 'indigo', 'rust', 'violet', 'amber', 'navy',
] as const;

export type MeasurementColor = typeof measurementColorIds[number];

export function isMeasurementColor(value: unknown): value is MeasurementColor {
  return typeof value === 'string' && measurementColorIds.some(color => color === value);
}
