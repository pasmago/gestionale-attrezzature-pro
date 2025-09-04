import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Container,
  Alert,
  InputAdornment,
  IconButton,
  Divider,
  Chip
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  VideoLibrary,
  Person,
  Lock,
  AdminPanelSettings as AdminIcon
} from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

const schema = yup.object({
  username: yup.string().required('Username è obbligatorio'),
  password: yup.string().required('Password è obbligatoria')
});

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const { login, user, loading } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: yupResolver(schema)
  });

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const onSubmit = async (data) => {
    try {
      setError('');
      await login(data.username, data.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Errore durante il login');
    }
  };

  const handleClickShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const demoCredentials = [
    { username: 'admin', password: 'admin123', role: 'Amministratore' },
    { username: 'operatore1', password: 'op123', role: 'Operatore' },
    { username: 'operatore2', password: 'op123', role: 'Operatore' }
  ];

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2
      }}
    >
      <Container component="main" maxWidth="sm" role="main" aria-label="Pagina di accesso">
        <Card
          sx={{
            borderRadius: 4,
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
            overflow: 'visible'
          }}
        >
          <CardContent sx={{ p: 4 }}>
            {/* Header */}
            <Box textAlign="center" mb={4}>
              <Box
                sx={
                  {
                    display: 'inline-flex',
                    p: 2,
                    borderRadius: '50%',
                    backgroundColor: 'primary.main',
                    color: 'white',
                    mb: 2
                  }
                }
              >
                <VideoLibrary sx={{ fontSize: 40 }} />
              </Box>
              <Typography variant="h4" fontWeight={700} color="primary" gutterBottom>
                Gestionale Video
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Sistema di Gestione Attrezzature
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Emittente Televisiva
              </Typography>
            </Box>

            {/* Form */}
            <Box component="form" onSubmit={handleSubmit(onSubmit)} role="form" aria-label="Modulo di accesso">
              {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                  {error}
                </Alert>
              )}

              <TextField
                {...register('username')}
                fullWidth
                label="Username"
                variant="outlined"
                margin="normal"
                error={!!errors.username}
                helperText={errors.username?.message}
                aria-describedby={errors.username ? 'username-error' : undefined}
                aria-invalid={!!errors.username}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Person color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
              />

              <TextField
                {...register('password')}
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                variant="outlined"
                margin="normal"
                error={!!errors.password}
                helperText={errors.password?.message}
                aria-describedby={errors.password ? 'password-error' : undefined}
                aria-invalid={!!errors.password}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock color="action" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label="toggle password visibility"
                        onClick={handleClickShowPassword}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
              />

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={isSubmitting || loading}
                aria-label={isSubmitting || loading ? 'Accesso in corso...' : 'Effettua l\'accesso'}
                sx={{
                  py: 1.5,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 2,
                  background: 'linear-gradient(45deg, #1976d2 30%, #42a5f5 90%)',
                  '&:hover': {
                    background: 'linear-gradient(45deg, #115293 30%, #1976d2 90%)',
                  }
                }}
              >
                {isSubmitting || loading ? 'Accesso in corso...' : 'Accedi'}
              </Button>
            </Box>

            {/* Demo Credentials */}
            <Box mt={4}>
              <Divider sx={{ mb: 2 }}>
                <Chip label="Credenziali Demo" size="small" />
              </Divider>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Utilizza queste credenziali per testare l'applicazione:
              </Typography>
              {demoCredentials.map((cred, index) => (
                <Box
                  key={index}
                  sx={{
                    p: 1.5,
                    mb: 1,
                    backgroundColor: 'grey.50',
                    borderRadius: 1,
                    border: '1px solid',
                    borderColor: 'grey.200'
                  }}
                >
                  <Typography variant="body2" fontWeight={600}>
                    {cred.role}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Username: <strong>{cred.username}</strong> | Password: <strong>{cred.password}</strong>
                  </Typography>
                </Box>
              ))}))}
            </Box>
            
            {/* Link alla registrazione */}
            <Box mt={3} textAlign="center">
              <Divider sx={{ mb: 2 }} />
              <Typography variant="body2" color="text.secondary">
                Prima volta? Configura il sistema come amministratore
              </Typography>
              <Button 
                variant="outlined" 
                component={Link} 
                to="/register"
                sx={{ mt: 1 }}
                startIcon={<AdminIcon />}
              >
                Registrazione Amministratore
              </Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};

export default Login;