import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const apiBaseUrl = import.meta.env.VITE_API_URL ?? "http://localhost:3000";

export interface Txn {
  id: number;
  source: "bank" | "ledger";
  reference: string;
  amount: number;
  date: string;
  description: string;
  status: "matched" | "unmatched";
  matchedWith: number | null;
}

export type NewTxn = Omit<Txn, "id" | "status" | "matchedWith">;

export interface ReconcileResult {
  newlyMatched: number;
  unmatchedBank: number;
  unmatchedLedger: number;
}

export const api = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: apiBaseUrl,
  }),
  tagTypes: ["Txn"],
  endpoints: (build) => ({
    getTransactions: build.query<Txn[], void>({
      query: () => "/transactions",
      providesTags: ["Txn"],
    }),
    addTransactions: build.mutation<{ inserted: number }, NewTxn[]>({
      query: (transactions) => ({ url: "/transactions", method: "POST", body: { transactions } }),
      invalidatesTags: ["Txn"],
    }),
    reconcile: build.mutation<ReconcileResult, void>({
      query: () => ({ url: "/reconcile", method: "POST" }),
      invalidatesTags: ["Txn"],
    }),
    reset: build.mutation<void, void>({
      query: () => ({ url: "/transactions", method: "DELETE" }),
      invalidatesTags: ["Txn"],
    }),
  }),
});

export const {
  useGetTransactionsQuery,
  useAddTransactionsMutation,
  useReconcileMutation,
  useResetMutation,
} = api;
