import { apiClient } from '@/lib/apiClient'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const fetchRatings = createAsyncThunk("rating/fetchRating" , async ({getToken} , thunkAPI) => {
    try {
        const token = await getToken()
        const {data} = await apiClient.get("/api/rating" , {headers:{Authorization:`Bearer ${token}`}})
        return data ? data.ratings : []
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data)
    }    
})
const ratingSlice = createSlice({
    name: 'rating',
    initialState: {
        ratings: [],
    },
    reducers: {
        addRating: (state, action) => {
            state.ratings.push(action.payload)
        },
    },
    extraReducers:(builder)=>{
        builder.addCase(fetchRatings.fulfilled , (state , action)=>{
            state.ratings = action.payload
        })
    }
})

export const { addRating } = ratingSlice.actions

export default ratingSlice.reducer