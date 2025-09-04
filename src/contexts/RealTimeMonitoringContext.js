import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Creazione del context per il monitoraggio in tempo reale
const RealTimeMonitoringContext = createContext();

// Hook personalizzato per utilizzare il context
export const useRealTimeMonitoring = () => {
  const context = useContext(RealTimeMonitoringContext);
  if (!context) {
    throw new Error('useRealTimeMonitoring deve essere utilizzato all\'interno di RealTimeMonitoringProvider');
  }
  return context;
};

// Provider per il monitoraggio in tempo reale
export const RealTimeMonitoringProvider = ({ children }) => {
  const [alerts, setAlerts] = useState([
    {
      id: 'alert-1',
      type: 'maintenance',
      priority: 'urgent',
      title: 'Manutenzione Urgente Richiesta',
      message: 'Camera Sony FX3 #001 - Problema al sensore rilevato',
      timestamp: new Date().toISOString(),
      isRead: false,
      section: 'equipment',
      itemId: 'fx3-001',
      action: 'Gestisci'
    },
    {
      id: 'alert-2',
      type: 'contract',
      priority: 'medium',
      title: 'Scadenza Contratto Noleggio',
      message: 'Microfono Rode #006 - Scadenza tra 3 giorni',
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      isRead: false,
      section: 'transactions',
      itemId: 'rode-006',
      action: 'Rinnova'
    },
    {
      id: 'alert-3',
      type: 'info',
      priority: 'informative',
      title: 'Nuova Attrezzatura Disponibile',
      message: 'Drone DJI Mini 3 Pro è disponibile per il noleggio',
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      isRead: false,
      section: 'equipment',
      itemId: 'dji-mini-3',
      action: 'Visualizza'
    }
  ]);

  const [recentActivities, setRecentActivities] = useState([
    {
      id: 'activity-1',
      type: 'rental',
      message: 'Nuovo noleggio: Camera Canon EOS R5',
      timestamp: new Date().toISOString(),
      user: 'Mario Rossi'
    },
    {
      id: 'activity-2',
      type: 'return',
      message: 'Restituzione: Obiettivo 24-70mm',
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      user: 'Giulia Bianchi'
    }
  ]);

  // Funzione per aggiungere un nuovo alert
  const addAlert = useCallback((alert) => {
    const newAlert = {
      ...alert,
      id: `alert-${Date.now()}`,
      timestamp: new Date().toISOString(),
      isRead: false
    };
    setAlerts(prev => [newAlert, ...prev]);
  }, []);

  // Funzione per segnare un alert come letto
  const markAlertAsRead = useCallback((alertId) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, isRead: true } : alert
    ));
  }, []);

  // Funzione per rimuovere un alert
  const removeAlert = useCallback((alertId) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  }, []);

  // Funzione per aggiungere una nuova attività
  const addActivity = useCallback((activity) => {
    const newActivity = {
      ...activity,
      id: `activity-${Date.now()}`,
      timestamp: new Date().toISOString()
    };
    setRecentActivities(prev => [newActivity, ...prev.slice(0, 9)]); // Mantieni solo le ultime 10
  }, []);

  // Contatori per le diverse priorità
  const urgentAlertsCount = alerts.filter(alert => alert.priority === 'urgent' && !alert.isRead).length;
  const mediumAlertsCount = alerts.filter(alert => alert.priority === 'medium' && !alert.isRead).length;
  const informativeAlertsCount = alerts.filter(alert => alert.priority === 'informative' && !alert.isRead).length;
  const totalUnreadAlerts = urgentAlertsCount + mediumAlertsCount + informativeAlertsCount;

  // Simulazione di eventi automatici per la manutenzione
  useEffect(() => {
    const interval = setInterval(() => {
      // Simula la generazione automatica di alert di manutenzione
      const shouldGenerateAlert = Math.random() < 0.1; // 10% di probabilità ogni 30 secondi
      
      if (shouldGenerateAlert) {
        const equipmentTypes = ['Camera', 'Obiettivo', 'Microfono', 'Drone', 'Stabilizzatore'];
        const randomEquipment = equipmentTypes[Math.floor(Math.random() * equipmentTypes.length)];
        const randomId = Math.floor(Math.random() * 100) + 1;
        
        addAlert({
          type: 'maintenance',
          priority: Math.random() < 0.3 ? 'urgent' : 'medium',
          title: 'Alert Automatico di Manutenzione',
          message: `${randomEquipment} #${randomId.toString().padStart(3, '0')} - Controllo programmato richiesto`,
          section: 'equipment',
          itemId: `${randomEquipment.toLowerCase()}-${randomId}`,
          action: 'Gestisci'
        });
      }
    }, 30000); // Ogni 30 secondi

    return () => clearInterval(interval);
  }, [addAlert]);

  const value = {
    alerts,
    recentActivities,
    addAlert,
    markAlertAsRead,
    removeAlert,
    addActivity,
    urgentAlertsCount,
    mediumAlertsCount,
    informativeAlertsCount,
    totalUnreadAlerts
  };

  return (
    <RealTimeMonitoringContext.Provider value={value}>
      {children}
    </RealTimeMonitoringContext.Provider>
  );
};

export default RealTimeMonitoringContext;