import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  items: [],
  loading: false,
  saving: false,
  deletingIds: [],
  error: null,
  statusFilter: "all",
  searchTerm: "",
  lastUpdated: null,
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    fetchTasksRequest(state) {
      state.loading = true;
      state.error = null;
    },
    fetchTasksSuccess(state, action) {
      state.loading = false;
      state.items = action.payload;
      state.lastUpdated = new Date().toISOString();
    },
    fetchTasksFailure(state, action) {
      state.loading = false;
      state.error = action.payload.error;
    },
    createTaskRequest(state, _action) {
      state.saving = true;
      state.error = null;
    },
    createTaskSuccess(state, action) {
      state.saving = false;
      state.items.unshift(action.payload);
      state.lastUpdated = new Date().toISOString();
    },
    createTaskFailure(state, action) {
      state.saving = false;
      state.error = action.payload.error;
    },
    updateTaskRequest(state, _action) {
      state.saving = true;
      state.error = null;
    },
    updateTaskSuccess(state, action) {
      state.saving = false;
      state.items = state.items.map((task) =>
        task.id === action.payload.id ? action.payload : task
      );
      state.lastUpdated = new Date().toISOString();
    },
    updateTaskFailure(state, action) {
      state.saving = false;
      state.error = action.payload.error;
    },
    deleteTaskRequest(state, action) {
      state.error = null;
      if (!state.deletingIds.includes(action.payload)) {
        state.deletingIds.push(action.payload);
      }
    },
    deleteTaskSuccess(state, action) {
      state.deletingIds = state.deletingIds.filter((id) => id !== action.payload);
      state.items = state.items.filter((task) => task.id !== action.payload);
      state.lastUpdated = new Date().toISOString();
    },
    deleteTaskFailure(state, action) {
      state.deletingIds = state.deletingIds.filter((id) => id !== action.payload.id);
      state.error = action.payload.error;
    },
    setStatusFilter(state, action) {
      state.statusFilter = action.payload;
    },
    setSearchTerm(state, action) {
      state.searchTerm = action.payload;
    },
    clearTaskError(state) {
      state.error = null;
    },
  },
});

export const {
  fetchTasksRequest,
  fetchTasksSuccess,
  fetchTasksFailure,
  createTaskRequest,
  createTaskSuccess,
  createTaskFailure,
  updateTaskRequest,
  updateTaskSuccess,
  updateTaskFailure,
  deleteTaskRequest,
  deleteTaskSuccess,
  deleteTaskFailure,
  setStatusFilter,
  setSearchTerm,
  clearTaskError,
} = tasksSlice.actions;

export const tasksReducer = tasksSlice.reducer;
