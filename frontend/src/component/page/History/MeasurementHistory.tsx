import { lazy, Suspense } from 'react';
import { Alert, Box, CircularProgress, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography, useTheme } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useHistoryQuery } from '../../../api/api';
import type { Home } from '../../../entity/Home';
import type { Measurement } from '../../../entity/Measurement';
import Failure from '../../common/Failure/Failure';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import type { MeasurementColor } from '../../../entity/MeasurementColor';
import { defaultMeasurementColor, measurementColorValue } from '../../../book/measurementColors';

const HistoryChart = lazy(() => import('./HistoryChart'));

export function HistoryRange({ hours, change }: { hours: number; change: (hours: number) => void }) {
  const { t } = useTranslation();
  const onToggleButtonGroupChange=(_: any, value: number | null) => { 
    if (value !== null) {
      change(value); 
    }
  }

  return <ToggleButtonGroup exclusive value={hours} aria-label={t('range')} onChange={onToggleButtonGroupChange}>
    {[6, 12, 24, 48].map(range => 
      <ToggleButton key={range} value={range} fullWidth>
        {t('hours', { count: range })}
      </ToggleButton>
    )}
  </ToggleButtonGroup>;
}

export default function MeasurementHistory({ home, measurement, hours, measurementColor }: {
  home: Home; measurement: Measurement; hours: number; measurementColor?: MeasurementColor;
}) {
  const { t, i18n } = useTranslation();
  const theme = useTheme();
  const chartColor = measurementColorValue(measurementColor ?? defaultMeasurementColor(measurement.unit), theme.palette.mode);
  const query = useHistoryQuery({ homeId: home.id, measurementId: measurement.id, hours });
  
  return <Stack spacing={2}>
    <Paper component="section" aria-label={`${t(measurement.kind)} · ${measurement.deviceName}`} elevation={0}
      sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 3, p: { xs: 1, md: 3 }, minHeight: 400, minWidth: 0 }}>

      <Breadcrumbs separator="›" aria-label="Room & device">           
        <Typography color="text.secondary">
          {measurement.deviceName}
        </Typography>

        <Typography color="text.secondary">
          {t(measurement.kind)} · {measurement.unit}
        </Typography>
      </Breadcrumbs>

      {query.isFetching && <Box sx={{ height: 350, display: 'grid', placeItems: 'center' }}><CircularProgress aria-label={t('loading')} /></Box>}

      {query.isError && <Failure retry={() => void query.refetch()} />}

      {!query.isFetching && query.currentData && (query.currentData.points.some(point => point.value !== null)
        ? 
        <Suspense fallback={<CircularProgress aria-label={t('loading')} />}>
          <HistoryChart history={query.currentData} language={i18n.language} timezone={home.timezone} hours={hours}
            color={chartColor} />
        </Suspense> 
        : 
        <Alert severity="info">{t('noData')}</Alert>)
      }

      <Typography variant="caption" color="text.secondary" sx={{ px: 2 }}>{t('resolution', { timezone: home.timezone })}</Typography>
    </Paper>

    {measurement.kind === 'rain' && <Alert severity="info">{t('rainHistory')}</Alert>}
  </Stack>;
}
