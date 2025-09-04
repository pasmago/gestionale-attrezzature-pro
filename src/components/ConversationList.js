import React from 'react';

const ConversationList = ({ conversations, onSelectConversation, selectedConversationId, users, currentUserId }) => {
  const getUserName = (userId) => {
    const user = users.find(u => u.id === userId);
    return user ? user.name : 'Utente Sconosciuto';
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('it-IT', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getOtherParticipant = (conversation) => {
    return conversation.participants.find(p => p !== currentUserId);
  };

  const getUnreadCount = (conversation) => {
    return conversation.messages.filter(msg => 
      !msg.read && msg.senderId !== currentUserId
    ).length;
  };

  if (!conversations || conversations.length === 0) {
    return (
      <div className="no-conversations">
        <p>Nessuna conversazione trovata</p>
        <p>Invia un messaggio per iniziare una nuova conversazione</p>
      </div>
    );
  }

  return (
    <div className="conversations-list">
      {conversations.map((conversation) => {
        const otherParticipant = getOtherParticipant(conversation);
        const lastMessage = conversation.messages[conversation.messages.length - 1];
        const unreadCount = getUnreadCount(conversation);
        const isSelected = conversation.id === selectedConversationId;

        return (
          <div
            key={conversation.id}
            className={`conversation-item ${
              isSelected ? 'selected' : ''
            } ${unreadCount > 0 ? 'has-unread' : ''}`}
            onClick={() => onSelectConversation(conversation.id)}
          >
            <div className="conversation-header">
              <h4 className="participant-name">
                {getUserName(otherParticipant)}
              </h4>
              {unreadCount > 0 && (
                <span className="unread-badge">{unreadCount}</span>
              )}
            </div>
            
            {lastMessage && (
              <div className="last-message">
                <p className="message-preview">
                  {lastMessage.content.length > 50
                    ? `${lastMessage.content.substring(0, 50)}...`
                    : lastMessage.content}
                </p>
                <span className="message-time">
                  {formatTime(lastMessage.timestamp)}
                </span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ConversationList;