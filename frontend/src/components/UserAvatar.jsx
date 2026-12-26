import { Avatar } from '@mui/material';

const COLORS = ['#2457d6', '#c2410c', '#0f766e', '#7e3ab8', '#b4235a', '#3f6212'];

/** Initial on a colour derived from the username, so each person keeps theirs. */
export default function UserAvatar({ username, size = 42 }) {
  const hash = [...username].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return (
    <Avatar
      aria-hidden
      sx={{
        width: size,
        height: size,
        bgcolor: COLORS[hash % COLORS.length],
        color: '#fff',
        fontSize: size * 0.42,
        fontWeight: 800,
      }}
    >
      {username[0].toUpperCase()}
    </Avatar>
  );
}
