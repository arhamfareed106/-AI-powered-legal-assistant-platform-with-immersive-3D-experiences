import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { documentService } from '../services/documentService';

const initialState = {
  documents: [],
  currentDocument: null,
  folders: [],
  loading: false,
  error: null,
  uploadingFiles: [],
  downloadUrl: null,
  sharedDocuments: [],
};

// Async thunks
export const uploadDocument = createAsyncThunk(
  'documents/upload',
  async ({ file, title, type, folderId }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await documentService.upload(token, file, title, type, folderId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to upload document');
    }
  }
);

export const getDocuments = createAsyncThunk(
  'documents/getAll',
  async ({ folderId, type, page = 1, limit = 20 }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await documentService.getAll(token, { folderId, type, page, limit });
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get documents');
    }
  }
);

export const getDocument = createAsyncThunk(
  'documents/get',
  async (documentId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await documentService.get(token, documentId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get document');
    }
  }
);

export const updateDocument = createAsyncThunk(
  'documents/update',
  async ({ documentId, data }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await documentService.update(token, documentId, data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update document');
    }
  }
);

export const deleteDocument = createAsyncThunk(
  'documents/delete',
  async (documentId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      await documentService.delete(token, documentId);
      return documentId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete document');
    }
  }
);

export const analyzeDocument = createAsyncThunk(
  'documents/analyze',
  async (documentId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await documentService.analyze(token, documentId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to analyze document');
    }
  }
);

export const signDocument = createAsyncThunk(
  'documents/sign',
  async ({ documentId, signatureData }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await documentService.sign(token, documentId, signatureData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to sign document');
    }
  }
);

export const shareDocument = createAsyncThunk(
  'documents/share',
  async ({ documentId, email, permissions }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await documentService.share(token, documentId, email, permissions);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to share document');
    }
  }
);

export const downloadDocument = createAsyncThunk(
  'documents/download',
  async (documentId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const blob = await documentService.download(token, documentId);
      const url = URL.createObjectURL(blob);
      return { documentId, url };
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to download document');
    }
  }
);

const documentSlice = createSlice({
  name: 'documents',
  initialState,
  reducers: {
    setCurrentDocument: (state, action) => {
      state.currentDocument = action.payload;
    },
    clearCurrentDocument: (state) => {
      state.currentDocument = null;
    },
    addUploadingFile: (state, action) => {
      state.uploadingFiles.push(action.payload);
    },
    removeUploadingFile: (state, action) => {
      state.uploadingFiles = state.uploadingFiles.filter((f) => f.id !== action.payload.id);
    },
    updateUploadingFile: (state, action) => {
      const index = state.uploadingFiles.findIndex((f) => f.id === action.payload.id);
      if (index !== -1) {
        state.uploadingFiles[index] = { ...state.uploadingFiles[index], ...action.payload };
      }
    },
    clearUploadQueue: (state) => {
      state.uploadingFiles = [];
    },
    setDownloadUrl: (state, action) => {
      state.downloadUrl = action.payload;
    },
    clearDownloadUrl: (state) => {
      state.downloadUrl = null;
    },
    clearError: (state) => {
      state.error = null;
    },
    searchDocuments: (state, action) => {
      state.documents = state.documents.filter((doc) =>
        doc.title.toLowerCase().includes(action.payload.toLowerCase())
      );
    },
  },
  extraReducers: (builder) => {
    builder
      // Upload Document
      .addCase(uploadDocument.pending, (state, action) => {
        state.loading = true;
        state.error = null;
        state.uploadingFiles.push({
          id: action.meta.arg.file.name,
          name: action.meta.arg.file.name,
          progress: 0,
          status: 'uploading',
        });
      })
      .addCase(uploadDocument.fulfilled, (state, action) => {
        state.loading = false;
        state.documents.unshift(action.payload);
        const index = state.uploadingFiles.findIndex(
          (f) => f.id === action.meta.arg.file.name
        );
        if (index !== -1) {
          state.uploadingFiles.splice(index, 1);
        }
      })
      .addCase(uploadDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        const index = state.uploadingFiles.findIndex(
          (f) => f.id === action.meta.arg.file.name
        );
        if (index !== -1) {
          state.uploadingFiles[index].status = 'error';
        }
      })
      // Get Documents
      .addCase(getDocuments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getDocuments.fulfilled, (state, action) => {
        state.loading = false;
        state.documents = action.payload.documents;
        state.folders = action.payload.folders || [];
      })
      .addCase(getDocuments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Document
      .addCase(getDocument.fulfilled, (state, action) => {
        state.currentDocument = action.payload;
      })
      // Update Document
      .addCase(updateDocument.fulfilled, (state, action) => {
        const index = state.documents.findIndex((d) => d.id === action.payload.id);
        if (index !== -1) {
          state.documents[index] = action.payload;
        }
        if (state.currentDocument?.id === action.payload.id) {
          state.currentDocument = action.payload;
        }
      })
      // Delete Document
      .addCase(deleteDocument.fulfilled, (state, action) => {
        state.documents = state.documents.filter((d) => d.id !== action.payload);
        if (state.currentDocument?.id === action.payload) {
          state.currentDocument = null;
        }
      })
      // Analyze Document
      .addCase(analyzeDocument.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(analyzeDocument.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.documents.findIndex((d) => d.id === action.payload.id);
        if (index !== -1) {
          state.documents[index] = { ...state.documents[index], ...action.payload };
        }
      })
      .addCase(analyzeDocument.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Sign Document
      .addCase(signDocument.fulfilled, (state, action) => {
        const index = state.documents.findIndex((d) => d.id === action.payload.id);
        if (index !== -1) {
          state.documents[index] = action.payload;
        }
      })
      // Share Document
      .addCase(shareDocument.fulfilled, (state, action) => {
        state.sharedDocuments.push(action.payload);
      })
      // Download Document
      .addCase(downloadDocument.fulfilled, (state, action) => {
        state.downloadUrl = action.payload.url;
      });
  },
});

export const {
  setCurrentDocument,
  clearCurrentDocument,
  addUploadingFile,
  removeUploadingFile,
  updateUploadingFile,
  clearUploadQueue,
  setDownloadUrl,
  clearDownloadUrl,
  clearError,
  searchDocuments,
} = documentSlice.actions;

export default documentSlice.reducer;
