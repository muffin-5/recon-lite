import {
  useAddTransactionsMutation,
  useGetTransactionsQuery,
  useReconcileMutation,
  useResetMutation,
} from "./api";
import { sampleData } from "./sampleData";

export default function App() {
  const { data = [], isLoading, error } = useGetTransactionsQuery();
  const [addTransactions] = useAddTransactionsMutation();
  const [reconcile, { data: result }] = useReconcileMutation();
  const [reset] = useResetMutation();

  const matched = data.filter((t) => t.status === "matched").length;

  return (
    <div className="page">
      <h1>ReconLite</h1>
      <p className="sub">Bank-to-ledger reconciliation</p>

      <div className="bar">
        <button onClick={() => addTransactions(sampleData)}>Load sample data</button>
        <button className="primary" onClick={() => reconcile()}>Reconcile</button>
        <button onClick={() => reset()}>Reset</button>
        {result && <span className="msg">Matched {result.newlyMatched} new pair(s)</span>}
      </div>

      <div className="stats">
        <div className="stat"><b>{data.length}</b>Transactions</div>
        <div className="stat"><b>{matched}</b>Matched</div>
        <div className="stat"><b>{data.length - matched}</b>Unmatched</div>
      </div>

      {isLoading && <p>Loading…</p>}
      {error && <p>Could not reach the API. Is the server running?</p>}

      <table>
        <thead>
          <tr><th>Source</th><th>Reference</th><th>Amount</th><th>Date</th><th>Description</th><th>Status</th></tr>
        </thead>
        <tbody>
          {data.map((t) => (
            <tr key={t.id}>
              <td>{t.source}</td>
              <td>{t.reference}</td>
              <td>{t.amount.toFixed(2)}</td>
              <td>{t.date}</td>
              <td>{t.description}</td>
              <td className={t.status}>{t.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
