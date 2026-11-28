import { useMemo, useRef, useState } from "react";
import type { ChangeEvent, CSSProperties } from "react";
import {
  ArrowDownToLine, ArrowUpRight, BookOpen, Check, CircleAlert, CodeXml,
  Database, Info, Layers3, ListChecks, RefreshCw, Search, Upload,
} from "lucide-react";
import {
  apiBaseUrl, useAddTransactionsMutation, useGetTransactionsQuery,
  useReconcileMutation, useResetMutation,
} from "./api";
import type { Txn } from "./api";
import { parseCsv } from "./csv";
import { sampleData } from "./sampleData";
import { TransactionsGrid } from "./TransactionsGrid";

const filters = [
  { value: "all", label: "All transactions" },
  { value: "matched", label: "Matched" },
  { value: "unmatched", label: "Unmatched" },
] as const;

type StatusFilter = (typeof filters)[number]["value"];
type Action = "import" | "sample" | "reconcile" | "reset";
type Notice = { kind: "success" | "error"; text: string };

const noTransactions: Txn[] = [];
const numberFormat = new Intl.NumberFormat("en-IN");

function countLabel(count: number, singular: string, plural = singular + "s") {
  return `${numberFormat.format(count)} ${count === 1 ? singular : plural}`;
}

export default function App() {
  const { data = noTransactions, isLoading, error, refetch } = useGetTransactionsQuery();
  const [addTransactions] = useAddTransactionsMutation();
  const [reconcile] = useReconcileMutation();
  const [reset] = useResetMutation();
  const [action, setAction] = useState<Action | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [search, setSearch] = useState("");
  const [shownCount, setShownCount] = useState(0);
  const fileInput = useRef<HTMLInputElement>(null);

  const matched = data.filter((transaction) => transaction.status === "matched").length;
  const bank = data.filter((transaction) => transaction.source === "bank").length;
  const unmatched = data.length - matched;
  const matchRate = data.length === 0 ? 0 : Math.round(matched / data.length * 100);
  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return data.filter((transaction) =>
      (filter === "all" || transaction.status === filter) &&
      (!query || [transaction.reference, transaction.description, transaction.source]
        .some((value) => value.toLowerCase().includes(query))),
    );
  }, [data, filter, search]);

  async function runAction(nextAction: Action, work: () => Promise<string>, fallback: string) {
    setAction(nextAction);
    setNotice(null);
    try {
      setNotice({ kind: "success", text: await work() });
    } catch (failure) {
      setNotice({ kind: "error", text: failure instanceof Error ? failure.message : fallback });
    } finally {
      setAction(null);
    }
  }

  function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    void runAction("import", async () => {
      const rows = parseCsv(await file.text());
      if (rows.length === 0) throw new Error("The CSV has no transaction rows.");
      const result = await addTransactions(rows).unwrap();
      return `Imported ${countLabel(result.inserted, "transaction")} from ${file.name}.`;
    }, "Could not import this CSV. Check the amounts and dates, then try again.");
  }

  const cardMetrics = [
    { label: "Total transactions", value: data.length, detail: `${bank} bank · ${data.length - bank} ledger`, icon: Layers3, tone: "neutral" },
    { label: "Matched", value: matched, detail: countLabel(matched / 2, "linked pair"), icon: ListChecks, tone: "green" },
    { label: "Unmatched", value: unmatched, detail: "Awaiting a matching entry", icon: CircleAlert, tone: "amber" },
  ];

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <header className="site-header">
        <div className="site-header__inner">
          <a className="brand" href="./" aria-label="ReconLite home">
            <span className="brand__icon"><ListChecks aria-hidden="true" size={22} strokeWidth={2.2} /></span>
            <span>Recon<span className="brand__accent">Lite</span></span>
          </a>
          <nav className="site-nav" aria-label="Project links">
            <a href={`${apiBaseUrl.replace(/\/$/, "")}/docs`} target="_blank" rel="noreferrer">
              <BookOpen aria-hidden="true" size={16} /> <span>API docs</span>
            </a>
            <a href="https://github.com/muffin-5/recon-lite" target="_blank" rel="noreferrer">
              <CodeXml aria-hidden="true" size={17} /> <span>GitHub</span>
              <ArrowUpRight aria-hidden="true" className="external-icon" size={14} />
            </a>
          </nav>
        </div>
      </header>

      <main id="main" className="workspace">
        <header className="workspace-heading">
          <div>
            <h1>Reconciliation</h1>
            <p>Match bank transactions against your ledger and review unmatched entries.</p>
            <p className="demo-note"><Info aria-hidden="true" size={14} /> Shared demo. Use sample or synthetic data only.</p>
          </div>
          <div className="workspace-actions">
            <input ref={fileInput} type="file" accept=".csv,text/csv" onChange={onFile} hidden />
            <button type="button" className="button button--secondary" disabled={action !== null}
              onClick={() => fileInput.current?.click()}>
              <Upload aria-hidden="true" size={17} />
              {action === "import" ? "Importing…" : "Import CSV"}
            </button>
            <button type="button" className="button button--primary"
              disabled={action !== null || isLoading || unmatched === 0}
              onClick={() => void runAction("reconcile", async () => {
                const result = await reconcile().unwrap();
                return result.newlyMatched === 0
                  ? "No new matches found."
                  : `Matched ${countLabel(result.newlyMatched, "new pair")}.`;
              }, "Reconciliation failed. Try again.")}>
              <RefreshCw aria-hidden="true" size={17} className={action === "reconcile" ? "spinning" : undefined} />
              {action === "reconcile" ? "Reconciling…" : "Run reconciliation"}
            </button>
          </div>
        </header>

        <section className="metrics" aria-label="Reconciliation summary" aria-busy={isLoading}>
          {cardMetrics.map(({ label, value, detail, icon: Icon, tone }) => (
            <div className="metric" key={label}>
              <div className="metric__heading">
                <span className={`metric__icon metric__icon--${tone}`}><Icon aria-hidden="true" size={18} /></span>
                <span>{label}</span>
              </div>
              <div className="metric__value">{isLoading || (error && !data.length) ? "—" : numberFormat.format(value)}</div>
              <div className="metric__detail">{isLoading || (error && !data.length) ? "—" : detail}</div>
            </div>
          ))}
          <div className="metric metric--rate">
            <div>
              <div className="metric__heading">Match rate</div>
              <div className="metric__value">{isLoading || (error && !data.length) ? "—" : `${matchRate}%`}</div>
              <div className="metric__detail">{isLoading || (error && !data.length) ? "—" : `${matched} of ${data.length} rows matched`}</div>
            </div>
            <div className="rate-ring" aria-hidden="true" style={{ "--rate": `${matchRate}%` } as CSSProperties}>
              <Check size={20} strokeWidth={2.4} />
            </div>
          </div>
        </section>

        <section className="transactions" aria-labelledby="transactions-heading">
          <div className="table-heading">
            <div className="table-heading__title">
              <h2 id="transactions-heading">Transactions</h2>
              {!isLoading && <span className="row-count">{numberFormat.format(data.length)}</span>}
            </div>
            <label className="search">
              <Search aria-hidden="true" size={17} />
              <input type="search" aria-label="Search transactions" placeholder="Search transactions…"
                value={search} onChange={(event) => setSearch(event.target.value)} />
            </label>
          </div>

          <div className="table-toolbar">
            <div className="status-filters" role="group" aria-label="Filter transactions by status">
              {filters.map((item) => (
                <button type="button" className="status-filter" key={item.value}
                  aria-pressed={filter === item.value} onClick={() => setFilter(item.value)}>
                  {item.label}
                </button>
              ))}
            </div>
            <button type="button" className="button button--quiet" disabled={action !== null}
              onClick={() => void runAction("sample", async () => {
                const result = await addTransactions(sampleData).unwrap();
                setSearch("");
                setFilter("all");
                return `Loaded ${countLabel(result.inserted, "sample transaction")}.`;
              }, "Could not load the sample data. Try again.")}>
              <Database aria-hidden="true" size={16} /> {action === "sample" ? "Loading sample…" : "Load sample data"}
            </button>
          </div>

          {error && (
            <div className="notice notice--error" role="alert">
              <CircleAlert aria-hidden="true" size={17} />
              <span>Could not reach the transaction service.</span>
              <button type="button" className="text-button" onClick={() => void refetch()}>Retry</button>
            </div>
          )}
          {notice && (
            <div className={`notice notice--${notice.kind}`} role={notice.kind === "error" ? "alert" : "status"}>
              {notice.kind === "error" ? <CircleAlert aria-hidden="true" size={17} /> : <Check aria-hidden="true" size={17} />}
              <span>{notice.text}</span>
            </div>
          )}

          <TransactionsGrid rows={visibleRows} loading={isLoading} hasTransactions={data.length > 0}
            onRowCountChange={setShownCount} />

          <div className="table-footer">
            <p>
              {isLoading || (error && !data.length)
                ? "Showing —"
                : `Showing ${numberFormat.format(shownCount)} of ${countLabel(data.length, "transaction")}`}
            </p>
            <div className="table-footer__actions">
              <a href="./sample.csv" download><ArrowDownToLine aria-hidden="true" size={16} /> Sample CSV</a>
              <button type="button" className="text-button" disabled={action !== null || !data.length}
                onClick={() => void runAction("reset", async () => {
                  await reset().unwrap();
                  setSearch("");
                  setFilter("all");
                  return "Transactions cleared.";
                }, "Could not reset the demo. Try again.")}>
                {action === "reset" ? "Resetting…" : "Reset data"}
              </button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
