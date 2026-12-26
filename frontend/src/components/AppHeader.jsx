import LogoutRounded from '@mui/icons-material/LogoutRounded';
import { AppBar, Box, Button, IconButton, Toolbar, Tooltip, Typography } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Logo from './Logo.jsx';
import UserAvatar from './UserAvatar.jsx';

export default function AppHeader() {
  const { user, restoring, logout } = useAuth();

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{ bgcolor: 'background.paper', color: 'text.primary', borderBottom: 1, borderColor: 'divider' }}
    >
      <Toolbar sx={{ width: '100%', maxWidth: 560, mx: 'auto', gap: 1.25, px: { xs: 1.5, sm: 0 } }}>
        <Logo />
        <Typography variant="h1" sx={{ flexGrow: 1 }}>
          Social
        </Typography>
        {user && (
          <>
            <UserAvatar username={user.username} size={34} />
            <Typography sx={{ fontWeight: 700, display: { xs: 'none', sm: 'block' } }}>
              {user.username}
            </Typography>
            <Tooltip title="Log out">
              <IconButton onClick={logout} aria-label="Log out" edge="end">
                <LogoutRounded />
              </IconButton>
            </Tooltip>
          </>
        )}
        {!user && !restoring && (
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button component={Link} to="/login">
              Log in
            </Button>
            <Button component={Link} to="/signup" variant="contained">
              Sign up
            </Button>
          </Box>
        )}
      </Toolbar>
    </AppBar>
  );
}
