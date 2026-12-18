import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';

export default function ErrorState({ message, onRetry }) {
  return (
    <Alert
      severity="error"
      variant="outlined"
      action={
        onRetry && (
          <Button color="inherit" size="small" onClick={onRetry}>
            إعادة المحاولة
          </Button>
        )
      }
    >
      {message}
    </Alert>
  );
}