import { ChangeEvent, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, ColDef, ModuleRegistry } from "ag-grid-community";
import {
  Txn,
  useAddTransactionsMutation,
  useGetTransactionsQuery,
  useReconcileMutation,
  useResetMutation,
} from "./api";
import { parseCsv } from "./csv";
import { sampleData } from "./sampleData";

ModuleRegistry.registerModules([AllCommunityModule]);

const columns: ColDef<Txn>[] = [
  { field: "id", width: 80 },
  { field: "source", width: 110 },
  { field: "reference" },
  {
    field: "amount",
    type: "numericColumn",
    valueFormatter: (p) => (p.value as number).toFixed(2),
  },
  { field: "date" },
  { field: "description", flex: 1 },
  {
    field: "status",
    width: 120,
    cellStyle: (p) => ({
      color: p.value === "matched" ? "#0a7a46" : "#b42318",
      fontWeight: 600,
    }),
  },
];

export default function App() {
  const { data = [], isLoading, error } = useGetTransactionsQuery();
  const [addTransactions] = useAddTransactionsMutation();
  const [reconcile, { data: result }] = useReconcileMutation();
  const [reset] = useResetMutation();
  const [csvError, setCsvError] = useState<string | null>(null);

  const matched = data.filter((t) => t.status === "matched").length;

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      setCsvError(null);
      await addTransactions(parseCsv(await file.text())).unwrap();
    } catch (err) {
      setCsvError(err instanceof Error ? err.message : "Could not import this CSV");
    }
  }

  return (
    <div className="page">
      <h1>ReconLite</h1>
      <p className="sub">Bank-to-ledger reconciliation</p>
      <p>Use sample or synthetic transactions. Anyone with access can view or reset this data.</p>

      <div className="bar">
        <button onClick={() => addTransactions(sampleData)}>Load sample data</button>
        <label className="btn">
          Import CSV
          <input type="file" accept=".csv" onChange={onFile} hidden />
        </label>
        <a href="/sample.csv" download>sample.csv</a>
        <button className="primary" onClick={() => reconcile()}>Reconcile</button>
        <button onClick={() => reset()}>Reset</button>
        {result && <span className="msg">Matched {result.newlyMatched} new pair(s)</span>}
        {csvError && <span className="unmatched">{csvError}</span>}
      </div>

      <div className="stats">
        <div className="stat"><b>{data.length}</b>Transactions</div>
        <div className="stat"><b>{matched}</b>Matched</div>
        <div className="stat"><b>{data.length - matched}</b>Unmatched</div>
      </div>

      {error && <p>Could not reach the API. Is the server running?</p>}

      <div style={{ height: 460 }}>
        <AgGridReact<Txn>
          rowData={data}
          columnDefs={columns}
          loading={isLoading}
          defaultColDef={{ sortable: true, filter: true, resizable: true }}
        />
      </div>
    </div>
  );
}
