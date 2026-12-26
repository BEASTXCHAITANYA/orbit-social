import { Box, Card, Skeleton } from '@mui/material';

export default function PostSkeleton() {
  return (
    <Card sx={{ p: 2 }} aria-hidden>
      <Box sx={{ display: 'flex', gap: 1.25, alignItems: 'center', mb: 1.5 }}>
        <Skeleton variant="circular" width={42} height={42} />
        <Skeleton width={140} />
      </Box>
      <Skeleton />
      <Skeleton width="70%" />
      <Skeleton variant="rounded" height={140} sx={{ mt: 1.5 }} />
    </Card>
  );
}
