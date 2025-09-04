import React from 'react';

const MessageList = ({ messages, currentUserId, users }) => {
  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Utente Sconosciuto';
  };

  if (!messages || messages.length === 0) {
    return (
      <div className="no-messages">
        <p>Nessun messaggio nella conversazione</p>
      </div>
    );
  }

  return (
    <div className="messages-list">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`message ${
            message.senderId === currentUserId ? 'sent' : 'received'
          }`}
        >
          <div className="message-header">
            <span className="sender-name">
              {getUserName(message.senderId)}
            </span>
            <span className="message-time">
              {formatTime(message.timestamp)}
            </span>
          </div>
          <div className="message-content">
            {message.content}
          </div>
          {!message.read && message.senderId !== currentUserId && (
            <div className="unread-indicator">Non letto</div>
          )}
        </div>
      ))}
    </div>
  );
};

export default MessageList;