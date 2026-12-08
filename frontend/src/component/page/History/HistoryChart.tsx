import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { LineChart } from '@mui/x-charts/LineChart';
import { formatTime, historySeries } from '../../../book/measurements';
import type { History } from '../../../entity/History';

interface HistoryChartProps {
  history: History; label?: string; language: string; timezone: string; hours: number; color: string;
}

export default function HistoryChart({ history, label, language, timezone, hours, color }: HistoryChartProps) {
  const { t } = useTranslation();
  const series = useMemo(() => historySeries(history.points), [history.points]);
  const chartLabel = label ? `${label} (${history.unit})` : undefined

  return <LineChart
    height={350}
    xAxis={[{
      data: series.map(point => point.time), scaleType: 'time',
      min: new Date(history.from), max: new Date(history.to),
      valueFormatter: value => formatTime(new Date(value).toISOString(), timezone, language, hours > 12),
    }]}
    series={[{
      data: series.map(point => point.value), 
      label: chartLabel,
      color,
      curve: 'linear', 
      showMark: false, 
      connectNulls: false,
      valueFormatter: value => value === null ? t('unavailable')
        : `${new Intl.NumberFormat(language, { maximumFractionDigits: 2 }).format(value)} ${history.unit}`,
    }]}
    grid={{ horizontal: true }}
  />;
}
