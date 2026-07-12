import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const baseQuery = fetchBaseQuery({ baseUrl: API_URL });

const cleanParams = (params = {}) =>
  Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  );

const normalizeList = (response) =>
  Array.isArray(response)
    ? { items: response, pagination: null, trend: null }
    : {
        items: response?.data || [],
        pagination: response?.pagination || null,
        trend: response?.trend || null,
      };

export const api = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Expense', 'Income', 'Category', 'SubCategory'],
  endpoints: (builder) => ({
    getCategories: builder.query({
      query: () => '/api/categories',
      providesTags: ['Category'],
    }),
    getSubCategories: builder.query({
      query: () => '/api/subcategories',
      providesTags: ['SubCategory'],
    }),
    getExpenses: builder.query({
      query: (params = {}) => ({ url: '/api/expenses', params: cleanParams(params) }),
      transformResponse: normalizeList,
      providesTags: ['Expense'],
    }),
    getIncomes: builder.query({
      query: (params = {}) => ({ url: '/api/incomes', params: cleanParams(params) }),
      transformResponse: normalizeList,
      providesTags: ['Income'],
    }),
    addExpense: builder.mutation({
      query: (body) => ({ url: '/api/expenses', method: 'POST', body }),
      invalidatesTags: ['Expense'],
    }),
    updateExpense: builder.mutation({
      query: ({ id, body }) => ({ url: `/api/expenses/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Expense'],
    }),
    deleteExpense: builder.mutation({
      query: (id) => ({ url: `/api/expenses/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Expense'],
    }),
    addIncome: builder.mutation({
      query: (body) => ({ url: '/api/incomes', method: 'POST', body }),
      invalidatesTags: ['Income'],
    }),
    updateIncome: builder.mutation({
      query: ({ id, body }) => ({ url: `/api/incomes/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Income'],
    }),
    deleteIncome: builder.mutation({
      query: (id) => ({ url: `/api/incomes/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Income'],
    }),
    addCategory: builder.mutation({
      query: (body) => ({ url: '/api/categories', method: 'POST', body }),
      invalidatesTags: ['Category'],
    }),
    updateCategory: builder.mutation({
      query: ({ id, body }) => ({ url: `/api/categories/${id}`, method: 'PUT', body }),
      invalidatesTags: ['Category'],
    }),
    deleteCategory: builder.mutation({
      query: (id) => ({ url: `/api/categories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Category'],
    }),
    addSubCategory: builder.mutation({
      query: (body) => ({ url: '/api/subcategories', method: 'POST', body }),
      invalidatesTags: ['SubCategory'],
    }),
    updateSubCategory: builder.mutation({
      query: ({ id, body }) => ({ url: `/api/subcategories/${id}`, method: 'PUT', body }),
      invalidatesTags: ['SubCategory'],
    }),
    deleteSubCategory: builder.mutation({
      query: (id) => ({ url: `/api/subcategories/${id}`, method: 'DELETE' }),
      invalidatesTags: ['SubCategory'],
    }),
  }),
});

export const {
  useGetCategoriesQuery,
  useGetSubCategoriesQuery,
  useGetExpensesQuery,
  useGetIncomesQuery,
  useAddExpenseMutation,
  useUpdateExpenseMutation,
  useDeleteExpenseMutation,
  useAddIncomeMutation,
  useUpdateIncomeMutation,
  useDeleteIncomeMutation,
  useAddCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
  useAddSubCategoryMutation,
  useUpdateSubCategoryMutation,
  useDeleteSubCategoryMutation,
} = api;
