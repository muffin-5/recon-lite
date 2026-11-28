const transaction = {
  type: "object",
  properties: {
    id: { type: "integer", example: 1 },
    source: { type: "string", enum: ["bank", "ledger"] },
    reference: { type: "string", example: "INV-1001" },
    amount: { type: "number", example: 1250.5 },
    date: { type: "string", format: "date", example: "2026-01-05" },
    description: { type: "string" },
    status: { type: "string", enum: ["matched", "unmatched"] },
    matchedWith: { type: "integer", nullable: true },
  },
} as const;

const newTransaction = {
  type: "object",
  required: ["source", "reference", "amount", "date"],
  properties: {
    source: { type: "string", enum: ["bank", "ledger"] },
    reference: { type: "string" },
    amount: { type: "number", description: "In rupees, must be positive" },
    date: { type: "string", format: "date" },
    description: { type: "string" },
  },
} as const;

export const openapiSpec = {
  openapi: "3.0.3",
  info: {
    title: "ReconLite API",
    version: "1.0.0",
    description: "Import bank and ledger transactions and reconcile them.",
  },
  paths: {
    "/health": {
      get: {
        summary: "Liveness check",
        responses: { "200": { description: "Server is up" } },
      },
    },
    "/transactions": {
      get: {
        summary: "List transactions",
        parameters: [
          { name: "source", in: "query", schema: { type: "string", enum: ["bank", "ledger"] } },
          { name: "status", in: "query", schema: { type: "string", enum: ["matched", "unmatched"] } },
        ],
        responses: {
          "200": {
            description: "Transactions",
            content: { "application/json": { schema: { type: "array", items: transaction } } },
          },
        },
      },
      post: {
        summary: "Bulk import transactions",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["transactions"],
                properties: { transactions: { type: "array", items: newTransaction } },
              },
            },
          },
        },
        responses: {
          "201": { description: "Imported" },
          "400": { description: "Validation error" },
        },
      },
      delete: {
        summary: "Delete all transactions",
        responses: { "204": { description: "Cleared" } },
      },
    },
    "/reconcile": {
      post: {
        summary: "Match unmatched bank and ledger transactions",
        responses: {
          "200": {
            description: "Reconciliation summary",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    newlyMatched: { type: "integer" },
                    unmatchedBank: { type: "integer" },
                    unmatchedLedger: { type: "integer" },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
} as const;
