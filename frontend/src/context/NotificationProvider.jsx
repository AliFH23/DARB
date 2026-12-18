import { useCallback, useState } from 'react';
import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import { NotificationContext } from './NotificationContext';

export default function NotificationProvider({ children }) {
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, severity = 'success') => {
    setToast({ message, severity, key: Date.now() });
  }, []);

  const close = (_, reason) => {
    if (reason !== 'clickaway') setToast(null);
  };

  return (
    <NotificationContext.Provider value={notify}>
      {children}
      {toast && (
        <Snackbar
          key={toast.key}
          open
          autoHideDuration={4000}
          onClose={close}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert severity={toast.severity} variant="filled" onClose={close}>
            {toast.message}
          </Alert>
        </Snackbar>
      )}
    </NotificationContext.Provider>
  );
}