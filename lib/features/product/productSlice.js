import { apiClient } from '@/lib/apiClient'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'


export const fetchProducts= createAsyncThunk("products/fetchProducts" , async ({storeId }, thunkAPI)=>{
    try {
        const {data} = await apiClient.get("/api/products" + (storeId ? `?storeId=${storeId}`:""))
        return data.products
    } catch (error) {
        return thunkAPI.rejectWithValue(error.response.data)
    }
})

const productSlice = createSlice({
    name: 'product',
    initialState: {
        list: [],
    },
    reducers: {
        setProduct: (state, action) => {
            state.list = action.payload
        },
        clearProduct: (state) => {
            state.list = []
        }
    },
    extraReducers:(builder)=>{
        builder.addCase(fetchProducts.fulfilled, (state , action)=>{
            state.list= action.payload
        })
    }
})

export const { setProduct, clearProduct } = productSlice.actions

export default productSlice.reducer