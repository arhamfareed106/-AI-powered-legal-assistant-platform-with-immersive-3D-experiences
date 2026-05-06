import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import chatReducer from './chatSlice';
import documentReducer from './documentSlice';
import uiReducer from './uiSlice';
import caseReducer from './caseSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    chat: chatReducer,
    documents: documentReducer,
    ui: uiReducer,
    cases: caseReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types for WebSocket and File objects
        ignoredActions: ['chat/setWebSocket', 'documents/uploadFile'],
        // Ignore these field paths in state
        ignoredPaths: ['chat.webSocket', 'documents.uploadingFiles'],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export const RootState = store.getState;
export const AppDispatch = store.dispatch;
