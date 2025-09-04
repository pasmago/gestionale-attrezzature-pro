import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { toast } from 'react-toastify';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth deve essere utilizzato all\'interno di AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Simulazione utenti per demo (in produzione verrebbe da API)
  const demoUsers = [
    {
      id: 1,
      username: 'admin',
      password: 'admin123',
      nome: 'Mario',
      cognome: 'Rossi',
      email: 'admin@emittente.tv',
      ruolo: 'amministratore',
      attivo: true
    },
    {
      id: 2,
      username: 'operatore1',
      password: 'op123',
      nome: 'Giulia',
      cognome: 'Bianchi',
      email: 'giulia.bianchi@emittente.tv',
      ruolo: 'operatore',
      attivo: true
    },
    {
      id: 3,
      username: 'operatore2',
      password: 'op123',
      nome: 'Luca',
      cognome: 'Verdi',
      email: 'luca.verdi@emittente.tv',
      ruolo: 'operatore',
      attivo: true
    }
  ];

  // Dati di esempio per le attrezzature
  const mockEquipment = [
    {
      id: 1,
      nome: 'Sony FX6',
      categoria: 'Videocamera',
      available: true,
      currentUser: null,
      lastUpdate: new Date().toISOString(),
      serialNumber: 'SN001FX6',
      acquisitionDate: '2023-01-15',
      condition: 'Eccellente',
      location: 'Magazzino A - Scaffale 1'
    },
    {
      id: 2,
      nome: 'Canon EOS R5',
      categoria: 'Fotocamera',
      available: false,
      currentUser: 'Giulia Bianchi',
      lastUpdate: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      serialNumber: 'CN002R5',
      acquisitionDate: '2023-03-20',
      condition: 'Buona',
      location: 'In uso'
    },
    {
      id: 3,
      nome: 'Rode PodMic',
      categoria: 'Microfono',
      available: true,
      currentUser: null,
      lastUpdate: new Date().toISOString(),
      serialNumber: 'RD003PM',
      acquisitionDate: '2023-02-10',
      condition: 'Eccellente',
      location: 'Magazzino B - Scaffale 2'
    },
    {
      id: 4,
      nome: 'Blackmagic ATEM Mini',
      categoria: 'Mixer Video',
      available: true,
      currentUser: null,
      lastUpdate: new Date().toISOString(),
      serialNumber: 'BM004ATM',
      acquisitionDate: '2023-04-05',
      condition: 'Eccellente',
      location: 'Magazzino A - Scaffale 3'
    },
    {
      id: 5,
      nome: 'Shure SM7B',
      categoria: 'Microfono',
      available: false,
      currentUser: 'Luca Verdi',
      lastUpdate: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
      serialNumber: 'SH005SM7',
      acquisitionDate: '2023-01-30',
      condition: 'Buona',
      location: 'In uso'
    },
    {
      id: 6,
      nome: 'DJI Ronin-S',
      categoria: 'Stabilizzatore',
      available: true,
      currentUser: null,
      lastUpdate: new Date().toISOString(),
      serialNumber: 'DJ006RS',
      acquisitionDate: '2023-05-12',
      condition: 'Eccellente',
      location: 'Magazzino C - Scaffale 1'
    },
    {
      id: 7,
      nome: 'Zoom H6',
      categoria: 'Registratore Audio',
      available: true,
      currentUser: null,
      lastUpdate: new Date().toISOString(),
      serialNumber: 'ZM007H6',
      acquisitionDate: '2023-02-25',
      condition: 'Buona',
      location: 'Magazzino B - Scaffale 1'
    },
    {
      id: 8,
      nome: 'Godox SL-60W',
      categoria: 'Illuminazione',
      available: false,
      currentUser: 'Marco Bianchi',
      lastUpdate: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
      serialNumber: 'GD008SL',
      acquisitionDate: '2023-03-08',
      condition: 'Eccellente',
      location: 'In uso'
    }
  ];

  useEffect(() => {
    // Controlla se c'è un utente salvato nei cookie
    const savedUser = Cookies.get('user');
    if (savedUser) {
      try {
        const userData = JSON.parse(savedUser);
        setUser(userData);
      } catch (error) {
        console.error('Errore nel parsing dei dati utente:', error);
        Cookies.remove('user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (username, password) => {
    try {
      setLoading(true);
      
      // Simulazione chiamata API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const foundUser = demoUsers.find(
        u => u.username === username && u.password === password && u.attivo
      );
      
      if (!foundUser) {
        throw new Error('Credenziali non valide');
      }
      
      const { password: _, ...userWithoutPassword } = foundUser;
      
      setUser(userWithoutPassword);
      Cookies.set('user', JSON.stringify(userWithoutPassword), { expires: 7 });
      
      toast.success(`Benvenuto, ${foundUser.nome}!`);
      return userWithoutPassword;
    } catch (error) {
      toast.error(error.message || 'Errore durante il login');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    Cookies.remove('user');
    toast.info('Logout effettuato con successo');
  };

  const isAdmin = () => {
    return user?.ruolo === 'amministratore';
  };

  const isOperator = () => {
    return user?.ruolo === 'operatore';
  };

  const hasPermission = (permission) => {
    if (!user) return false;
    
    const permissions = {
      amministratore: [
        // Accesso completo a tutte le funzionalità
        'view_dashboard',
        'manage_equipment',
        'view_equipment',
        'add_equipment',
        'edit_equipment',
        'delete_equipment',
        'view_equipment_costs',
        'view_equipment_maintenance',
        'view_equipment_depreciation',
        'view_equipment_usage_hours',
        'view_equipment_history',
        'monitor_realtime_usage',
        'view_user_history',
        'cancel_withdrawal',
        'view_action_logs',
        'view_deleted_withdrawals',
        'manage_transactions',
        'view_transactions',
        'manage_users',
        'view_users',
        'add_users',
        'remove_users',
        'assign_roles',
        'manage_suppliers',
        'view_suppliers',
        'add_suppliers',
        'edit_suppliers',
        'delete_suppliers',
        'view_reports',
        'export_data',
        'system_settings'
      ],
      operatore: [
        // Accesso limitato e collaborativo
        'view_dashboard',
        'view_equipment',
        'view_equipment_images',
        'view_realtime_availability',
        'view_current_users',
        'withdraw_equipment',
        'return_equipment',
        'manage_transactions',
        'view_transactions',
        'view_own_history',
        'view_usage_suggestions',
        'view_alternatives',
        'report_malfunctions',
        'digital_signature',
        // Esclusi: costi, ammortamento, dettagli manutenzione
        // 'view_equipment_costs',
        // 'view_equipment_maintenance', 
        // 'view_equipment_depreciation'
      ]
    };
    
    return permissions[user.ruolo]?.includes(permission) || false;
  };

  // Funzioni helper specifiche per i ruoli
  const canViewSensitiveData = () => {
    return user?.ruolo === 'amministratore';
  };

  const canManageUsers = () => {
    return user?.ruolo === 'amministratore';
  };

  const canCancelWithdrawals = () => {
    return user?.ruolo === 'amministratore';
  };

  const canViewActionLogs = () => {
    return user?.ruolo === 'amministratore';
  };

  const canWithdrawEquipment = () => {
    return user?.ruolo === 'operatore' || user?.ruolo === 'amministratore';
  };

  const canReportMalfunctions = () => {
    return user?.ruolo === 'operatore' || user?.ruolo === 'amministratore';
  };

  const value = {
    user,
    login,
    logout,
    isAdmin,
    isOperator,
    hasPermission,
    canViewSensitiveData,
    canManageUsers,
    canCancelWithdrawals,
    canViewActionLogs,
    canWithdrawEquipment,
    canReportMalfunctions,
    mockEquipment,
    demoUsers
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};