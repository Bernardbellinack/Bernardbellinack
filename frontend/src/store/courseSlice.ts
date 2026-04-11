import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { coursesApi } from "@/lib/api";
import { Course, CourseDetail } from "@/types";

interface CourseState {
  courses: Course[];
  currentCourse: CourseDetail | null;
  myCourses: Course[];
  total: number;
  page: number;
  isLoading: boolean;
  error: string | null;
}

const initialState: CourseState = {
  courses: [],
  currentCourse: null,
  myCourses: [],
  total: 0,
  page: 1,
  isLoading: false,
  error: null,
};

export const fetchCourses = createAsyncThunk(
  "courses/fetchAll",
  async (params: { page?: number; category?: string; level?: string; search?: string } = {}, { rejectWithValue }) => {
    try {
      const { data } = await coursesApi.list(params);
      return data;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      return rejectWithValue(error.response?.data?.detail || "Failed to load courses");
    }
  }
);

export const fetchCourseById = createAsyncThunk(
  "courses/fetchById",
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await coursesApi.getById(id);
      return data as CourseDetail;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      return rejectWithValue(error.response?.data?.detail || "Course not found");
    }
  }
);

export const fetchMyCourses = createAsyncThunk("courses/fetchMine", async (_, { rejectWithValue }) => {
  try {
    const { data } = await coursesApi.getMyCourses();
    return data.courses as Course[];
  } catch (err: unknown) {
    const error = err as { response?: { data?: { detail?: string } } };
    return rejectWithValue(error.response?.data?.detail || "Failed to load your courses");
  }
});

export const createCourse = createAsyncThunk(
  "courses/create",
  async (data: object, { rejectWithValue }) => {
    try {
      const { data: course } = await coursesApi.create(data);
      return course as Course;
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } } };
      return rejectWithValue(error.response?.data?.detail || "Failed to create course");
    }
  }
);

const courseSlice = createSlice({
  name: "courses",
  initialState,
  reducers: {
    clearCurrentCourse(state) { state.currentCourse = null; },
    clearError(state) { state.error = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCourses.pending, (state) => { state.isLoading = true; state.error = null; })
      .addCase(fetchCourses.fulfilled, (state, action) => {
        state.isLoading = false;
        state.courses = action.payload.courses;
        state.total = action.payload.total;
        state.page = action.payload.page;
      })
      .addCase(fetchCourses.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchCourseById.pending, (state) => { state.isLoading = true; })
      .addCase(fetchCourseById.fulfilled, (state, action: PayloadAction<CourseDetail>) => {
        state.isLoading = false;
        state.currentCourse = action.payload;
      })
      .addCase(fetchCourseById.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchMyCourses.fulfilled, (state, action) => {
        state.myCourses = action.payload;
      })
      .addCase(createCourse.fulfilled, (state, action: PayloadAction<Course>) => {
        state.myCourses.unshift(action.payload);
      });
  },
});

export const { clearCurrentCourse, clearError } = courseSlice.actions;
export default courseSlice.reducer;
