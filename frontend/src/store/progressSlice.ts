import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import { analyticsApi, lessonsApi } from "@/lib/api";
import { CourseProgressSummary, StudentActivityData } from "@/types";

interface ProgressState {
  courseProgress: CourseProgressSummary[];
  activityData: StudentActivityData[];
  isLoading: boolean;
}

const initialState: ProgressState = {
  courseProgress: [],
  activityData: [],
  isLoading: false,
};

export const fetchMyCourseProgress = createAsyncThunk("progress/fetchCourses", async () => {
  const { data } = await analyticsApi.myCourseProgress();
  return data as CourseProgressSummary[];
});

export const fetchMyActivity = createAsyncThunk("progress/fetchActivity", async (days: number = 30) => {
  const { data } = await analyticsApi.myActivity(days);
  return data as StudentActivityData[];
});

export const updateVideoProgress = createAsyncThunk(
  "progress/updateVideo",
  async (payload: { lessonId: string; watch_percentage: number; last_position_seconds: number }) => {
    await lessonsApi.updateProgress(payload.lessonId, {
      watch_percentage: payload.watch_percentage,
      last_position_seconds: payload.last_position_seconds,
    });
    return payload;
  }
);

const progressSlice = createSlice({
  name: "progress",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyCourseProgress.pending, (state) => { state.isLoading = true; })
      .addCase(fetchMyCourseProgress.fulfilled, (state, action: PayloadAction<CourseProgressSummary[]>) => {
        state.isLoading = false;
        state.courseProgress = action.payload;
      })
      .addCase(fetchMyActivity.fulfilled, (state, action: PayloadAction<StudentActivityData[]>) => {
        state.activityData = action.payload;
      });
  },
});

export default progressSlice.reducer;
