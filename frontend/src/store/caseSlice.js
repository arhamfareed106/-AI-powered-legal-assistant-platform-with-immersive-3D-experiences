import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { caseService } from '../services/caseService';

const initialState = {
  cases: [],
  currentCase: null,
  timeline: [],
  evidence: [],
  loading: false,
  error: null,
  predictions: null,
  statistics: {
    totalCases: 0,
    activeCases: 0,
    closedCases: 0,
    winRate: 0,
  },
};

// Async thunks
export const createCase = createAsyncThunk(
  'cases/create',
  async (caseData, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.create(token, caseData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to create case');
    }
  }
);

export const getCases = createAsyncThunk(
  'cases/getAll',
  async ({ status, page = 1, limit = 20 }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.getAll(token, { status, page, limit });
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get cases');
    }
  }
);

export const getCase = createAsyncThunk(
  'cases/get',
  async (caseId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.get(token, caseId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get case');
    }
  }
);

export const updateCase = createAsyncThunk(
  'cases/update',
  async ({ caseId, data }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.update(token, caseId, data);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to update case');
    }
  }
);

export const deleteCase = createAsyncThunk(
  'cases/delete',
  async (caseId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      await caseService.delete(token, caseId);
      return caseId;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to delete case');
    }
  }
);

export const getCaseTimeline = createAsyncThunk(
  'cases/getTimeline',
  async (caseId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.getTimeline(token, caseId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get timeline');
    }
  }
);

export const addEvidence = createAsyncThunk(
  'cases/addEvidence',
  async ({ caseId, evidenceData }, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.addEvidence(token, caseId, evidenceData);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to add evidence');
    }
  }
);

export const getPrediction = createAsyncThunk(
  'cases/getPrediction',
  async (caseId, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.getPrediction(token, caseId);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get prediction');
    }
  }
);

export const getCaseStatistics = createAsyncThunk(
  'cases/getStatistics',
  async (_, { getState, rejectWithValue }) => {
    try {
      const { token } = getState().auth;
      const response = await caseService.getStatistics(token);
      return response;
    } catch (error) {
      return rejectWithValue(error.response?.data?.detail || 'Failed to get statistics');
    }
  }
);

const caseSlice = createSlice({
  name: 'cases',
  initialState,
  reducers: {
    setCurrentCase: (state, action) => {
      state.currentCase = action.payload;
    },
    clearCurrentCase: (state) => {
      state.currentCase = null;
      state.timeline = [];
      state.evidence = [];
    },
    setTimeline: (state, action) => {
      state.timeline = action.payload;
    },
    setEvidence: (state, action) => {
      state.evidence = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
    searchCases: (state, action) => {
      state.cases = state.cases.filter((c) =>
        c.title.toLowerCase().includes(action.payload.toLowerCase())
      );
    },
  },
  extraReducers: (builder) => {
    builder
      // Create Case
      .addCase(createCase.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createCase.fulfilled, (state, action) => {
        state.loading = false;
        state.cases.unshift(action.payload);
        state.statistics.totalCases += 1;
      })
      .addCase(createCase.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Cases
      .addCase(getCases.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getCases.fulfilled, (state, action) => {
        state.loading = false;
        state.cases = action.payload.cases;
        state.statistics = action.payload.statistics || state.statistics;
      })
      .addCase(getCases.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Case
      .addCase(getCase.fulfilled, (state, action) => {
        state.currentCase = action.payload;
      })
      // Update Case
      .addCase(updateCase.fulfilled, (state, action) => {
        const index = state.cases.findIndex((c) => c.id === action.payload.id);
        if (index !== -1) {
          state.cases[index] = action.payload;
        }
        if (state.currentCase?.id === action.payload.id) {
          state.currentCase = action.payload;
        }
      })
      // Delete Case
      .addCase(deleteCase.fulfilled, (state, action) => {
        state.cases = state.cases.filter((c) => c.id !== action.payload);
        state.statistics.totalCases -= 1;
        if (state.currentCase?.id === action.payload) {
          state.currentCase = null;
        }
      })
      // Get Timeline
      .addCase(getCaseTimeline.fulfilled, (state, action) => {
        state.timeline = action.payload;
      })
      // Add Evidence
      .addCase(addEvidence.fulfilled, (state, action) => {
        state.evidence.push(action.payload);
      })
      // Get Prediction
      .addCase(getPrediction.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPrediction.fulfilled, (state, action) => {
        state.loading = false;
        state.predictions = action.payload;
      })
      .addCase(getPrediction.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get Statistics
      .addCase(getCaseStatistics.fulfilled, (state, action) => {
        state.statistics = action.payload;
      });
  },
});

export const {
  setCurrentCase,
  clearCurrentCase,
  setTimeline,
  setEvidence,
  clearError,
  searchCases,
} = caseSlice.actions;

export default caseSlice.reducer;
