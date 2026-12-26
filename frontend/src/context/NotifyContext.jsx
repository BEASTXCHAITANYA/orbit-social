import { Alert, Snackbar } from '@mui/material';
import { createContext, useCallback, useContext, useState } from 'react';

const NotifyContext = createContext(() => {});
export const useNotify = () => useContext(NotifyContext);

/** Provides notify(message, severity) for short messages at the screen's edge. */
export function NotifyProvider({ children }) {
  const [notice, setNotice] = useState({ open: false, message: '', severity: 'error' });
  const notify = useCallback(
    (message, severity = 'error') => setNotice({ open: true, message, severity }),
    [],
  );
  const close = (_event, reason) => {
    if (reason !== 'clickaway') setNotice((current) => ({ ...current, open: false }));
  };

  return (
    <NotifyContext value={notify}>
      {children}
      <Snackbar
        open={notice.open}
        autoHideDuration={4000}
        onClose={close}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
      >
        <Alert variant="filled" severity={notice.severity} onClose={close}>
          {notice.message}
        </Alert>
      </Snackbar>
    </NotifyContext>
  );
}
