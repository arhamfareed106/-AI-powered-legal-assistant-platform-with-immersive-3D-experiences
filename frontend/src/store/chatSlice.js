import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { chatService } from '../services/chatService';

const initialState = {
  conversations: [],
  currentConversation: null,
  messages: [],
  loading: false,
  error: null,
  webSocket: null,
  isConnected: false,
  typingUsers: new Set(),
  suggestions: [],
};

// Async thunks
export const createConversation = createAsyncThunk(
  'chat/createConversation',
  async (title, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.createConversation(token, title);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create conversation');
    }
  }
);

export const getConversations = createAsyncThunk(
  'chat/getConversations',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.getConversations(token);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get conversations');
    }
  }
);

export const getConversationMessages = createAsyncThunk(
  'chat/getConversationMessages',
  async (conversationId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.getMessages(token, conversationId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get messages');
    }
  }
);

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async ({ conversationId, content, attachments }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.sendMessage(token, conversationId, content, attachments);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to send message');
    }
  }
);

export const analyzeLegalText = createAsyncThunk(
  'chat/analyzeLegalText',
  async ({ text, type }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.analyzeLegalText(token, text, type);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to analyze text');
    }
  }
);

export const generateDocument = createAsyncThunk(
  'chat/generateDocument',
  async ({ prompt, template, metadata }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.generateDocument(token, prompt, template, metadata);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to generate document');
    }
  }
);

export const deleteConversation = createAsyncThunk(
  'chat/deleteConversation',
  async (conversationId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.deleteConversation(token, conversationId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete conversation');
    }
  }
);

export const archiveConversation = createAsyncThunk(
  'chat/archiveConversation',
  async (conversationId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await chatService.archiveConversation(token, conversationId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to archive conversation');
    }
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    setWebSocket: (state, action) => {
      state.webSocket = action.payload;
    },
    setConnected: (state, action) => {
      state.isConnected = action.payload;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    updateMessage: (state, action) => {
      const index = state.messages.findIndex((m) => m.id === action.payload.id);
      if (index !== -1) {
        state.messages[index] = action.payload;
      }
    },
    setTypingUsers: (state, action) => {
      state.typingUsers = new Set(action.payload);
    },
    addTypingUser: (state, action) => {
      state.typingUsers.add(action.payload);
    },
    removeTypingUser: (state, action) => {
      state.typingUsers.delete(action.payload);
    },
    clearMessages: (state) => {
      state.messages = [];
    },
    setCurrentConversation: (state, action) => {
      state.currentConversation = action.payload;
    },
    setSuggestions: (state, action) => {
      state.suggestions = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    archiveConversation: (state, action) => {
      const index = state.conversations.findIndex((c) => c.id === action.payload);
      if (index !== -1) {
        state.conversations[index].status = 'archived';
      }
    },
    deleteConversation: (state, action) => {
      state.conversations = state.conversations.filter((c) => c.id !== action.payload);
      if (state.currentConversation?.id === action.payload) {
        state.currentConversation = null;
        state.messages = [];
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Conversation
      .addCase(createConversation.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createConversation.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations.unshift(action.payload);
        state.currentConversation = action.payload;
      })
      .addCase(createConversation.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Conversations
      .addCase(getConversations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload;
      })
      .addCase(getConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Messages
      .addCase(getConversationMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getConversationMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })
      .addCase(getConversationMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Send Message
      .addCase(sendMessage.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push(action.payload);
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Analyze Legal Text
      .addCase(analyzeLegalText.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(analyzeLegalText.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push(action.payload);
      })
      .addCase(analyzeLegalText.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Generate Document
      .addCase(generateDocument.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(generateDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.messages.push(action.payload);
      })
      .addCase(generateDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setWebSocket,
  setConnected,
  addMessage,
  updateMessage,
  setTypingUsers,
  addTypingUser,
  removeTypingUser,
  clearMessages,
  setCurrentConversation,
  setSuggestions,
  clearError,
  archiveConversation,
  deleteConversation,
} = chatSlice.actions;

export default chatSlice.reducer;
