import React, { useState } from 'react';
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
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Stepper,
  Step,
  StepLabel,
  StepContent,
  Paper,
  Avatar,
  Grid,
  Divider
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  Person as PersonIcon,
  Email as EmailIcon,
  Phone as PhoneIcon,
  Business as BusinessIcon,
  AdminPanelSettings as AdminIcon,
  CheckCircle as CheckIcon
} from '@mui/icons-material';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';

const Register = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    // Dati personali
    nome: '',
    cognome: '',
    username: '',
    email: '',
    telefono: '',
    
    // Credenziali
    password: '',
    confirmPassword: '',
    
    // Informazioni professionali
    azienda: 'Emittente TV Nazionale',
    posizione: '',
    dipartimento: '',
    
    // Configurazione iniziale
    ruolo: 'amministratore',
    setupCompleto: false
  });
  
  const [errors, setErrors] = useState({});
  const [isFirstUser, setIsFirstUser] = useState(true); // Simula controllo se è il primo utente

  const steps = [
    {
      label: 'Dati Personali',
      description: 'Inserisci le tue informazioni personali'
    },
    {
      label: 'Credenziali',
      description: 'Crea username e password sicura'
    },
    {
      label: 'Informazioni Professionali',
      description: 'Dettagli lavorativi e ruolo'
    },
    {
      label: 'Conferma',
      description: 'Rivedi e conferma la registrazione'
    }
  ];

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Rimuovi errore se presente
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateStep = (step) => {
    const newErrors = {};
    
    switch (step) {
      case 0: // Dati personali
        if (!formData.nome.trim()) newErrors.nome = 'Nome richiesto';
        if (!formData.cognome.trim()) newErrors.cognome = 'Cognome richiesto';
        if (!formData.email.trim()) {
          newErrors.email = 'Email richiesta';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
          newErrors.email = 'Email non valida';
        }
        if (!formData.telefono.trim()) newErrors.telefono = 'Telefono richiesto';
        break;
        
      case 1: // Credenziali
        if (!formData.username.trim()) {
          newErrors.username = 'Username richiesto';
        } else if (formData.username.length < 3) {
          newErrors.username = 'Username deve essere di almeno 3 caratteri';
        }
        if (!formData.password) {
          newErrors.password = 'Password richiesta';
        } else if (formData.password.length < 6) {
          newErrors.password = 'Password deve essere di almeno 6 caratteri';
        }
        if (formData.password !== formData.confirmPassword) {
          newErrors.confirmPassword = 'Le password non coincidono';
        }
        break;
        
      case 2: // Informazioni professionali
        if (!formData.posizione.trim()) newErrors.posizione = 'Posizione richiesta';
        if (!formData.dipartimento.trim()) newErrors.dipartimento = 'Dipartimento richiesto';
        break;
        
      default:
        break;
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(activeStep)) {
      setActiveStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    setActiveStep(prev => prev - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(2)) return;
    
    setLoading(true);
    
    try {
      // Simula chiamata API per registrazione
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Qui si farebbe la chiamata reale al backend
      const userData = {
        ...formData,
        id: 1,
        attivo: true,
        dataCreazione: new Date().toISOString().split('T')[0],
        ultimoAccesso: new Date().toISOString(),
        note: 'Primo amministratore del sistema'
      };
      
      console.log('Registrazione utente:', userData);
      
      toast.success('Registrazione completata con successo!');
      
      // Reindirizza al login
      setTimeout(() => {
        navigate('/login', { 
          state: { 
            message: 'Registrazione completata! Effettua il login con le tue credenziali.',
            username: formData.username 
          }
        });
      }, 1500);
      
    } catch (error) {
      console.error('Errore durante la registrazione:', error);
      toast.error('Errore durante la registrazione. Riprova.');
    } finally {
      setLoading(false);
    }
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nome"
                value={formData.nome}
                onChange={(e) => handleInputChange('nome', e.target.value)}
                error={!!errors.nome}
                helperText={errors.nome}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Cognome"
                value={formData.cognome}
                onChange={(e) => handleInputChange('cognome', e.target.value)}
                error={!!errors.cognome}
                helperText={errors.cognome}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                error={!!errors.email}
                helperText={errors.email}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Telefono"
                value={formData.telefono}
                onChange={(e) => handleInputChange('telefono', e.target.value)}
                error={!!errors.telefono}
                helperText={errors.telefono}
                placeholder="+39 123 456 7890"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PhoneIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        );
        
      case 1:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Username"
                value={formData.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                error={!!errors.username}
                helperText={errors.username || 'Sarà utilizzato per accedere al sistema'}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                error={!!errors.password}
                helperText={errors.password || 'Minimo 6 caratteri'}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Conferma Password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        edge="end"
                      >
                        {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                      </IconButton>
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
          </Grid>
        );
        
      case 2:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Azienda"
                value={formData.azienda}
                onChange={(e) => handleInputChange('azienda', e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <BusinessIcon />
                    </InputAdornment>
                  )
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Posizione"
                value={formData.posizione}
                onChange={(e) => handleInputChange('posizione', e.target.value)}
                error={!!errors.posizione}
                helperText={errors.posizione}
                placeholder="es. Amministratore di Sistema"
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth error={!!errors.dipartimento}>
                <InputLabel>Dipartimento</InputLabel>
                <Select
                  value={formData.dipartimento}
                  onChange={(e) => handleInputChange('dipartimento', e.target.value)}
                  label="Dipartimento"
                >
                  <MenuItem value="IT & Tecnologia">IT & Tecnologia</MenuItem>
                  <MenuItem value="Produzione">Produzione</MenuItem>
                  <MenuItem value="Post-Produzione">Post-Produzione</MenuItem>
                  <MenuItem value="Produzione Esterna">Produzione Esterna</MenuItem>
                  <MenuItem value="Amministrazione">Amministrazione</MenuItem>
                  <MenuItem value="Direzione">Direzione</MenuItem>
                </Select>
                {errors.dipartimento && (
                  <Typography variant="caption" color="error" sx={{ mt: 0.5, ml: 1.5 }}>
                    {errors.dipartimento}
                  </Typography>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <Alert severity="info" sx={{ mt: 1 }}>
                <Typography variant="body2">
                  <AdminIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                  Stai creando il primo account amministratore del sistema. Avrai accesso completo a tutte le funzionalità.
                </Typography>
              </Alert>
            </Grid>
          </Grid>
        );
        
      case 3:
        return (
          <Box>
            <Typography variant="h6" gutterBottom>
              Riepilogo Registrazione
            </Typography>
            <Paper elevation={1} sx={{ p: 2, mb: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Dati Personali</Typography>
                  <Typography><strong>Nome:</strong> {formData.nome} {formData.cognome}</Typography>
                  <Typography><strong>Email:</strong> {formData.email}</Typography>
                  <Typography><strong>Telefono:</strong> {formData.telefono}</Typography>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" color="text.secondary">Informazioni Professionali</Typography>
                  <Typography><strong>Username:</strong> {formData.username}</Typography>
                  <Typography><strong>Azienda:</strong> {formData.azienda}</Typography>
                  <Typography><strong>Posizione:</strong> {formData.posizione}</Typography>
                  <Typography><strong>Dipartimento:</strong> {formData.dipartimento}</Typography>
                </Grid>
              </Grid>
            </Paper>
            <Alert severity="success">
              <Typography variant="body2">
                <CheckIcon sx={{ verticalAlign: 'middle', mr: 1 }} />
                Tutti i dati sono corretti. Clicca "Completa Registrazione" per creare il tuo account.
              </Typography>
            </Alert>
          </Box>
        );
        
      default:
        return null;
    }
  };

  if (!isFirstUser) {
    return (
      <Container maxWidth="sm" sx={{ mt: 8 }}>
        <Card>
          <CardContent sx={{ textAlign: 'center', p: 4 }}>
            <AdminIcon sx={{ fontSize: 64, color: 'primary.main', mb: 2 }} />
            <Typography variant="h5" gutterBottom>
              Sistema già configurato
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              Il sistema è già stato configurato con un amministratore. 
              Per registrare nuovi utenti, contatta l'amministratore del sistema.
            </Typography>
            <Button 
              variant="contained" 
              component={Link} 
              to="/login"
              sx={{ mt: 2 }}
            >
              Vai al Login
            </Button>
          </CardContent>
        </Card>
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Card>
        <CardContent sx={{ p: 4 }}>
          <Box textAlign="center" mb={4}>
            <Avatar sx={{ bgcolor: 'primary.main', width: 64, height: 64, mx: 'auto', mb: 2 }}>
              <AdminIcon sx={{ fontSize: 32 }} />
            </Avatar>
            <Typography variant="h4" gutterBottom>
              Configurazione Iniziale
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Benvenuto! Crea il primo account amministratore per iniziare a utilizzare il sistema.
            </Typography>
          </Box>
          
          <Divider sx={{ mb: 4 }} />
          
          <Stepper activeStep={activeStep} orientation="vertical">
            {steps.map((step, index) => (
              <Step key={step.label}>
                <StepLabel>
                  <Typography variant="h6">{step.label}</Typography>
                  <Typography variant="body2" color="text.secondary">
                    {step.description}
                  </Typography>
                </StepLabel>
                <StepContent>
                  <Box sx={{ mt: 2, mb: 2 }}>
                    {renderStepContent(index)}
                  </Box>
                  <Box sx={{ mb: 2 }}>
                    <Button
                      variant="contained"
                      onClick={index === steps.length - 1 ? handleSubmit : handleNext}
                      sx={{ mt: 1, mr: 1 }}
                      disabled={loading}
                    >
                      {loading ? 'Registrazione...' : 
                       index === steps.length - 1 ? 'Completa Registrazione' : 'Continua'}
                    </Button>
                    {index > 0 && (
                      <Button
                        onClick={handleBack}
                        sx={{ mt: 1, mr: 1 }}
                        disabled={loading}
                      >
                        Indietro
                      </Button>
                    )}
                  </Box>
                </StepContent>
              </Step>
            ))}
          </Stepper>
          
          {activeStep === steps.length && (
            <Paper square elevation={0} sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant="h6" gutterBottom>
                Registrazione completata!
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Il tuo account è stato creato con successo. Verrai reindirizzato al login.
              </Typography>
            </Paper>
          )}
          
          <Divider sx={{ mt: 4, mb: 2 }} />
          
          <Box textAlign="center">
            <Typography variant="body2" color="text.secondary">
              Hai già un account?{' '}
              <Link to="/login" style={{ textDecoration: 'none', color: 'inherit' }}>
                <Button variant="text" size="small">
                  Accedi qui
                </Button>
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default Register;