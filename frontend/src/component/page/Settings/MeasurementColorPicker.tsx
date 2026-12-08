import { Box, FormControl, InputLabel, MenuItem, Select, Stack, Typography, useTheme } from '@mui/material';
import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import { defaultMeasurementColor, measurementColorOptions, measurementColorValue } from '../../../book/measurementColors';
import { isMeasurementColor, type MeasurementColor } from '../../../entity/MeasurementColor';

const AUTOMATIC = 'automatic';

interface MeasurementColorPickerProps {
  label: string;
  unit: string;
  value?: MeasurementColor;
  disabled?: boolean;
  change: (color?: MeasurementColor) => void;
}

export default function MeasurementColorPicker({ label, unit, value, disabled, change }: MeasurementColorPickerProps) {
  const { t } = useTranslation();
  const theme = useTheme();
  const id = useId();
  const automaticColor = defaultMeasurementColor(unit);

  function optionContent(color: MeasurementColor, title: string) {
    return <Stack direction="row" spacing={1} alignItems="center">
      <Box aria-hidden="true" sx={{
        width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
        bgcolor: measurementColorValue(color, theme.palette.mode), border: '1px solid', borderColor: 'divider',
      }} />
      <Typography variant="body2">{title}</Typography>
    </Stack>;
  }

  return <FormControl size="small" sx={{ minWidth: 190 }}>
    <InputLabel id={`${id}-label`}>{label}</InputLabel>
    <Select<string>
      disabled={disabled}
      labelId={`${id}-label`}
      label={label}
      value={value ?? AUTOMATIC}
      renderValue={selected => selected === AUTOMATIC
        ? optionContent(automaticColor, t('automaticColor', { unit }))
        : isMeasurementColor(selected)
          ? optionContent(selected, t(measurementColorOptions.find(option => option.id === selected)?.labelKey ?? selected))
          : selected}
      onChange={event => {
        const selected = event.target.value;
        if (selected === AUTOMATIC) change(undefined);
        else if (isMeasurementColor(selected)) change(selected);
      }}
    >
      <MenuItem value={AUTOMATIC}>{optionContent(automaticColor, t('automaticColor', { unit }))}</MenuItem>
      {measurementColorOptions.map(option =>
        <MenuItem key={option.id} value={option.id}>{optionContent(option.id, t(option.labelKey))}</MenuItem>)}
    </Select>
  </FormControl>;
}
