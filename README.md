# NexusFlow — Frontend

AI-assisted pharmaceutical supply planning dashboard (React + Vite).

```bash
npm install
npm run dev
```

Open the app, then sign in with one of the role accounts below or create a new account.

## Sign-in accounts (one per role)

| Role | Email | Password | Lands on |
|---|---|---|---|
| Warehouse Administrator | warehouse@nexusflow.pk | Warehouse@123 | National Overview |
| Assigned Manufacturer Reviewer | reviewer@nexusflow.pk | Reviewer@123 | Potential Hoarding Alerts |
| Manufacturer Manager | manager@nexusflow.pk | Manager@123 | Reports & Drafts (Production Drafts tab) |
| System Administrator | admin@nexusflow.pk | Admin@123 | Configuration |

The login page also has one-click buttons for these four accounts.

## Role-based access (SRS v4.0: FR-24, Table 4, Figure 2, Table 62)

All permissions live in **`src/config/roles.js`**. The sidebar, route guards, buttons and the permission
matrix in Configuration → User & Access Control all read from it.

| Screen / action | Warehouse Admin | Reviewer | Manager | System Admin | SRS |
|---|:-:|:-:|:-:|:-:|---|
| National Overview | ✓ | | | | UC-4, S-1 |
| Warehouse Detail & forecast | ✓ | | | | UC-9, S-2 |
| Transfers: approve / reject, manual proposal | ✓ (within scope) | | | | FR-19, FR-20, UC-1, UC-2 |
| Potential Hoarding Alerts: review | | ✓ | | | FR-21, UC-3 |
| Production drafts: approve / reject revision | | | ✓ | | FR-26, UC-10, BR-10 |
| Reports & History | ✓ | | ✓ | ✓ | UC-7, FR-22 |
| Configuration, users, accounts | | | | ✓ | FR-23, UC-5 |

- **Warehouse scope (FR-24):** a Warehouse Administrator who signs up for one warehouse can only decide on
  transfers that involve that warehouse. The demo account has national scope.
- System Administrator permission does not grant any operational approval (SRS Table 4).
- Safety-stock thresholds (per warehouse and medicine) and the medicine catalogue are set by the
  System Administrator in Configuration (FR-23); Warehouse Detail reads the saved values.
- The network forecast view shows the P50 total only; P10/P90 bounds are not summed across
  warehouses (FR-18, FT-27).
- Opening a screen your role can't use redirects you to your role's home screen; signed-out users go to `/login`.
- The API must return 401 / 403 for the same cases (FR-24, NFR-4).

## Authentication

`src/context/AuthContext.jsx` handles sign-in, sign-up and sign-out. Accounts are stored in the browser
(passwords as salted SHA-256 hashes) so the full flow works before the backend exists. When the API is ready,
replace `login`, `signup` and `logout` in that file; no screen needs to change. The API must enforce the same
permissions as `roles.js`.

Sign-up is two steps: choose a role (warehouse administrators also pick their warehouse), then enter details
with password-strength checks.

## Project structure

```
src/
  config/roles.js              roles, screens, actions (single source of truth)
  context/AuthContext.jsx      session, accounts, sign-in / sign-up
  components/
    Auth/                      AuthLayout, AuthField, RoleSelector, PasswordStrength, DemoAccounts
    common/                    Select (themed dropdown), KpiCard (shared KPI card)
    layout/                    Sidebar, Topbar, PageHeader, AppFooter, RequireScreen (route guard)
    Overview/ WarehouseDetail/ TransferRecommendations/ AnomalyAlerts/ ReportsHistory/ Configuration/
  pages/
    Login/  Signup/  Overview/  WarehouseDetail/  TransferRecommendations/  AnomalyAlerts/  Reports/  Configuration/
  data/                        network data (62 warehouses, 49 cities, 3 medicines)
  styles/                      theme, shared components, layout + design system layers
```

## Design system

- **Layout:** every screen uses the same container, page header and footer. Cards sit in balanced rows
  (`nf-row-2`, `nf-row-3`, `nf-row-2-1`) so cards in a row share one height and no column is left empty.
- **Cards:** one radius (18px), padding (22px) and border; one KPI card component on every screen.
- **Type scale:** overline 10.5px mono, card title 18px, body 13–13.5px, KPI value 30px.
- **Dropdowns:** `components/common/Select.jsx` replaces every native `<select>`, with search for long
  lists, keyboard support and light/dark themes. It is used exactly like a native select.

## Network data

`src/data/network.generated.js` is produced by `scripts/build_network.py` from the NexusFlow network export
(snapshot 31 Aug 2026).
