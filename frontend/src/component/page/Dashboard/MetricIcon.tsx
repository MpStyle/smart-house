import ThermostatOutlined from '@mui/icons-material/ThermostatOutlined';
import Co2 from '@mui/icons-material/Co2';
import GraphicEq from '@mui/icons-material/GraphicEq';
import WaterDropOutlined from '@mui/icons-material/WaterDropOutlined';
import Air from '@mui/icons-material/Air';
import WbSunnyOutlined from '@mui/icons-material/WbSunnyOutlined';

interface MetricIconProps { kind: string; color?: string }

export default function MetricIcon({ kind, color }: MetricIconProps) {
  const Icon = kind.toLowerCase().includes('temperature') ? ThermostatOutlined
    : kind === 'co2' ? Co2
    : kind === 'noise' ? GraphicEq
    : kind === 'humidity' || kind.startsWith('rain') ? WaterDropOutlined
    : kind.toLowerCase().includes('wind') || kind.startsWith('gust') ? Air
    : WbSunnyOutlined;
  return <Icon sx={color ? { color } : undefined} />;
}
