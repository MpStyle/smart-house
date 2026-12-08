import { useState } from 'react';
import { Alert, Stack, Typography, Link } from '@mui/material';
import { Navigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useSnapshotQuery } from '../../../api/api';
import { DASHBOARD_ROUTE } from '../../../book/routes';
import type { Home } from '../../../entity/Home';
import Failure from '../../common/Failure/Failure';
import Loading from '../../common/Loading/Loading';
import MeasurementHistory, { HistoryRange } from './MeasurementHistory';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import { Link as RouterLink } from 'react-router-dom';
import DisplayIcon from '../../common/DisplayIcon/DisplayIcon';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../entity/RootState';
import { createRoomRoute } from '../../../book/routes';

interface HistoryProps { homes: Home[] }

export default function History({ homes }: HistoryProps) {
  const { homeId, measurementId } = useParams();
  const { t } = useTranslation();
  const home = homes.find(item => item.id === homeId);
  const [hours, setHours] = useState(6);
  const snapshot = useSnapshotQuery(homeId ?? '', { skip: !home });
  const measurement = snapshot.currentData?.rooms.flatMap(room => room.measurements).find(item => item.id === measurementId);
  const room = snapshot.currentData?.rooms.find(room => room.measurements.find(item => item.id === measurementId));
  const customization = useSelector((state: RootState) => home?state.preferences.dashboardCustomizations[home.id]:undefined);

  if (!home) return <Navigate to={DASHBOARD_ROUTE} replace />;

  return <Stack spacing={3}>
    {snapshot.isError && <Failure retry={() => void snapshot.refetch()} />}

    {snapshot.isLoading && <Loading />}

    {measurement && <>      
      <Breadcrumbs separator="›" aria-label="Room & device">
        <Link
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center' }}
          color="inherit"
          component={RouterLink} 
          to={createRoomRoute(home.id, room?.id ?? '')}>

          {!!customization && !!room && <DisplayIcon icon={customization?.rooms[room.id]?.icon}
            color={customization?.rooms[room.id]?.iconColor} sx={{ mr: 0.5 }} />}
          
          {room?.name}
        </Link>
        
        <Typography color="text.secondary">
          {measurement.deviceName}
        </Typography>

        <Typography color="text.secondary">
          {t(measurement.kind)} · {measurement.unit}
        </Typography>
      </Breadcrumbs>

      {!measurement.hasHistory ? <Alert severity="info">{t('historyMissing')}</Alert> : <>
        <HistoryRange hours={hours} change={setHours} />
        <MeasurementHistory home={home} measurement={measurement} hours={hours}
          measurementColor={customization?.measurementColors?.[measurement.id]} />
      </>}
    </>}
    {snapshot.isSuccess && !measurement && <Alert severity="info">{t('notFound')}</Alert>}
  </Stack>;
}
