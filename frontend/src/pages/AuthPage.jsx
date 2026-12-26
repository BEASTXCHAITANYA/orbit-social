import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import { Alert, Box, Button, Card, IconButton, InputAdornment, Link as MuiLink, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { skyGradient } from '../theme.js';

const COPY = {
  login: {
    title: 'Welcome back',
    button: 'Log in',
    prompt: 'New here?',
    link: { to: '/signup', label: 'Create an account' },
  },
  signup: {
    title: 'Create your account',
    button: 'Sign up',
    prompt: 'Already have an account?',
    link: { to: '/login', label: 'Log in' },
  },
};

/** Mirrors the server's rules so mistakes show before a request is sent. */
function validate(form, isSignup) {
  const errors = {};
  if (isSignup && !/^[a-zA-Z0-9_]{3,20}$/.test(form.username.trim())) {
    errors.username = 'Use 3–20 letters, numbers or underscores.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errors.email = 'Enter a valid email address.';
  if (!form.password) errors.password = 'Enter your password.';
  else if (isSignup && form.password.length < 8) errors.password = 'Use at least 8 characters.';
  return errors;
}

export default function AuthPage({ mode }) {
  const isSignup = mode === 'signup';
  const copy = COPY[mode];
  const auth = useAuth();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  if (auth.user) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    const found = validate(form, isSignup);
    setErrors(found);
    const [firstInvalid] = Object.keys(found);
    if (firstInvalid) {
      event.currentTarget.elements[firstInvalid].focus();
      return;
    }

    setBusy(true);
    try {
      await auth[mode](form);
    } catch (error) {
      setErrors({ form: error.message });
      setBusy(false);
    }
  };

  const field = (name) => ({
    name,
    fullWidth: true,
    value: form[name],
    error: Boolean(errors[name]),
    helperText: errors[name],
    onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })),
  });

  return (
    <Box sx={{ minHeight: '100dvh', position: 'relative', overflow: 'hidden', px: 2, py: { xs: 5, sm: 8 } }}>
      {/* Blue sky with a curved horizon, the shape TaskPlanet uses throughout. */}
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          top: 0,
          left: '50%',
          width: 'max(150vw, 900px)',
          height: 340,
          transform: 'translateX(-50%)',
          background: skyGradient,
          borderRadius: '0 0 50% 50% / 0 0 110px 110px',
        }}
      />
      <Box component="main" sx={{ position: 'relative', maxWidth: 420, mx: 'auto' }}>
        <Box sx={{ color: '#fff', textAlign: 'center', mb: 4 }}>
          <Box sx={{ display: 'inline-block', mb: 1.5, border: '3px solid #fff', borderRadius: '19px' }}>
            <Logo size={54} />
          </Box>
          <Typography sx={{ fontSize: 30, fontWeight: 800, lineHeight: 1.15 }}>Orbit Social</Typography>
          <Typography sx={{ mt: 0.5, fontWeight: 500 }}>Share a thought or a photo with everyone</Typography>
        </Box>

        <Card component="form" noValidate onSubmit={submit} sx={{ p: 3, display: 'grid', gap: 2 }}>
          <Typography variant="h1">{copy.title}</Typography>
          {errors.form && <Alert severity="error">{errors.form}</Alert>}
          {isSignup && <TextField label="Username" autoComplete="username" {...field('username')} />}
          <TextField label="Email" type="email" autoComplete="email" {...field('email')} />
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={isSignup ? 'new-password' : 'current-password'}
            {...field('password')}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      edge="end"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((shown) => !shown)}
                    >
                      {showPassword ? <VisibilityOffRounded /> : <VisibilityRounded />}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
          <Button type="submit" size="large" variant="contained" loading={busy}>
            {copy.button}
          </Button>
          <Typography sx={{ textAlign: 'center' }}>
            {copy.prompt}{' '}
            <MuiLink component={Link} to={copy.link.to} sx={{ fontWeight: 700 }}>
              {copy.link.label}
            </MuiLink>
          </Typography>
        </Card>
        <Button component={Link} to="/" sx={{ display: 'block', textAlign: 'center', mt: 2 }}>
          Browse posts without an account
        </Button>
      </Box>
    </Box>
  );
}
