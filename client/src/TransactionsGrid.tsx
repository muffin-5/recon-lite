import { AgGridReact } from "ag-grid-react";
import {
  CellStyleModule, ClientSideRowModelModule, DateFilterModule, ModuleRegistry,
  NumberFilterModule, RowApiModule, TextFilterModule, themeQuartz,
} from "ag-grid-community";
import type { ColDef, GetRowIdParams, ICellRendererParams } from "ag-grid-community";
import { Inbox } from "lucide-react";
import type { Txn } from "./api";

ModuleRegistry.registerModules([
  CellStyleModule, ClientSideRowModelModule, DateFilterModule, NumberFilterModule,
  RowApiModule, TextFilterModule,
]);

const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const date = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit", month: "short", year: "numeric", timeZone: "UTC",
});

const tableTheme = themeQuartz.withParams({
  accentColor: "#0d6655",
  backgroundColor: "#ffffff",
  borderColor: "#e0e8e6",
  cellHorizontalPadding: 14,
  fontFamily: "inherit",
  dataFontSize: 13,
  foregroundColor: "#19302c",
  headerBackgroundColor: "#f6f9f8",
  headerTextColor: "#40544e",
  headerFontSize: 12,
  headerRowBorder: true,
  rowHoverColor: "#f6faf8",
  rowBorder: true,
  wrapperBorder: false,
  wrapperBorderRadius: 0,
});

const columns: ColDef<Txn>[] = [
  { field: "reference", headerName: "Reference", minWidth: 130, flex: 1, cellClass: "reference-cell" },
  { field: "status", headerName: "Status", minWidth: 133, flex: 1,
    cellRenderer: ({ value }: ICellRendererParams<Txn, Txn["status"]>) => (
      <span className={`status-badge status-badge--${value}`}>{value === "matched" ? "Matched" : "Unmatched"}</span>
    ),
  },
  { field: "amount", headerName: "Amount", minWidth: 135, flex: 1, type: "numericColumn",
    filter: "agNumberColumnFilter", cellClass: "amount-cell",
    valueFormatter: ({ value }) => typeof value === "number" ? currency.format(value) : "",
  },
  { field: "source", headerName: "Source", minWidth: 100, flex: 0.8,
    cellRenderer: ({ value }: ICellRendererParams<Txn, Txn["source"]>) => (
      <span className="source-cell">{value}</span>
    ),
  },
  { field: "date", headerName: "Date", minWidth: 142, flex: 1, cellDataType: "dateString",
    filter: "agDateColumnFilter",
    valueFormatter: ({ value }) => value ? date.format(new Date(value)) : "",
  },
  { field: "description", headerName: "Description", minWidth: 170, flex: 1.7 },
  { field: "id", headerName: "ID", width: 76, minWidth: 70, filter: "agNumberColumnFilter" },
];

const defaultColumn: ColDef<Txn> = { sortable: true, filter: "agTextColumnFilter", resizable: true };
const getRowId = ({ data }: GetRowIdParams<Txn>) => String(data.id);

function EmptyResults({ hasTransactions }: { hasTransactions: boolean }) {
  return (
    <div className="grid-empty">
      <span><Inbox size={22} aria-hidden="true" /></span>
      <strong>{hasTransactions ? "No matching transactions" : "No transactions yet"}</strong>
      <p>{hasTransactions ? "Try a different search or filter." : "Import a CSV or load the sample data to get started."}</p>
    </div>
  );
}

export function TransactionsGrid({ rows, loading, hasTransactions, onRowCountChange }: {
  rows: Txn[];
  loading: boolean;
  hasTransactions: boolean;
  onRowCountChange: (count: number) => void;
}) {
  return (
    <div className="transaction-grid" data-empty={rows.length === 0}>
      <AgGridReact<Txn>
        theme={tableTheme}
        rowData={rows}
        columnDefs={columns}
        defaultColDef={defaultColumn}
        getRowId={getRowId}
        loading={loading}
        rowHeight={47}
        headerHeight={44}
        onModelUpdated={({ api }) => onRowCountChange(api.getDisplayedRowCount())}
        noRowsOverlayComponent={EmptyResults}
        noRowsOverlayComponentParams={{ hasTransactions }}
      />
    </div>
  );
}
