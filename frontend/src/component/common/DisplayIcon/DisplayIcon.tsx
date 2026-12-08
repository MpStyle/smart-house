import { Box, SxProps, useTheme } from '@mui/material';
import HomeOutlined from '@mui/icons-material/HomeOutlined';
import ApartmentOutlined from '@mui/icons-material/ApartmentOutlined';
import WeekendOutlined from '@mui/icons-material/WeekendOutlined';
import BedOutlined from '@mui/icons-material/BedOutlined';
import KitchenOutlined from '@mui/icons-material/KitchenOutlined';
import BathtubOutlined from '@mui/icons-material/BathtubOutlined';
import YardOutlined from '@mui/icons-material/YardOutlined';
import DeskOutlined from '@mui/icons-material/DeskOutlined';
import type { DisplayIcon as IconValue } from '../../../entity/DashboardCustomization';
import type { MeasurementColor } from '../../../entity/MeasurementColor';
import { measurementColorValue } from '../../../book/measurementColors';

const icons = {
  home: HomeOutlined, apartment: ApartmentOutlined, living: WeekendOutlined, bedroom: BedOutlined,
  kitchen: KitchenOutlined, bathroom: BathtubOutlined, garden: YardOutlined, office: DeskOutlined,
};

export default function DisplayIcon({ icon, color, sx }: { icon?: IconValue, color?: MeasurementColor, sx?: SxProps }) {
  const theme = useTheme();
  if (icon?.kind === 'image') {
    return <Box component="img" src={icon.data} alt="" aria-hidden="true"
      sx={{ width: 28, height: 28, objectFit: 'contain', flexShrink: 0, ...sx }} />;
  }

  const Icon = icons[icon?.name ?? 'home'];

  return <Icon aria-hidden="true" sx={{
    color: color ? measurementColorValue(color, theme.palette.mode) : 'primary.main', flexShrink: 0, ...sx,
  }} />;
}
