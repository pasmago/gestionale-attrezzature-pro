import React, { useState } from 'react';

const MessageForm = ({ onSendMessage, users, currentUserId }) => {
  const [recipient, setRecipient] = useState('');
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!recipient || !content.trim()) {
      alert('Seleziona un destinatario e inserisci un messaggio');
      return;
    }

    setIsSubmitting(true);
    
    try {
      await onSendMessage({
        recipientId: recipient,
        content: content.trim()
      });
      
      // Reset form
      setRecipient('');
      setContent('');
      
    } catch (error) {
      console.error('Errore nell\'invio del messaggio:', error);
      alert('Errore nell\'invio del messaggio. Riprova.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const availableRecipients = users.filter(user => user.id !== currentUserId);

  return (
    <form onSubmit={handleSubmit} className="message-form">
      <div className="form-group">
        <label htmlFor="recipient">Destinatario:</label>
        <select
          id="recipient"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          disabled={isSubmitting}
          required
        >
          <option value="">Seleziona destinatario...</option>
          {availableRecipients.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name} ({user.role})
            </option>
          ))}
        </select>
      </div>
      
      <div className="form-group">
        <label htmlFor="content">Messaggio:</label>
        <textarea
          id="content"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Scrivi il tuo messaggio..."
          rows={4}
          disabled={isSubmitting}
          required
        />
      </div>
      
      <button 
        type="submit" 
        disabled={isSubmitting || !recipient || !content.trim()}
        className="send-button"
      >
        {isSubmitting ? 'Invio in corso...' : 'Invia Messaggio'}
      </button>
    </form>
  );
};

export default MessageForm;