import React from 'react';
import {
  Box,
  Typography,
  Button
} from '@mui/material';
import {
  Warning,
  Schedule,
  CheckCircle,
  Assignment
} from '@mui/icons-material';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

const DynamicAlertsSystem = ({ alerts, markAlertAsRead }) => {
  const navigate = useNavigate();

  // Configurazione stile basata sulla priorità
  const getAlertStyle = (priority) => {
    switch (priority) {
      case 'urgent':
        return {
          bgcolor: '#fef2f2',
          border: '1px solid #fecaca',
          iconBg: '#ef4444',
          textColor: '#dc2626',
          subTextColor: '#7f1d1d',
          captionColor: '#991b1b',
          icon: Warning,
          animation: 'pulse 2s infinite'
        };
      case 'medium':
        return {
          bgcolor: '#fffbeb',
          border: '1px solid #fed7aa',
          iconBg: '#f59e0b',
          textColor: '#d97706',
          subTextColor: '#92400e',
          captionColor: '#a16207',
          icon: Schedule
        };
      case 'info':
        return {
          bgcolor: '#eff6ff',
          border: '1px solid #bfdbfe',
          iconBg: '#3b82f6',
          textColor: '#1d4ed8',
          subTextColor: '#1e40af',
          captionColor: '#1e3a8a',
          icon: CheckCircle
        };
      default:
        return {
          bgcolor: '#f8fafc',
          border: '1px solid #e2e8f0',
          iconBg: '#64748b',
          textColor: '#334155',
          subTextColor: '#475569',
          captionColor: '#64748b',
          icon: Assignment
        };
    }
  };

  const handleAlertAction = (alert) => {
    // Azione basata sul tipo di alert
    if (alert.type === 'maintenance') {
      toast.info('Apertura modulo gestione manutenzione...');
      navigate('/equipment');
    } else if (alert.type === 'contract') {
      toast.info('Apertura procedura rinnovo contratto...');
    } else if (alert.type === 'equipment') {
      toast.info('Visualizzazione dettagli attrezzatura...');
      navigate('/equipment');
    }
    markAlertAsRead(alert.id);
  };

  const getButtonText = (alertType) => {
    switch (alertType) {
      case 'maintenance':
        return 'Gestisci';
      case 'contract':
        return 'Rinnova';
      default:
        return 'Visualizza';
    }
  };

  if (alerts.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: 4,
          borderRadius: 2,
          bgcolor: '#f0fdf4',
          border: '1px solid #bbf7d0'
        }}
      >
        <CheckCircle sx={{ color: '#16a34a', mr: 1 }} />
        <Typography color="#15803d" fontWeight={500}>
          Nessun alert attivo - Tutto funziona correttamente!
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      {alerts.slice(0, 3).map((alert) => {
        const style = getAlertStyle(alert.priority);
        const IconComponent = style.icon;

        return (
          <Box
            key={alert.id}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              p: 2,
              mb: 2,
              borderRadius: 2,
              bgcolor: style.bgcolor,
              border: style.border,
              transition: 'all 0.3s ease',
              animation: style.animation,
              '&:hover': {
                transform: 'translateX(4px)',
                boxShadow: `0 4px 12px ${style.iconBg}25`
              }
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '50%',
                bgcolor: style.iconBg,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <IconComponent sx={{ color: 'white', fontSize: 20 }} />
            </Box>
            <Box flex={1}>
              <Typography variant="body1" fontWeight={600} color={style.textColor}>
                {alert.title}
              </Typography>
              <Typography variant="body2" sx={{ color: style.subTextColor, fontWeight: 500 }}>
                {alert.message}
              </Typography>
              <Typography variant="caption" color={style.captionColor}>
                {alert.timestamp}
              </Typography>
            </Box>
            <Button
              size="small"
              variant={alert.priority === 'urgent' ? 'contained' : 'outlined'}
              onClick={() => handleAlertAction(alert)}
              sx={{
                ...(alert.priority === 'urgent' ? {
                  bgcolor: style.iconBg,
                  '&:hover': { bgcolor: style.textColor }
                } : {
                  borderColor: style.iconBg,
                  color: style.iconBg,
                  '&:hover': { bgcolor: `${style.iconBg}10` }
                }),
                borderRadius: 2,
                py: 0.5,
                px: 1.5,
                fontSize: '0.75rem'
              }}
            >
              {getButtonText(alert.type)}
            </Button>
          </Box>
        );
      })}
    </Box>
  );
};

export default DynamicAlertsSystem;