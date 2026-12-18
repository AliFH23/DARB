import { useContext } from 'react';
import { NotificationContext } from '../context/NotificationContext';

export default function useNotify() {
  const notify = useContext(NotificationContext);

  if (!notify) {
    throw new Error('useNotify must be used inside NotificationProvider');
  }

  return notify;
}