// frontend/src/features/sessions/sessionSlice.js
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const API_URL = `${API_BASE}/sessions/`;

// ✅ AXIOS INSTANCE
const api = axios.create({ baseURL: API_URL });

// ✅ ATTACH TOKEN
api.interceptors.request.use((request) => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user?.token) {
    request.headers.Authorization = `Bearer ${user.token}`;
  }
  return request;
});

// ✅ HANDLE 401
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  },
);

// ✅ INITIAL STATE
const initialState = {
  sessions: [],
  activeSession: null,
  isGenerating: false,
  isError: false,
  isLoading: false,
  message: "",
};

// ✅ CREATE SESSION
export const createSession = createAsyncThunk(
  "sessions/create",
  async (sessionData, thunkAPI) => {
    try {
      const res = await api.post("/", sessionData);
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || err.message,
      );
    }
  },
);

// ✅ GET ALL
export const getSessions = createAsyncThunk(
  "sessions/getAll",
  async (_, thunkAPI) => {
    try {
      const res = await api.get("/");
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || err.message,
      );
    }
  },
);

// ✅ GET ONE
export const getSessionById = createAsyncThunk(
  "sessions/getOne",
  async (id, thunkAPI) => {
    try {
      const res = await api.get(`/${id}`);
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || err.message,
      );
    }
  },
);

// ✅ DELETE
export const deleteSession = createAsyncThunk(
  "sessions/delete",
  async (id, thunkAPI) => {
    try {
      await api.delete(`/${id}`);
      return id;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || err.message,
      );
    }
  },
);

// ✅ FIXED SUBMIT (IMPORTANT)
export const submitAnswer = createAsyncThunk(
  "sessions/submitAnswer",
  async ({ sessionId, formData }, thunkAPI) => {
    try {
      const hasAudio =
        formData.audioBlob instanceof Blob && formData.audioBlob.size > 0;

      if (hasAudio) {
        const fd = new FormData();
        fd.append("questionIndex", String(formData.questionIndex));
        fd.append("userAnswerText", formData.userAnswerText ?? "");
        fd.append("userSubmittedCode", formData.userSubmittedCode ?? "");
        const mime = formData.audioBlob.type || "";
        const ext =
          mime.includes("mp4") || mime.includes("aac") || mime.includes("mpeg")
            ? "m4a"
            : mime.includes("ogg")
              ? "ogg"
              : "webm";
        fd.append("audioFile", formData.audioBlob, `answer.${ext}`);
        const res = await api.post(`/${sessionId}/submit`, fd);
        return res.data;
      }

      const { questionIndex, userAnswerText, userSubmittedCode } = formData;
      const res = await api.post(`/${sessionId}/submit`, {
        questionIndex,
        userAnswerText,
        userSubmittedCode,
      });
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || err.message,
      );
    }
  },
);

// ✅ END SESSION
export const endSession = createAsyncThunk(
  "sessions/end",
  async (id, thunkAPI) => {
    try {
      const res = await api.post(`/${id}/end`);
      return res.data;
    } catch (err) {
      return thunkAPI.rejectWithValue(
        err.response?.data?.message || err.message,
      );
    }
  },
);

// ✅ SLICE
export const sessionSlice = createSlice({
  name: "sessions",
  initialState,

  reducers: {
    socketUpdateSession: (state, action) => {
      const { sessionId, status, message, session } = action.payload;

      state.message = message;

      if (status === "QUESTIONS_READY" || status === "GENERATION_FAILED") {
        state.isGenerating = false;
      }

      if (session) {
        const idx = state.sessions.findIndex((s) => s._id === session._id);
        if (idx >= 0) state.sessions[idx] = session;
        else state.sessions.unshift(session);
      }

      if (session && state.activeSession && state.activeSession._id === sessionId) {
        state.activeSession = session;
      }
    },

    reset: (state) => {
      state.isError = false;
      state.isLoading = false;
      state.isGenerating = false;
      state.message = "";
    },
  },

  extraReducers: (builder) => {
    builder
      // CREATE
      .addCase(createSession.pending, (state) => {
        state.isGenerating = true;
        state.isError = false;
        state.message = "";
      })
      .addCase(createSession.fulfilled, (state, action) => {
        state.isGenerating = false;
        state.activeSession = action.payload;
        state.sessions.unshift(action.payload);
        state.message = "Interview ready";
      })
      .addCase(createSession.rejected, (state, action) => {
        state.isGenerating = false;
        state.isError = true;
        state.message = action.payload;
      })

      // GET ALL
      .addCase(getSessions.pending, (state) => {
        state.isLoading = true;
        state.isError = false;
      })
      .addCase(getSessions.fulfilled, (state, action) => {
        state.isLoading = false;
        state.sessions = action.payload;
      })
      .addCase(getSessions.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // GET ONE
      .addCase(getSessionById.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(getSessionById.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activeSession = action.payload;
      })
      .addCase(getSessionById.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // DELETE
      .addCase(deleteSession.fulfilled, (state, action) => {
        state.sessions = state.sessions.filter((s) => s._id !== action.payload);
      })

      // SUBMIT
      .addCase(submitAnswer.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(submitAnswer.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activeSession = action.payload;
        state.sessions = state.sessions.map((s) =>
          s._id === action.payload._id ? action.payload : s,
        );
        state.message = "Answer evaluated";
      })
      .addCase(submitAnswer.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      })

      // END
      .addCase(endSession.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(endSession.fulfilled, (state, action) => {
        state.isLoading = false;
        state.activeSession = action.payload;
        state.sessions = state.sessions.map((s) =>
          s._id === action.payload._id ? action.payload : s,
        );
        state.message = "Interview completed";
      })
      .addCase(endSession.rejected, (state, action) => {
        state.isLoading = false;
        state.isError = true;
        state.message = action.payload;
      });
  },
});

// ✅ EXPORTS
export const { socketUpdateSession, reset } = sessionSlice.actions;
export default sessionSlice.reducer;
