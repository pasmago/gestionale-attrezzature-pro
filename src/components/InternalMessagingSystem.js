import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';

const InternalMessagingSystem = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('conversations');
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [selectedConversation, setSelectedConversation] = useState(null);
  const [newMessage, setNewMessage] = useState({
    recipient: '',
    type: 'generale',
    subject: '',
    content: '',
    priority: 'normale'
  });

  // Carica dati dal localStorage
  useEffect(() => {
    try {
      const savedMessages = localStorage.getItem('internalMessages');
      const savedUsers = localStorage.getItem('systemUsers');
      
      console.log('Loading from localStorage...');
      console.log('Raw savedMessages:', savedMessages);
      
      if (savedMessages && savedMessages !== 'null') {
        const parsedMessages = JSON.parse(savedMessages);
        console.log('Parsed messages:', parsedMessages);
        setMessages(Array.isArray(parsedMessages) ? parsedMessages : []);
      } else {
        console.log('No saved messages found, initializing empty array');
        setMessages([]);
      }
      
      if (savedUsers && savedUsers !== 'null') {
        const parsedUsers = JSON.parse(savedUsers);
        setUsers(Array.isArray(parsedUsers) ? parsedUsers : []);
      } else {
        // Genera utenti sincronizzati con AuthContext
        const defaultUsers = [
          { id: 1, name: 'Mario Rossi', role: 'amministratore', email: 'admin@emittente.tv' },
          { id: 2, name: 'Giulia Bianchi', role: 'operatore', email: 'giulia.bianchi@emittente.tv' },
          { id: 3, name: 'Luca Verdi', role: 'operatore', email: 'luca.verdi@emittente.tv' }
        ];
        setUsers(defaultUsers);
        localStorage.setItem('systemUsers', JSON.stringify(defaultUsers));
      }
    } catch (error) {
      console.error('Error loading data from localStorage:', error);
      setMessages([]);
      setUsers([]);
    }
  }, []);

  // Funzione per cancellare messaggi vecchi (più di 30 giorni)
  const handleClearOldMessages = () => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const filteredMessages = messages.filter(msg => {
      const messageDate = new Date(msg.timestamp);
      return messageDate > thirtyDaysAgo;
    });
    
    setMessages(filteredMessages);
    localStorage.setItem('internalMessages', JSON.stringify(filteredMessages));
    
    const deletedCount = messages.length - filteredMessages.length;
    alert(`Cancellati ${deletedCount} messaggi più vecchi di 30 giorni.`);
  };

  // Funzione per inviare un nuovo messaggio
  const handleSendMessage = () => {
    if (!newMessage.recipient || !newMessage.subject || !newMessage.content) {
      alert('Compila tutti i campi obbligatori');
      return;
    }

    // Usa la funzione helper già definita
    const currentUserId = getCurrentUserId();
    
    console.log('Current user:', user);
    console.log('Sending message from user ID:', currentUserId, 'to user ID:', newMessage.recipient);

    const message = {
      id: Date.now(),
      from: currentUserId,
      to: parseInt(newMessage.recipient),
      type: newMessage.type,
      subject: newMessage.subject,
      content: newMessage.content,
      priority: newMessage.priority,
      timestamp: new Date().toISOString(),
      read: false
    };
    
    console.log('Created message:', message);

    const updatedMessages = [...messages, message];
    setMessages(updatedMessages);
    localStorage.setItem('internalMessages', JSON.stringify(updatedMessages));
    
    console.log('Updated messages array:', updatedMessages);
    console.log('Saved to localStorage');

    // Reset form
    setNewMessage({
      recipient: '',
      type: 'generale',
      subject: '',
      content: '',
      priority: 'normale'
    });

    // Trova il nome dell'utente mittente da AuthContext
    const senderName = user ? `${user.nome} ${user.cognome}` : 'Utente sconosciuto';
    const recipientUser = users.find(u => u.id === parseInt(newMessage.recipient));
    const recipientName = recipientUser ? recipientUser.name : 'Destinatario sconosciuto';
    
    console.log('Alert info - Sender from AuthContext:', senderName);
    console.log('Alert info - Recipient from users array:', recipientName);
    
    alert(`Messaggio inviato con successo da ${senderName} a ${recipientName}!`);
    setActiveTab('conversations');
  };

  // Funzione helper per ottenere il nome dell'utente da AuthContext o dall'array users
  const getUserName = (userId) => {
    // Prima prova a trovare l'utente in AuthContext se è l'utente corrente
    if (user && user.id === userId) {
      return `${user.nome} ${user.cognome}`;
    }
    
    // Altrimenti cerca nell'array users del sistema di messaggistica
    const systemUser = users.find(u => u.id === userId);
    return systemUser ? systemUser.name : 'Utente Sconosciuto';
  };

  // Funzione helper per ottenere l'ID dell'utente corrente
  const getCurrentUserId = () => {
    console.log('getCurrentUserId - Current user from AuthContext:', user);
    console.log('getCurrentUserId - Available users in system:', users);
    
    if (!user) {
      console.warn('getCurrentUserId - No user logged in');
      return null;
    }
    
    // Usa l'ID diretto dall'AuthContext se disponibile
    if (user.id) {
      console.log('getCurrentUserId - Using direct ID from AuthContext:', user.id);
      return user.id;
    }
    
    // Fallback per compatibilità con nomi completi
    const fullName = user.name || `${user.nome} ${user.cognome}`;
    console.log('getCurrentUserId - Constructed fullName:', fullName);
    
    if (!fullName) {
      console.warn('getCurrentUserId - Could not construct fullName');
      return null;
    }
    
    // Cerca l'utente nella lista degli utenti esistenti
    const existingUser = users.find(u => u.name === fullName);
    console.log('getCurrentUserId - Found existing user:', existingUser);
    
    if (existingUser) {
      console.log('getCurrentUserId - Returning existing user ID:', existingUser.id);
      return existingUser.id;
    }
    
    // Se l'utente non esiste, crealo automaticamente (scalabilità)
    const newUserId = Math.max(...users.map(u => u.id), 0) + 1;
    const newUser = {
      id: newUserId,
      name: fullName,
      role: user.ruolo || 'operatore',
      email: user.email || `${fullName.toLowerCase().replace(' ', '.')}@emittente.tv`
    };
    
    const updatedUsers = [...users, newUser];
    setUsers(updatedUsers);
    localStorage.setItem('systemUsers', JSON.stringify(updatedUsers));
    
    console.log(`getCurrentUserId - Nuovo utente creato automaticamente:`, newUser);
    return newUserId;
  };

  // Genera conversazioni dai messaggi con filtraggio migliorato
  useEffect(() => {
    console.log('Current user:', user);
    console.log('All messages:', messages);
    
    const currentUserId = getCurrentUserId();
    console.log('Current user ID determined:', currentUserId);
    
    if (!currentUserId) {
      console.warn('User ID not found, clearing conversations');
      setConversations([]);
      return;
    }
    
    // Filtra messaggi dove l'utente corrente è mittente O destinatario
    const userConversations = messages.filter(msg => {
      // Assicurati che tutti gli ID siano numeri per il confronto
      const msgFrom = parseInt(msg.from);
      const msgTo = parseInt(msg.to);
      const currentUserIdNum = parseInt(currentUserId);
      
      const isParticipant = (msgFrom === currentUserIdNum) || (msgTo === currentUserIdNum);
      console.log(`Message ${msg.id}: from=${msg.from}(${msgFrom}), to=${msg.to}(${msgTo}), currentUser=${currentUserId}(${currentUserIdNum}), isParticipant=${isParticipant}`);
      return isParticipant;
    });
    
    console.log('Filtered user conversations:', userConversations);
    setConversations(userConversations);
  }, [messages, user, users]);

  return (
    <div className="internal-messaging-system">
      <div className="messaging-header">
        <div className="header-top">
          <h2>Sistema di Messaggistica Interno</h2>
          <button 
            className="clear-old-btn" 
            onClick={handleClearOldMessages}
            title="Cancella messaggi più vecchi di 30 giorni"
          >
            🗑️ Pulisci Vecchi
          </button>
        </div>
        <div className="tab-navigation">
          <button 
            className={`tab-btn ${activeTab === 'conversations' ? 'active' : ''}`}
            onClick={() => setActiveTab('conversations')}
          >
            Conversazioni
          </button>
          <button 
            className={`tab-btn ${activeTab === 'chat' ? 'active' : ''}`}
            onClick={() => setActiveTab('chat')}
          >
            Chat
          </button>
          <button 
            className={`tab-btn ${activeTab === 'new' ? 'active' : ''}`}
            onClick={() => setActiveTab('new')}
          >
            Nuovo Messaggio
          </button>
        </div>
      </div>

      <div className="messaging-content">
        {activeTab === 'conversations' && (
          <div className="conversations-tab">
            <h3>Le Tue Conversazioni</h3>
            {conversations.length === 0 ? (
              <p>Nessuna conversazione disponibile al momento.</p>
            ) : (
              <div className="conversations-list scrollable-content">
                {conversations.map(conversation => {
                  // Usa la funzione helper per identificare l'utente
                  const currentUserId = getCurrentUserId();
                  if (!currentUserId) return null;
                  
                  const otherUserId = conversation.from === currentUserId ? conversation.to : conversation.from;
                  const otherUserName = getUserName(otherUserId);
                  
                  return (
                    <div key={conversation.id} className="conversation-item">
                      <div className="conversation-header">
                        <strong>{otherUserName}</strong>
                        <span className={`priority-badge priority-${conversation.priority}`}>
                          {conversation.priority}
                        </span>
                      </div>
                      <div className="conversation-subject">{conversation.subject}</div>
                      <div className="conversation-preview">
                        {conversation.content.substring(0, 100)}...
                      </div>
                      <div className="conversation-meta">
                        <span className="conversation-type">{conversation.type}</span>
                        <span className="conversation-time">
                          {new Date(conversation.timestamp).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'chat' && (
          <div className="chat-tab">
            <h3>Chat Attiva</h3>
            <p>Seleziona una conversazione per iniziare a chattare.</p>
          </div>
        )}

        {activeTab === 'new' && (
          <div className="new-message-tab">
            <h3>Nuovo Messaggio</h3>
            <form className="message-form scrollable-content">
              <div className="form-group">
                <label>Destinatario:</label>
                <select 
                  value={newMessage.recipient} 
                  onChange={(e) => setNewMessage({...newMessage, recipient: e.target.value})}
                >
                  <option value="">Seleziona destinatario</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>{user.name} ({user.role})</option>
                  ))}
                </select>
              </div>
              
              <div className="form-group">
                <label>Tipo Messaggio:</label>
                <select 
                  value={newMessage.type} 
                  onChange={(e) => setNewMessage({...newMessage, type: e.target.value})}
                >
                  <option value="generale">Generale</option>
                  <option value="attrezzatura">Attrezzatura</option>
                  <option value="urgente">Urgente</option>
                  <option value="promemoria">Promemoria</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Oggetto:</label>
                <input 
                  type="text" 
                  value={newMessage.subject} 
                  onChange={(e) => setNewMessage({...newMessage, subject: e.target.value})}
                  placeholder="Inserisci oggetto del messaggio"
                />
              </div>
              
              <div className="form-group">
                <label>Priorità:</label>
                <select 
                  value={newMessage.priority} 
                  onChange={(e) => setNewMessage({...newMessage, priority: e.target.value})}
                >
                  <option value="bassa">Bassa</option>
                  <option value="normale">Normale</option>
                  <option value="alta">Alta</option>
                  <option value="critica">Critica</option>
                </select>
              </div>
              
              <div className="form-group">
                <label>Messaggio:</label>
                <textarea 
                  value={newMessage.content} 
                  onChange={(e) => setNewMessage({...newMessage, content: e.target.value})}
                  placeholder="Scrivi il tuo messaggio qui..."
                  rows="4"
                />
              </div>
              
              <button type="button" className="send-btn" onClick={handleSendMessage}>
                 Invia Messaggio
               </button>
            </form>
          </div>
        )}
      </div>

      <style jsx>{`
        .internal-messaging-system {
          background: white;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
          overflow: hidden;
        }
        
        .messaging-header {
          background: #f8f9fa;
          padding: 20px;
          border-bottom: 1px solid #dee2e6;
        }
        
        .header-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
        }
        
        .messaging-header h2 {
          margin: 0;
          color: #333;
        }
        
        .clear-old-btn {
          padding: 8px 12px;
          background: #dc3545;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          transition: background-color 0.2s;
        }
        
        .clear-old-btn:hover {
          background: #c82333;
        }
        
        .tab-navigation {
          display: flex;
          gap: 10px;
        }
        
        .tab-btn {
          padding: 8px 16px;
          border: 1px solid #dee2e6;
          background: white;
          border-radius: 4px;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .tab-btn:hover {
          background: #e9ecef;
        }
        
        .tab-btn.active {
          background: #007bff;
          color: white;
          border-color: #007bff;
        }
        
        .messaging-content {
          padding: 20px;
          min-height: 400px;
          max-height: 600px;
        }
        
        .scrollable-content {
          max-height: 400px;
          overflow-y: auto;
          border: 1px solid #dee2e6;
          border-radius: 4px;
          padding: 10px;
        }
        
        .scrollable-content::-webkit-scrollbar {
          width: 8px;
        }
        
        .scrollable-content::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        
        .scrollable-content::-webkit-scrollbar-thumb {
          background: #c1c1c1;
          border-radius: 4px;
        }
        
        .scrollable-content::-webkit-scrollbar-thumb:hover {
          background: #a8a8a8;
        }
        
        .messaging-content h3 {
          margin-top: 0;
          color: #333;
        }
        
        .message-form {
          max-width: 600px;
        }
        
        .form-group {
          margin-bottom: 15px;
        }
        
        .form-group label {
          display: block;
          margin-bottom: 5px;
          font-weight: 500;
          color: #333;
        }
        
        .form-group input,
        .form-group select,
        .form-group textarea {
          width: 100%;
          padding: 8px 12px;
          border: 1px solid #dee2e6;
          border-radius: 4px;
          font-size: 14px;
          box-sizing: border-box;
        }
        
        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          outline: none;
          border-color: #007bff;
          box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
        }
        
        .send-btn {
          background: #28a745;
          color: white;
          border: none;
          padding: 10px 20px;
          border-radius: 4px;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          transition: background 0.2s;
        }
        
        .send-btn:hover {
          background: #218838;
        }
        
        .conversations-list {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }
        
        .conversation-item {
          border: 1px solid #dee2e6;
          border-radius: 8px;
          padding: 15px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
        }
        
        .conversation-item:hover {
          box-shadow: 0 2px 8px rgba(0,0,0,0.1);
          border-color: #007bff;
        }
        
        .conversation-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        
        .conversation-header strong {
          color: #333;
          font-size: 16px;
        }
        
        .priority-badge {
          padding: 4px 8px;
          border-radius: 12px;
          font-size: 12px;
          font-weight: 500;
          text-transform: uppercase;
        }
        
        .priority-bassa {
          background: #d4edda;
          color: #155724;
        }
        
        .priority-normale {
          background: #d1ecf1;
          color: #0c5460;
        }
        
        .priority-alta {
          background: #fff3cd;
          color: #856404;
        }
        
        .priority-critica {
          background: #f8d7da;
          color: #721c24;
        }
        
        .conversation-subject {
          font-weight: 500;
          color: #495057;
          margin-bottom: 5px;
        }
        
        .conversation-preview {
          color: #6c757d;
          font-size: 14px;
          margin-bottom: 10px;
          line-height: 1.4;
        }
        
        .conversation-meta {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          color: #6c757d;
        }
        
        .conversation-type {
          background: #e9ecef;
          padding: 2px 6px;
          border-radius: 4px;
          text-transform: capitalize;
        }
      `}</style>
    </div>
  );
};

export default InternalMessagingSystem;