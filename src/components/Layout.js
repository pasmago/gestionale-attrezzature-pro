import React, { useState } from 'react';
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  List,
  Typography,
  Divider,
  IconButton,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  useTheme,
  useMediaQuery,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Card,
  CardContent,
  Grid,
  Rating,
  LinearProgress,
  Collapse,
  Tooltip,
  CssBaseline
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  VideoLibrary as VideoIcon,
  Build as BuildIcon,
  SwapHoriz as SwapHorizIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Assessment as AssessmentIcon,
  Notifications as NotificationsIcon,
  ExpandLess,
  ExpandMore,
  Settings,
  Logout,
  SwapHoriz as TransactionsIcon,
  Assessment as ReportsIcon,
  AccountCircle,
  Close as CloseIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationOnIcon,
  Star as StarIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Work as WorkIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import NotificationSystem from './NotificationSystem';

const drawerWidth = 280;

const Layout = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [mobileOpen, setMobileOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);
  const [showUserProfile, setShowUserProfile] = useState(false);
  const [expandedProfile, setExpandedProfile] = useState(false);
  const menuId = 'primary-search-account-menu';
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout, hasPermission, isAdmin } = useAuth();

  // Dati mock per i profili utente (in un'app reale verrebbero dal backend)
  const mockUserProfiles = {
    1: {
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face',
      bio: 'Amministratore di sistema con oltre 10 anni di esperienza nella gestione di infrastrutture televisive.',
      telefono: '+39 123 456 7890',
      indirizzo: 'Via Roma 123, Milano, Italia',
      azienda: 'Emittente TV Nazionale',
      posizione: 'Amministratore di Sistema',
      dipartimento: 'IT & Tecnologia',
      tipoContratto: 'Assunto',
      dataAssunzione: '2014-01-15',
      competenze: ['Gestione Server', 'Sicurezza IT', 'Broadcasting', 'Leadership'],
      progetti: ['Migrazione Cloud 2023', 'Upgrade Sistema Broadcasting', 'Implementazione Sicurezza'],
      certificazioni: ['CISSP', 'AWS Solutions Architect', 'Cisco CCNA'],
      rating: 4.8,
      completamentoProfile: 95
    },
    2: {
      avatar: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face',
      bio: 'Operatrice studio con specializzazione in regia e produzione televisiva.',
      telefono: '+39 123 456 7891',
      indirizzo: 'Via Milano 456, Roma, Italia',
      azienda: 'Emittente TV Nazionale',
      posizione: 'Operatore Studio',
      dipartimento: 'Produzione',
      tipoContratto: 'Freelance',
      dataInizioCollaborazione: '2020-02-20',
      competenze: ['Regia TV', 'Produzione', 'Montaggio', 'Audio'],
      progetti: ['Show Mattutino 2024', 'Speciale Elezioni', 'Documentario Natura'],
      certificazioni: ['Avid Certified', 'Adobe Premiere Pro'],
      rating: 4.6,
      completamentoProfile: 88
    }
  };

  const handleDrawerToggle = () => {
    setMobileOpen(!mobileOpen);
  };

  const handleProfileMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    logout();
    handleMenuClose();
    navigate('/login');
  };

  const handleSettings = () => {
    handleMenuClose();
    navigate('/settings');
  };

  const handleViewProfile = () => {
    setShowUserProfile(true);
    handleMenuClose();
  };

  const handleCloseProfile = () => {
    setShowUserProfile(false);
    setExpandedProfile(false);
  };

  // Ottieni il profilo dell'utente corrente
  const currentUserProfile = mockUserProfiles[user?.id] || mockUserProfiles[1];

  const menuItems = [
    {
      text: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
      permission: 'view_dashboard',
      color: '#2563eb',
      description: 'Panoramica generale del sistema'
    },
    {
      text: 'Attrezzature',
      icon: <VideoIcon />,
      path: '/attrezzature',
      permission: 'view_equipment',
      color: '#7c3aed',
      description: isAdmin() ? 'Gestione completa inventario' : 'Visualizzazione e prelievo attrezzature'
    },
    {
      text: 'Transazioni',
      icon: <TransactionsIcon />,
      path: '/transazioni',
      permission: 'manage_transactions',
      color: '#f59e0b',
      description: 'Prelievi e riconsegne attrezzature'
    },
    {
      text: 'Utenti',
      icon: <PeopleIcon />,
      path: '/utenti',
      permission: 'manage_users',
      color: '#10b981',
      description: 'Gestione utenti e ruoli',
      adminOnly: true
    },
    {
      text: 'Fornitori',
      icon: <BusinessIcon />,
      path: '/fornitori',
      permission: 'manage_suppliers',
      color: '#f97316',
      description: 'Gestione fornitori e laboratori riparazione',
      adminOnly: true
    },
    {
      text: 'Report',
      icon: <ReportsIcon />,
      path: '/report',
      permission: 'view_reports',
      color: '#f59e0b',
      description: isAdmin() ? 'Report completi e analytics' : 'Storico personale'
    }
  ];

  const drawer = (
    <Box 
      sx={{
        height: '100%',
        background: 'linear-gradient(180deg, rgba(102, 126, 234, 0.95) 0%, rgba(118, 75, 162, 0.95) 50%, rgba(240, 147, 251, 0.95) 100%)',
        backdropFilter: 'blur(20px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.1)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
          pointerEvents: 'none',
        }
      }}
    >
      {/* Header della Sidebar */}
      <Box
        sx={{
          p: 2,
          background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)',
          backdropFilter: 'blur(10px)',
          color: 'white',
          textAlign: 'center',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          position: 'relative',
          zIndex: 1,
          mb: 2
        }}
      >
        <Box 
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mb: 0,
            p: 1,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.3) 0%, rgba(255, 255, 255, 0.1) 100%)',
            backdropFilter: 'blur(10px)',
            width: 40,
            height: 40,
            mx: 'auto',
            animation: 'float 3s ease-in-out infinite'
          }}
        >
          <VideoIcon sx={{ fontSize: 20, color: '#fff', filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.3))' }} />
        </Box>
        <Typography 
          variant="h6" 
          noWrap 
          component="div"
          sx={{
            fontWeight: 700,
            background: 'linear-gradient(45deg, #fff 30%, #f0f8ff 90%)',
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            textShadow: '0 2px 4px rgba(0,0,0,0.3)',
            mb: 0
          }}
        >
          Gestionale Video
        </Typography>
        <Typography 
          variant="body2" 
          sx={{ 
            color: 'rgba(255, 255, 255, 0.9)',
            fontWeight: 500,
            textShadow: '0 1px 2px rgba(0,0,0,0.3)'
          }}
        >
          Emittente Televisiva
        </Typography>
        <Chip 
          label="ON AIR" 
          size="small" 
          sx={{ 
            mt: 1,
            backgroundColor: '#ff4444',
            color: '#fff',
            fontWeight: 600,
            animation: 'pulse 2s infinite',
            boxShadow: '0 0 10px rgba(255, 68, 68, 0.5)'
          }} 
        />
      </Box>
      
      {/* Menu Items */}
      <List role="menu" aria-label="Menu di navigazione principale" sx={{ 
        px: 2, 
        py: 2, 
        mt: 6,
        position: 'relative', 
        zIndex: 1, 
        overflow: 'auto', 
        maxHeight: '400px',
        '&::-webkit-scrollbar': {
          width: '12px',
          display: 'block',
        },
        '&::-webkit-scrollbar-track': {
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '6px',
          border: '1px solid rgba(255, 255, 255, 0.1)',
        },
        '&::-webkit-scrollbar-thumb': {
          background: 'rgba(255, 255, 255, 0.6)',
          borderRadius: '6px',
          border: '2px solid rgba(255, 255, 255, 0.1)',
          '&:hover': {
            background: 'rgba(255, 255, 255, 0.8)',
          },
          '&:active': {
            background: 'rgba(255, 255, 255, 0.9)',
          },
        },
        scrollbarWidth: 'auto',
        scrollbarColor: 'rgba(255, 255, 255, 0.6) rgba(255, 255, 255, 0.2)',
        overflowY: 'scroll'
      }}>
        {menuItems
          .filter(item => hasPermission(item.permission))
          .map((item, index) => {
            const isActive = location.pathname === item.path;
            return (
              <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                <ListItemButton
                  onClick={() => {
                    navigate(item.path);
                    if (isMobile) setMobileOpen(false);
                  }}
                  className="interactive-element"
                  role="menuitem"
                  aria-label={`Naviga a ${item.text}`}
                  aria-current={location.pathname === item.path ? 'page' : undefined}
                  sx={{
                    minHeight: 60,
                    px: 2,
                    mx: 1,
                    borderRadius: 3,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: isActive 
                      ? 'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.15) 100%)'
                      : 'transparent',
                    backdropFilter: isActive ? 'blur(10px)' : 'none',
                    border: isActive ? '1px solid rgba(255, 255, 255, 0.2)' : '1px solid transparent',
                    color: '#fff',
                    position: 'relative',
                    overflow: 'hidden',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: 0,
                      left: isActive ? 0 : '-100%',
                      width: '100%',
                      height: '100%',
                      background: `linear-gradient(90deg, transparent 0%, ${item.color}20 50%, transparent 100%)`,
                      transition: 'left 0.3s ease',
                    },
                    '&:hover': {
                      background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.2) 0%, rgba(255, 255, 255, 0.1) 100%)',
                      backdropFilter: 'blur(15px)',
                      transform: 'translateX(8px) scale(1.02)',
                      boxShadow: '0 8px 25px rgba(0, 0, 0, 0.15)',
                      '&::before': {
                        left: 0,
                      },
                      '& .MuiListItemIcon-root': {
                        transform: 'scale(1.2) rotate(5deg)',
                        filter: 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))',
                      },
                      '& .menu-text': {
                        transform: 'translateX(4px)',
                      }
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      color: isActive ? item.color : 'rgba(255, 255, 255, 0.9)',
                      minWidth: 0,
                      mr: 2,
                      justifyContent: 'center',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      filter: isActive ? 'drop-shadow(0 2px 8px rgba(0,0,0,0.3))' : 'none',
                      position: 'relative',
                      zIndex: 2,
                      '& svg': {
                        fontSize: '1.5rem'
                      }
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  <ListItemText 
                    className="menu-text"
                    primary={item.text}
                    secondary={item.description}
                    primaryTypographyProps={{
                      fontSize: '0.95rem',
                      fontWeight: isActive ? 700 : 600,
                      color: '#fff',
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      zIndex: 2,
                      sx: {
                        textShadow: '0 1px 2px rgba(0,0,0,0.3)'
                      }
                    }}
                    secondaryTypographyProps={{
                      fontSize: '0.8rem',
                      color: 'rgba(255, 255, 255, 0.7)',
                      fontWeight: 400,
                      mt: 0.2,
                      transition: 'all 0.3s ease',
                      position: 'relative',
                      zIndex: 2
                    }}
                  />
                  {isActive && (
                    <Box
                      sx={{
                        position: 'absolute',
                        right: 16,
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: item.color,
                        boxShadow: `0 0 10px ${item.color}`,
                        animation: 'pulse 2s infinite',
                        zIndex: 2
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            );
          })}
      </List>
      
      {/* User Profile Section */}
      <Box sx={{ mt: 'auto', p: 2, pt: 8, position: 'relative', zIndex: 1 }}>
        <Box
          sx={{
            p: 3,
            borderRadius: 3,
            background: 'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.15) 100%)',
            backdropFilter: 'blur(15px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            color: '#fff',
            position: 'relative',
            overflow: 'hidden',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'linear-gradient(45deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
              pointerEvents: 'none',
            }
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, position: 'relative', zIndex: 1 }}>
            <Avatar
              sx={{
                width: 48,
                height: 48,
                mr: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                border: '2px solid rgba(255, 255, 255, 0.3)',
                boxShadow: '0 4px 15px rgba(0, 0, 0, 0.2)',
                fontSize: '1.4rem',
                fontWeight: 700
              }}
            >
              {user?.nome?.charAt(0)}{user?.cognome?.charAt(0)}
            </Avatar>
            <Box sx={{ flex: 1 }}>
              <Typography 
                variant="subtitle1" 
                sx={{
                  fontWeight: 700,
                  color: '#fff',
                  textShadow: '0 1px 2px rgba(0,0,0,0.3)',
                  fontSize: '0.9rem'
                }}
              >
                {user?.nome} {user?.cognome}
              </Typography>
              <Typography 
                variant="caption" 
                sx={{
                  color: 'rgba(255, 255, 255, 0.8)',
                  fontSize: '0.75rem',
                  fontWeight: 500
                }}
              >
                Connesso
              </Typography>
            </Box>
          </Box>
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'relative', zIndex: 1 }}>
            <Chip
              label={user?.ruolo === 'amministratore' ? 'Admin' : 'Operatore'}
              size="small"
              sx={{
                backgroundColor: user?.ruolo === 'amministratore' ? '#f59e0b' : '#10b981',
                color: '#fff',
                fontWeight: 600,
                fontSize: '0.7rem',
                boxShadow: '0 2px 8px rgba(0, 0, 0, 0.2)'
              }}
            />
            <Box sx={{ display: 'flex', gap: 1 }}>
              <IconButton
                size="small"
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    transform: 'scale(1.1)'
                  }
                }}
                onClick={handleSettings}
              >
                <Settings fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                sx={{
                  color: 'rgba(255, 255, 255, 0.9)',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  backdropFilter: 'blur(10px)',
                  '&:hover': {
                    backgroundColor: 'rgba(255, 255, 255, 0.2)',
                    transform: 'scale(1.1)'
                  }
                }}
                onClick={handleLogout}
              >
                <Logout fontSize="small" />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      <AppBar
        position="fixed"
        sx={{
          width: { md: `calc(100% - ${drawerWidth}px)` },
          ml: { md: `${drawerWidth}px` },
          background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
          color: 'text.primary',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid #e2e8f0',
        }}
      >
        <Toolbar>
          <IconButton
              color="inherit"
              aria-label="Apri menu di navigazione"
              aria-expanded={mobileOpen}
              aria-controls="navigation-drawer"
              edge="start"
              onClick={handleDrawerToggle}
              sx={{ mr: 2, display: { md: 'none' } }}
            >
            <MenuIcon />
          </IconButton>
          
          <Typography
            variant="h6"
            noWrap
            component="div"
            sx={{
              flexGrow: 1,
              fontWeight: 700,
              fontSize: '1.25rem',
              background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '-0.025em',
            }}
          >
            🎬 {menuItems.find(item => item.path === location.pathname)?.text || 'Dashboard'}
          </Typography>
          
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <NotificationSystem />
            <Typography variant="body2" color="text.secondary">
              {user?.nome} {user?.cognome}
            </Typography>
            <IconButton
              size="large"
              edge="end"
              aria-label={`Profilo utente: ${user?.nome} ${user?.cognome}`}
              aria-controls={menuId}
              aria-haspopup="true"
              aria-expanded={Boolean(anchorEl)}
              onClick={handleProfileMenuOpen}
              color="inherit"
              className="interactive-element"
              sx={{
                color: '#64748b',
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  color: '#2563eb',
                  backgroundColor: '#2563eb08',
                  transform: 'scale(1.05)',
                },
              }}
            >
              <Avatar 
                src={currentUserProfile?.avatar}
                sx={{ 
                  width: 32, 
                  height: 32, 
                  background: 'linear-gradient(135deg, #2563eb 0%, #7c3aed 100%)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                }}
              >
                {!currentUserProfile?.avatar && `${user?.nome?.charAt(0)}${user?.cognome?.charAt(0)}`}
              </Avatar>
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorEl}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
            >
              <MenuItem onClick={handleViewProfile}>
                <ListItemIcon>
                  <AccountCircle fontSize="small" />
                </ListItemIcon>
                Profilo
              </MenuItem>
              <MenuItem onClick={handleSettings}>
                <ListItemIcon>
                  <Settings fontSize="small" />
                </ListItemIcon>
                Impostazioni
              </MenuItem>
              <Divider />
              <MenuItem onClick={handleLogout}>
                <ListItemIcon>
                  <Logout fontSize="small" />
                </ListItemIcon>
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>
      
      <Box
        component="nav"
        sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
      >
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={handleDrawerToggle}
          id="navigation-drawer"
          aria-label="Menu di navigazione mobile"
          ModalProps={{
            keepMounted: true,
          }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { 
              boxSizing: 'border-box', 
              width: drawerWidth,
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              borderRight: '1px solid #e2e8f0',
              boxShadow: '4px 0 12px rgba(0, 0, 0, 0.05)'
            },
          }}
          open
        >
          {drawer}
        </Drawer>
      </Box>
      
      <Box
        component="main"
        className="container-fluid"
        sx={{
          flexGrow: 1,
          p: 3,
          width: { md: `calc(100% - ${drawerWidth}px)` },
          mt: '64px',
          minHeight: 'calc(100vh - 64px)',
          backgroundColor: 'background.default'
        }}
      >
        {children}
      </Box>

      {/* Dialog Profilo Utente */}
      <Dialog
        open={showUserProfile}
        onClose={handleCloseProfile}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: 2,
            maxHeight: '90vh'
          }
        }}
      >
        <DialogTitle sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          pb: 1
        }}>
          <Typography variant="h5" component="div" sx={{ fontWeight: 600 }}>
            Profilo Utente
          </Typography>
          <IconButton onClick={handleCloseProfile} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        
        <DialogContent sx={{ pt: 2 }}>
          <Grid container spacing={3}>
            {/* Sezione Avatar e Info Base */}
            <Grid item xs={12} md={4}>
              <Card sx={{ textAlign: 'center', p: 2 }}>
                <Avatar
                  src={currentUserProfile?.avatar}
                  sx={{ 
                    width: 120, 
                    height: 120, 
                    mx: 'auto', 
                    mb: 2,
                    border: '4px solid',
                    borderColor: 'primary.main'
                  }}
                >
                  {!currentUserProfile?.avatar && `${user?.nome?.charAt(0)}${user?.cognome?.charAt(0)}`}
                </Avatar>
                <Typography variant="h6" gutterBottom>
                  {user?.nome} {user?.cognome}
                </Typography>
                <Chip 
                  label={isAdmin ? 'Amministratore' : 'Operatore'} 
                  color={isAdmin ? 'primary' : 'secondary'}
                  sx={{ mb: 2 }}
                />
                <Box sx={{ mb: 2 }}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Completamento Profilo
                  </Typography>
                  <LinearProgress 
                    variant="determinate" 
                    value={currentUserProfile?.completamentoProfile || 0}
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                  <Typography variant="caption" color="text.secondary">
                    {currentUserProfile?.completamentoProfile || 0}%
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                  <Rating value={currentUserProfile?.rating || 0} readOnly size="small" />
                  <Typography variant="body2" color="text.secondary">
                    {currentUserProfile?.rating || 0}/5
                  </Typography>
                </Box>
              </Card>
            </Grid>

            {/* Sezione Informazioni Dettagliate */}
            <Grid item xs={12} md={8}>
              <Card sx={{ p: 2, mb: 2 }}>
                <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <AccountCircle color="primary" />
                  Informazioni Personali
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="text.secondary">
                      Bio
                    </Typography>
                    <Typography variant="body1">
                      {currentUserProfile?.bio || 'Nessuna biografia disponibile'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <EmailIcon color="action" fontSize="small" />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Email
                        </Typography>
                        <Typography variant="body1">
                          {user?.email || 'Non disponibile'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <PhoneIcon color="action" fontSize="small" />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Telefono
                        </Typography>
                        <Typography variant="body1">
                          {currentUserProfile?.telefono || 'Non disponibile'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <LocationOnIcon color="action" fontSize="small" />
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          Indirizzo
                        </Typography>
                        <Typography variant="body1">
                          {currentUserProfile?.indirizzo || 'Non disponibile'}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>
              </Card>

              <Card sx={{ p: 2, mb: 2 }}>
                 <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                   <BusinessIcon color="primary" />
                   Informazioni Professionali
                 </Typography>
                 <Grid container spacing={2}>
                   <Grid item xs={12} sm={6}>
                     <Typography variant="body2" color="text.secondary">
                       Azienda
                     </Typography>
                     <Typography variant="body1">
                       {currentUserProfile?.azienda || 'Non disponibile'}
                     </Typography>
                   </Grid>
                   <Grid item xs={12} sm={6}>
                     <Typography variant="body2" color="text.secondary">
                       Posizione
                     </Typography>
                     <Typography variant="body1">
                       {currentUserProfile?.posizione || 'Non disponibile'}
                     </Typography>
                   </Grid>
                   <Grid item xs={12} sm={6}>
                     <Typography variant="body2" color="text.secondary">
                       Dipartimento
                     </Typography>
                     <Typography variant="body1">
                       {currentUserProfile?.dipartimento || 'Non disponibile'}
                     </Typography>
                   </Grid>
                   <Grid item xs={12} sm={6}>
                     <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                       {currentUserProfile?.tipoContratto === 'Assunto' ? 
                         <WorkIcon color="action" fontSize="small" /> : 
                         <AssignmentIcon color="action" fontSize="small" />
                       }
                       <Box>
                         <Typography variant="body2" color="text.secondary">
                           Tipo Contratto
                         </Typography>
                         <Chip 
                           label={currentUserProfile?.tipoContratto || 'Non specificato'}
                           size="small"
                           color={currentUserProfile?.tipoContratto === 'Assunto' ? 'success' : 'info'}
                           variant="outlined"
                         />
                       </Box>
                     </Box>
                   </Grid>
                   <Grid item xs={12} sm={6}>
                     <Typography variant="body2" color="text.secondary">
                       {currentUserProfile?.tipoContratto === 'Assunto' ? 'Data Assunzione' : 'Inizio Collaborazione'}
                     </Typography>
                     <Typography variant="body1">
                       {currentUserProfile?.tipoContratto === 'Assunto' ? 
                         (currentUserProfile?.dataAssunzione ? new Date(currentUserProfile.dataAssunzione).toLocaleDateString('it-IT') : 'Non disponibile') :
                         (currentUserProfile?.dataInizioCollaborazione ? new Date(currentUserProfile.dataInizioCollaborazione).toLocaleDateString('it-IT') : 'Non disponibile')
                       }
                     </Typography>
                   </Grid>
                 </Grid>
               </Card>

              {/* Sezione Competenze e Progetti */}
              <Card sx={{ p: 2 }}>
                <Box sx={{ mb: 2 }}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <StarIcon color="primary" />
                    Competenze e Progetti
                    <IconButton 
                      size="small" 
                      onClick={() => setExpandedProfile(!expandedProfile)}
                    >
                      {expandedProfile ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                    </IconButton>
                  </Typography>
                </Box>
                
                <Collapse in={expandedProfile}>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        Competenze
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        {currentUserProfile?.competenze?.map((competenza, index) => (
                          <Chip 
                            key={index} 
                            label={competenza} 
                            size="small" 
                            variant="outlined"
                            color="primary"
                          />
                        )) || <Typography variant="body2" color="text.secondary">Nessuna competenza registrata</Typography>}
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Typography variant="subtitle2" gutterBottom>
                        Progetti Recenti
                      </Typography>
                      <Box sx={{ mb: 2 }}>
                        {currentUserProfile?.progetti?.map((progetto, index) => (
                          <Typography key={index} variant="body2" sx={{ mb: 0.5 }}>
                            • {progetto}
                          </Typography>
                        )) || <Typography variant="body2" color="text.secondary">Nessun progetto registrato</Typography>}
                      </Box>
                    </Grid>
                    <Grid item xs={12}>
                      <Typography variant="subtitle2" gutterBottom>
                        Certificazioni
                      </Typography>
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                        {currentUserProfile?.certificazioni?.map((cert, index) => (
                          <Chip 
                            key={index} 
                            label={cert} 
                            size="small" 
                            color="secondary"
                          />
                        )) || <Typography variant="body2" color="text.secondary">Nessuna certificazione registrata</Typography>}
                      </Box>
                    </Grid>
                  </Grid>
                </Collapse>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        
        <DialogActions sx={{ p: 2, pt: 1 }}>
          <Button onClick={handleCloseProfile} variant="outlined">
            Chiudi
          </Button>
          <Button onClick={handleSettings} variant="contained">
            Modifica Profilo
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Layout;