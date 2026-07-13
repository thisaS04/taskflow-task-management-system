import { all, call, put, takeEvery, takeLatest } from "redux-saga/effects";
import {
  createTaskFailure,
  createTaskRequest,
  createTaskSuccess,
  deleteTaskFailure,
  deleteTaskRequest,
  deleteTaskSuccess,
  fetchTasksFailure,
  fetchTasksRequest,
  fetchTasksSuccess,
  updateTaskFailure,
  updateTaskRequest,
  updateTaskSuccess,
} from "./tasksSlice";

const parseApiError = async (response) => {
  try {
    const body = await response.json();
    return body.error ?? `Request failed with status ${response.status}`;
  } catch {
    return `Request failed with status ${response.status}`;
  }
};

const apiRequest = async (url, init) => {
  const response = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    throw new Error(await parseApiError(response));
  }

  return response.json();
};

function* fetchTasksSaga() {
  try {
    const taskList = yield call(apiRequest, "/api/tasks");
    yield put(fetchTasksSuccess(taskList));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to load tasks.";
    yield put(fetchTasksFailure({ error: message }));
  }
}

function* createTaskSaga(action) {
  try {
    const task = yield call(apiRequest, "/api/tasks", {
      method: "POST",
      body: JSON.stringify(action.payload),
    });
    yield put(createTaskSuccess(task));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to create task.";
    yield put(createTaskFailure({ error: message }));
  }
}

function* updateTaskSaga(action) {
  try {
    const task = yield call(apiRequest, `/api/tasks/${action.payload.id}`, {
      method: "PATCH",
      body: JSON.stringify(action.payload.changes),
    });
    yield put(updateTaskSuccess(task));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to update task.";
    yield put(updateTaskFailure({ error: message }));
  }
}

function* deleteTaskSaga(action) {
  try {
    yield call(apiRequest, `/api/tasks/${action.payload}`, {
      method: "DELETE",
    });
    yield put(deleteTaskSuccess(action.payload));
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to delete task.";
    yield put(deleteTaskFailure({ id: action.payload, error: message }));
  }
}

export function* rootSaga() {
  yield all([
    takeLatest(fetchTasksRequest.type, fetchTasksSaga),
    takeEvery(createTaskRequest.type, createTaskSaga),
    takeEvery(updateTaskRequest.type, updateTaskSaga),
    takeEvery(deleteTaskRequest.type, deleteTaskSaga),
  ]);
}
