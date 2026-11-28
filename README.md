# ReconLite

ReconLite imports bank and ledger transactions, matches them by amount, date
and reference, and displays the results in a sortable, filterable grid.

[Live demo](https://muffin-5-recon-lite.vercel.app) ·
[Swagger API docs](https://muffin-5-recon-lite-api.onrender.com/docs)

## Try the sample workflow

1. Select **Load sample data**, or download and import `sample.csv`.
2. Select **Run reconciliation**. Starting with an empty grid, the built-in sample
   produces four matched pairs and leaves four transactions unmatched.
3. Select **Unmatched** above the table to review transactions that still need a match.

For each unmatched bank transaction, the matcher looks for an unused ledger
transaction with the same amount in integer cents and a date within three
days. An identical reference takes priority, followed by the closest date.
The API updates both rows in a single PostgreSQL transaction.

## Run locally

Use Node.js 24, npm and Docker Compose. Start PostgreSQL from the repository root.

```sh
docker compose up -d
```

In the first terminal, start the API.

```sh
cd server
cp .env.example .env
npm ci
npm run migrate
npm run dev
```

In a second terminal, start the client.

```sh
cd client
cp .env.example .env
npm ci
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` and `npm.cmd` if the
PowerShell execution policy blocks `npm`. The app opens at
[localhost:5173](http://localhost:5173) and the
[Swagger UI](http://localhost:3000/docs) runs on port 3000.

## Test and build

Run these commands from the repository root after installing dependencies.

```sh
npm --prefix server test
npm --prefix server run build
npm --prefix client run build
```

## Deploy

The hosted demo uses a shared database and includes a reset button. Use
synthetic data in any public instance.

1. Create a dedicated PostgreSQL database in Neon. Keep the database URL in
   the API host's environment settings.
2. Create a Render Node web service from this repository, using `server` as
   its root directory. Set the build command to `npm ci --include=dev && npm run build`
   and the start command to `npm run migrate:prod && npm start`. Set
   `NODE_VERSION=24`, `DATABASE_URL`, `PGSSL=true` and the health check path to
   `/health/db`.
3. In Vercel, configure a Vite project with `client` as its root directory and
   select Node.js 24. Set the production variable `VITE_API_URL` to the Render
   service URL. The live frontend was deployed with the Vercel CLI from the
   repository root.
4. Set Render's `CLIENT_ORIGIN` to the exact Vercel production origin, without
   a trailing slash, and redeploy the API. Verify `/health/db` and `/docs` on
   the API, then try the sample workflow in the deployed app.

## Project layout

- `server/` contains the Express API, Zod validation, PostgreSQL migration,
  reconciliation logic, Vitest suite and OpenAPI spec.
- `client/` contains the React and Vite app, Redux Toolkit Query, AG Grid
  and CSV import.
