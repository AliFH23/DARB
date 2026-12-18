import Chip from '@mui/material/Chip';
import { BID_STATUS, SHIPMENT_STATUS } from '../../constants/statuses';

export default function StatusChip({ status, type = 'shipment' }) {
  const map = type === 'bid' ? BID_STATUS : SHIPMENT_STATUS;
  const config = map[status] ?? { label: status, color: 'default' };

  return <Chip label={config.label} color={config.color} size="small" variant="outlined" />;
}