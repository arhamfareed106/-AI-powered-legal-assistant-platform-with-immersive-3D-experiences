import React, { useState, useEffect, useRef } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
// Temporarily disabled due to module resolution issues
// import {
//   sendMessage,
//   createConversation,
//   getConversationMessages,
//   setCurrentConversation,
//   addMessage,
//   setTypingUsers,
// } from '../../store/chatSlice';
// import { getDocuments } from '../../store/documentSlice';
// import webSocketService from '../../services/websocket';
// import LawyerAvatar from '../../components/3d/LawyerAvatar';
// import LegalVisualizer from '../../components/3d/LegalVisualizer';
// import LoadingSpinner from '../../components/common/LoadingSpinner';
// import { WS_EVENTS, MESSAGE_ROLES, SUGGESTIONS } from '../../utils/constants';

const ChatPage = () => {
  const dispatch = useDispatch();
  const { conversations, currentConversation, messages, loading } = useSelector((state) => state.chat);
  const { user } = useSelector((state) => state.auth);
  
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [avatarEmotion, setAvatarEmotion] = useState('neutral');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [showVisualizer, setShowVisualizer] = useState(false);
  const [visualizerData, setVisualizerData] = useState(null);
  
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Connect to WebSocket
  useEffect(() => {
    const connectWebSocket = async () => {
      const token = localStorage.getItem('auth_token');
      
      // Only connect if user is authenticated
      if (!token) {
        console.log('No auth token found. Skipping WebSocket connection.');
        return;
      }
      
      try {
        await webSocketService.connect(token);
        
        webSocketService.on(WS_EVENTS.MESSAGE, (data) => {
          if (data.conversation_id === currentConversation?.id) {
            dispatch(addMessage(data));
            setAvatarEmotion('thinking');
          }
        });
        
        webSocketService.on(WS_EVENTS.TYPING, (data) => {
          dispatch(setTypingUsers([data.user_id]));
        });
        
        webSocketService.on(WS_EVENTS.STOP_TYPING, (data) => {
          dispatch(setTypingUsers([]));
        });
      } catch (error) {
        console.error('WebSocket connection error:', error);
        // Don't show error toast for authentication errors
        if (error.message?.includes('403') || !webSocketService.isConnected()) {
          console.log('WebSocket authentication failed. Please login.');
          return;
        }
        toast.error('Connection lost. Reconnecting...');
      }
    };

    connectWebSocket();

    return () => {
      webSocketService.disconnect();
    };
  }, [dispatch, currentConversation]);

  // Create or load conversation
  useEffect(() => {
    if (!currentConversation) {
      dispatch(createConversation('New Conversation'));
    }
  }, [dispatch, currentConversation]);

  // Handle typing indicator
  const handleTyping = () => {
    if (currentConversation) {
      webSocketService.sendTyping(currentConversation.id, true);
      
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      
      typingTimeoutRef.current = setTimeout(() => {
        webSocketService.sendTyping(currentConversation.id, false);
      }, 2000);
    }
  };

  // Handle sending messages
  const handleSendMessage = async (content = inputValue) => {
    if (!content.trim() || !currentConversation) return;

    const messageContent = content.trim();
    setInputValue('');
    
    // Add user message to state immediately
    const userMessage = {
      id: Date.now().toString(),
      conversation_id: currentConversation.id,
      role: MESSAGE_ROLES.USER,
      content: messageContent,
      created_at: new Date().toISOString(),
    };

    try {
      // Send via WebSocket if connected
      if (webSocketService.isConnected()) {
        webSocketService.sendMessage(currentConversation.id, messageContent);
      } else {
        // Fallback to API
        await dispatch(sendMessage({
          conversationId: currentConversation.id,
          content: messageContent,
        })).unwrap();
      }

      // Update avatar emotion based on message content
      analyzeMessageSentiment(messageContent);
      
    } catch (error) {
      toast.error('Failed to send message');
      console.error('Send message error:', error);
    }
  };

  // Analyze message sentiment to update avatar
  const analyzeMessageSentiment = (content) => {
    const lowerContent = content.toLowerCase();
    
    if (lowerContent.includes('happy') || lowerContent.includes('great') || lowerContent.includes('thank')) {
      setAvatarEmotion('happy');
    } else if (lowerContent.includes('sad') || lowerContent.includes('unhappy') || lowerContent.includes('problem')) {
      setAvatarEmotion('sad');
    } else if (lowerContent.includes('surprised') || lowerContent.includes('wow') || lowerContent.includes('amazing')) {
      setAvatarEmotion('surprised');
    } else if (lowerContent.includes('think') || lowerContent.includes('wonder') || lowerContent.includes('question')) {
      setAvatarEmotion('thinking');
    } else {
      setAvatarEmotion('neutral');
    }

    // Reset emotion after response
    setTimeout(() => {
      setAvatarEmotion('neutral');
    }, 5000);
  };

  // Handle suggestion click
  const handleSuggestionClick = (suggestion) => {
    handleSendMessage(suggestion);
  };

  // Toggle visualizer
  const toggleVisualizer = (data) => {
    setVisualizerData(data);
    setShowVisualizer(!showVisualizer);
  };

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
    }
  }, [inputValue]);

  const suggestions = [
    "What are my legal rights?",
    "Help me draft a contract",
    "Explain the legal process",
    "What documents do I need?",
  ];

  return (
    <div className="h-[calc(100vh-64px)] flex bg-gray-50 dark:bg-gray-900">
      {/* Main chat area */}
      <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full">
        {/* Chat header */}
        <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gold-gradient flex items-center justify-center">
                <span className="text-xl">⚖️</span>
              </div>
              <div>
                <h2 className="font-semibold text-gray-900 dark:text-white">
                  AI Legal Assistant
                </h2>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                  <span className={`w-2 h-2 rounded-full ${
                    webSocketService.isConnected() ? 'bg-green-500' : 'bg-red-500'
                  }`}></span>
                  <span>{webSocketService.isConnected() ? 'Online' : 'Offline'}</span>
                </div>
              </div>
            </div>
            
            <button
              onClick={() => toggleVisualizer({ type: 'timeline', events: [] })}
              className="px-4 py-2 text-sm bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400 rounded-lg hover:bg-primary-200 dark:hover:bg-primary-900/50 transition-colors"
            >
              📊 Visualize
            </button>
          </div>
        </div>

        {/* Messages area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <div className="w-20 h-20 rounded-full bg-gold-gradient flex items-center justify-center mb-4">
                <span className="text-4xl">⚖️</span>
              </div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Welcome to AI Lawyer
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md">
                I'm your intelligent legal assistant. How can I help you today?
              </p>
              <div className="grid grid-cols-2 gap-3 max-w-lg">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="p-3 text-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-primary-500 dark:hover:border-primary-500 transition-colors text-left"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex gap-3 ${
                    message.role === MESSAGE_ROLES.USER ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {message.role === MESSAGE_ROLES.ASSISTANT && (
                    <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center flex-shrink-0">
                      <span className="text-sm">⚖️</span>
                    </div>
                  )}
                  
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl ${
                      message.role === MESSAGE_ROLES.USER
                        ? 'bg-primary-600 text-white'
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <p className="text-xs mt-2 opacity-70">
                      {new Date(message.created_at).toLocaleTimeString()}
                    </p>
                  </div>
                  
                  {message.role === MESSAGE_ROLES.USER && (
                    <div className="w-8 h-8 rounded-full bg-primary-600 flex items-center justify-center flex-shrink-0 text-white font-semibold text-sm">
                      {user?.fullName?.charAt(0) || 'U'}
                    </div>
                  )}
                </div>
              ))}
              
              {loading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-gold-gradient flex items-center justify-center">
                    <span className="text-sm">⚖️</span>
                  </div>
                  <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-4">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                    </div>
                  </div>
                </div>
              )}
              
              <div ref={messagesEndRef} />
            </>
          )}
        </div>

        {/* Input area */}
        <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={textareaRef}
                value={inputValue}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  handleTyping();
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Ask a legal question..."
                rows={1}
                className="w-full px-4 py-3 bg-gray-100 dark:bg-gray-700 border-0 rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                style={{ maxHeight: '150px' }}
              />
            </div>
            
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputValue.trim() || loading}
              className="px-6 py-3 bg-legal-gradient text-white rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Send
            </button>
          </div>
          
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
            AI Lawyer provides information, not legal advice. Consult an attorney for legal advice.
          </p>
        </div>
      </div>

      {/* Avatar panel (desktop only) */}
      <div className="hidden lg:block w-96 bg-white dark:bg-gray-800 border-l border-gray-200 dark:border-gray-700">
        <LawyerAvatar 
          emotion={avatarEmotion}
          isSpeaking={isSpeaking}
        />
      </div>

      {/* Visualizer modal */}
      {showVisualizer && visualizerData && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl h-[600px] overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold">Legal Visualization</h3>
              <button
                onClick={() => setShowVisualizer(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
              >
                ✕
              </button>
            </div>
            <LegalVisualizer 
              data={visualizerData}
              visualizationType={visualizerData.type}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
