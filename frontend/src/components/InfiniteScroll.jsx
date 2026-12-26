import { Box } from '@mui/material';
import { useEffect, useRef } from 'react';

/** Invisible marker that asks for the next page shortly before it is reached. */
export default function InfiniteScroll({ onReach }) {
  const marker = useRef(null);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && onReach(), {
      rootMargin: '600px',
    });
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, [onReach]);
  return <Box ref={marker} sx={{ height: 1 }} />;
}
