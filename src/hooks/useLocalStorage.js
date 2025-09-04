import { useState, useEffect } from 'react';

/**
 * Hook personalizzato per sincronizzare stato con localStorage
 * Basato sulle best practices trovate online per evitare problemi di sincronizzazione
 */
export const useLocalStorage = (key, initialValue) => {
  // Stato per memorizzare il valore
  const [storedValue, setStoredValue] = useState(() => {
    try {
      // Ottieni dal localStorage locale
      const item = window.localStorage.getItem(key);
      // Analizza il JSON memorizzato o se nessuno restituisce initialValue
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      // Se errore restituisce initialValue
      console.error(`Error reading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  // Restituisce una versione wrapped di useState setter function che...
  // ...persiste il nuovo valore nel localStorage.
  const setValue = (value) => {
    try {
      // Permette al valore di essere una funzione così abbiamo la stessa API di useState
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      // Salva nello stato
      setStoredValue(valueToStore);
      // Salva nel localStorage locale
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
      
      // Dispatch evento personalizzato per sincronizzazione cross-tab
      window.dispatchEvent(
        new CustomEvent('localStorage', {
          detail: {
            key,
            newValue: valueToStore,
          },
        })
      );
    } catch (error) {
      // Un'implementazione più avanzata gestirebbe l'errore case
      console.error(`Error setting localStorage key "${key}":`, error);
    }
  };

  // Ascolta i cambiamenti nel localStorage da altre tab/finestre
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === key && e.newValue !== null) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          console.error(`Error parsing localStorage key "${key}":`, error);
        }
      }
    };

    // Ascolta eventi storage nativi (da altre tab)
    window.addEventListener('storage', handleStorageChange);
    
    // Ascolta eventi personalizzati (dalla stessa tab)
    const handleCustomStorageChange = (e) => {
      if (e.detail.key === key) {
        setStoredValue(e.detail.newValue);
      }
    };
    window.addEventListener('localStorage', handleCustomStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorage', handleCustomStorageChange);
    };
  }, [key]);

  return [storedValue, setValue];
};

/**
 * Hook specifico per la gestione dei messaggi
 */
export const useMessages = () => {
  const [messages, setMessages] = useLocalStorage('internalMessages', []);
  
  const addMessage = (newMessage) => {
    const messageWithId = {
      ...newMessage,
      id: Date.now() + Math.random(), // ID più unico
      timestamp: new Date().toISOString(),
      read: false
    };
    
    setMessages(prevMessages => [...prevMessages, messageWithId]);
    return messageWithId;
  };
  
  const markAsRead = (messageId) => {
    setMessages(prevMessages => 
      prevMessages.map(msg => 
        msg.id === messageId ? { ...msg, read: true } : msg
      )
    );
  };
  
  const deleteMessage = (messageId) => {
    setMessages(prevMessages => 
      prevMessages.filter(msg => msg.id !== messageId)
    );
  };
  
  const getConversationsForUser = (userId) => {
    return messages.filter(msg => msg.from === userId || msg.to === userId);
  };
  
  return {
    messages,
    addMessage,
    markAsRead,
    deleteMessage,
    getConversationsForUser,
    setMessages
  };
};