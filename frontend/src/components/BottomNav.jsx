import AddRounded from '@mui/icons-material/AddRounded';
import HomeRounded from '@mui/icons-material/HomeRounded';
import PersonRounded from '@mui/icons-material/PersonRounded';
import { Box, ButtonBase } from '@mui/material';

function NavItem({ icon, label, active, onClick }) {
  return (
    <ButtonBase
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      sx={{ flex: 1, height: 60, flexDirection: 'column', fontSize: 12, fontWeight: 700, opacity: active ? 1 : 0.8 }}
    >
      {icon}
      {label}
    </ButtonBase>
  );
}

/** Phone navigation: a blue bar with a raised centre button, as in TaskPlanet. */
export default function BottomNav({ view, onHome, onCreate, onMine }) {
  return (
    <Box
      component="nav"
      aria-label="Main"
      sx={{
        display: { xs: 'flex', sm: 'none' },
        position: 'fixed',
        inset: 'auto 0 0 0',
        zIndex: 'appBar',
        color: '#fff',
        bgcolor: 'primary.main',
        borderRadius: '18px 18px 0 0',
        pb: 'env(safe-area-inset-bottom)',
      }}
    >
      <NavItem icon={<HomeRounded />} label="Feed" active={view !== 'mine'} onClick={onHome} />
      <Box sx={{ width: 76, position: 'relative' }}>
        <ButtonBase
          aria-label="Create a post"
          onClick={onCreate}
          sx={{
            position: 'absolute',
            top: -20,
            left: 8,
            width: 60,
            height: 60,
            borderRadius: '50%',
            bgcolor: '#fff',
            color: 'primary.main',
            border: '4px solid',
            borderColor: 'primary.main',
          }}
        >
          <AddRounded sx={{ fontSize: 32 }} />
        </ButtonBase>
      </Box>
      <NavItem icon={<PersonRounded />} label="My posts" active={view === 'mine'} onClick={onMine} />
    </Box>
  );
}
