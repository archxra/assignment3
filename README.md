# PlayMood Research

Assignment 3: reactive data processing, nested routing and role-based access.

A research data management app for gameplay sessions of children. Specialists look for children with a high
negative index, open their sessions and leave notes. Parents see only their own children.

The data is synthetic. The negative index is a simple formula, not a trained model.

## Run

Node.js 22.12 or newer is required.

```bash
npm install
npm run dev
```

The app opens at http://localhost:5183, the API works on port 3003. Changes are saved to `server/db.json`.
To return the original data, stop the server and delete this file.

| Command | Description |
|---|---|
| `npm test` | access, request and route guard tests |
| `npm run typecheck` | TypeScript check |
| `npm run build` | production build |

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Administrator | admin@playmood.test | admin123 |
| Manager | manager@playmood.test | manager123 |
| Regular user | parent@playmood.test | parent123 |

## Roles and permissions

| Action | Permission | Administrator | Manager | Regular user |
|---|---|---|---|---|
| View all children and sessions | `children:read-all` | yes | yes | no |
| View own children and sessions | `children:read-own` | yes | yes | yes |
| Write notes | `notes:write` | yes | yes | no |
| View analytics | `analytics:read` | yes | yes | no |
| Manage users and roles | `users:manage` | yes | no | no |

Permissions are defined in `server/permissions.js`. The server checks them on every request and sends the list
to the client with the user. The client uses it only to hide links and close routes.

## Routes

```mermaid
flowchart TD
  Login["/login"]
  Root["/"] --> Auth{RequireAuth}
  Auth -- no token --> Login
  Auth --> Layout[AppLayout]
  Layout --> Children["/children?search=&risk="]
  Layout --> Child["/children/:childId (ChildLayout)"]
  Child --> Overview["index: overview"]
  Child --> Sessions["sessions?genre=&risk="]
  Child --> Session["sessions/:sessionId"]
  Layout --> P1{analytics:read}
  P1 --> Analytics["/analytics"]
  P1 -- no --> Forbidden[403]
  Layout --> P2{users:manage}
  P2 --> Users["/users"]
  P2 -- no --> Forbidden
  Layout --> NotFound["* 404"]
```

All pages except login are loaded with `React.lazy`.

## Requests

- Data is loaded with `createAsyncThunk`. Loading, success and error are handled in `src/shared/loadState.ts`.
- Filters are stored in the URL. When the URL changes, the page sends a new request.
- Search waits 400 ms after typing, so typing a word sends one request.
- When the URL changes again, the previous request is aborted.
- The reducer also compares `requestId`, so an old response can never replace a new one.
- The API answers with a random delay of 200 to 800 ms to make loading and race conditions visible.

## Limitations

This is a study project: passwords in `server/seed.json` are not hashed, and sign-in tokens are kept in server
memory, so after a server restart users have to sign in again.

## Structure

```
server/          Express API, permissions, data
src/app/         store, routes, layout
src/features/    auth, children, sessions, analytics, users
src/shared/      API client, load state, hooks, common components
```
