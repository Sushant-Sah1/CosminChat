# CosmicChat — Interview Revision Notes

A full-stack real-time chat application with group chats, direct messaging, friend system, and video calling.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS |
| State Management | Redux Toolkit |
| Routing | React Router v7 |
| Backend | Node.js, Express 5 |
| Real-time | Socket.IO |
| Database | PostgreSQL via Prisma ORM |
| Video Calls | PeerJS (WebRTC) |

---

## Project Structure

```
CosmicChat/
├── frontend/
│   ├── src/
│   │   ├── main.jsx        ← app entry point, wraps everything
│   │   └── App.jsx         ← defines all routes
│   ├── pages/              ← one file per page/screen
│   ├── features/           ← redux slices (state)
│   └── store/
│       └── store.js        ← redux store config
└── backend/
    ├── app.js              ← express server + socket.io setup
    ├── routers/            ← API route definitions
    ├── controllers/        ← business logic
    └── prisma/
        └── schema.prisma   ← database models
```

---

## SPA vs MPA

### MPA (Multi Page Application) — Traditional way
Every time you click a link, the browser sends a request to the server and loads a brand new HTML page.

```
Click "About" → browser requests /about → server sends about.html → full page reload
Click "Contact" → browser requests /contact → server sends contact.html → full page reload
```

Examples: Wikipedia, WordPress sites, old PHP websites.

### SPA (Single Page Application) — Modern way
Browser loads one HTML file once. After that, JavaScript swaps out components without ever reloading the page.

```
Click "Dashboard" → React swaps component → URL changes to /dashboard → NO reload
Click "GroupChat"  → React swaps component → URL changes to /groupchat → NO reload
```

**CosmicChat is a SPA.** That's why the animated starry background keeps running even as you navigate between pages — the page never actually reloads.

---

## How Routing Works

### 3 Layers

**Layer 1 — `main.jsx` (BrowserRouter)**

```jsx
<BrowserRouter>   // watches the browser URL bar
  <App />
</BrowserRouter>
```

`BrowserRouter` sits at the very top and listens to the URL. Whenever it changes, it tells React Router to re-render the matching page.

**Layer 2 — `App.jsx` (Route Map)**

```jsx
<Routes>
  <Route path="/"              element={<LandingPage />} />
  <Route path="/login"         element={<LogIn />} />
  <Route path="/signup"        element={<SignUp />} />
  <Route path="/dashboard"     element={<DashBoard />} />
  <Route path="/groupchat"     element={<GroupChat />} />
  <Route path="/friendchat"    element={<FriendChat />} />
  <Route path="/profilepage"   element={<ProfilePage />} />
  <Route path="/groupoverview" element={<GroupOverview />} />
  <Route path="/UnAthorized"   element={<UnAthorized />} />
</Routes>
```

Think of this as a switch statement for URLs. Only one route renders at a time.

**Layer 3 — `useNavigate()` in every page**

```jsx
const navigate = useNavigate();

navigate("/dashboard")   // send user to dashboard
navigate("/login")       // send user to login
navigate(-1)             // go back (like browser back button)
```

Every page uses this hook to change the URL programmatically — e.g., after login succeeds, it pushes the user to `/dashboard`.

### User Flow

```
/ (LandingPage)
    ↓ Login / Signup buttons
/login  or  /signup
    ↓ success → navigate("/dashboard")
/dashboard
    ├── → /groupchat → /groupoverview
    ├── → /friendchat
    ├── → /profilepage
    └── → /UnAthorized  (if cookie missing)
```

---

## How Frontend and Backend Communicate

These are two completely separate servers:

```
Browser
  │
  ├── pages & components  →  Vite dev server (localhost:5173)   ← FRONTEND
  │
  └── data & auth         →  Express server  (localhost:4444)   ← BACKEND
                                   ↓
                              Prisma ORM
                                   ↓
                            PostgreSQL Database
```

### First Request — All components downloaded once

When you open `localhost:5173`, Vite sends one big JS bundle containing ALL pages/components. Nothing is hidden on the server.

### Navigation — Zero server requests

When you navigate to `/dashboard`, React Router reads the Dashboard component from memory (already downloaded). No network request.

### Data — Always hits Express backend

```
Submit login form  → axios.post("/api/auth/login")  → Express → Prisma → DB
Load friends list  → axios.get("/api/friends")       → Express → Prisma → DB
Send a message     → socket.emit("sendmessage")      → Socket.IO → Prisma → DB
```

### Real example flow

```
1. Open app           → Vite sends ALL components (one time only)
2. Click Login        → React swaps to LoginPage (no request)
3. Submit login form  → POST /api/auth/login → Express checks DB → sets cookie
4. navigate("/dashboard") → React swaps component (no request)
5. Load friends list  → GET /api/friends → Express → DB → returns data
6. Send chat message  → socket.emit() → Socket.IO broadcasts to room
```

---

## Redux State Management

Redux is used to share data across components without passing props everywhere.

### Store (`store.js`)

```js
configureStore({
  reducer: {
    userdetail,     // logged in user info (id, username, etc.)
    groupdetail,    // current group the user is in
    isadmin,        // is current user an admin in the group
    ismember,       // is current user a member
    isowner,        // is current user the group owner
    directchatid,   // current direct chat id
    profile,        // profile page data
  }
})
```

### Why Redux here?

Without Redux, if `GroupChat` and `GroupOverview` both need to know if the user is an admin, you'd have to pass that data through props across many components. Redux puts it in one global store that any component can read directly.

---

## Socket.IO — Real-time Communication

Socket.IO enables two-way real-time communication between browser and server without polling.

### How it works

```
Browser  ──── socket.emit("sendmessage", data) ────►  Server
Browser  ◄─── io.to(roomid).emit("message", data) ──  Server
```

### Events in this app

| Event (client emits) | What it does |
|---|---|
| `sendmessage` | Send a group chat message |
| `senddirectmessage` | Send a direct message |
| `kickamember` | Kick a user from a group |
| `makemember` / `makeadmin` / `makeowner` | Change a user's role |
| `setoffline` | Mark user as offline in group |
| `placingcallid` | Register a PeerJS call ID for video call |
| `displacingcallid` | Remove call ID when call ends |
| `checkifcall` | Check if both users are ready for a call |
| `Decline` / `EndCall` | Handle call decline/end |

### Rooms

Socket.IO uses **rooms** to broadcast only to relevant users:

```js
// Group chat — user joins their group's room
socket.join(groupid)
io.to(groupid).emit("message", msg)   // only group members receive it

// Direct chat — user joins their direct chat room
socket.join(directchatid)
io.to(directchatid).emit("message", msg)   // only those 2 users receive it
```

---

## Database Models (Prisma)

```
Users
  ├── id, email, username, password, profilepicture
  ├── has many Messages
  ├── has many Members (group memberships)
  ├── has many Friends (as user1 or user2)
  └── has many Directchat messages

Group
  ├── id (UUID), name, grouppicture, groupdescription
  ├── public (boolean) — public or private group
  ├── has many Members
  └── has many Messages

Members  (join table: Users ↔ Group)
  ├── userid, groupid
  ├── owner (boolean)
  ├── admin (boolean)
  ├── member (boolean)
  └── online (boolean)

Friends
  ├── userid1, userid2
  ├── status: "Pending" | "Accepted" | "Declined"
  └── has many Directchat messages

Directchat
  ├── message, sendtime, serversent
  ├── belongs to Friends
  └── belongs to Users (sender)

Messages  (group chat messages)
  ├── message, sendtime, serversent
  ├── belongs to Group
  └── belongs to Users
```

---

## API Routes

| Method | Route | What it does |
|---|---|---|
| POST | `/api/auth/login` | Login user, set cookie |
| POST | `/api/auth/signup` | Register new user |
| GET/POST | `/api/groups` | Get/create groups |
| GET | `/api/userprofile` | Get user profile |
| GET/POST | `/api/friends` | Friends list, send request |
| GET | `/api/member` | Group member info |
| GET | `/api/cookie` | Validate auth cookie |

---

## Video Calling (PeerJS)

PeerJS wraps WebRTC to enable peer-to-peer video calls between two users.

### How it works

```
User A opens FriendChat
  → creates a PeerJS peer, gets a unique callid
  → emits "placingcallid" to server via Socket.IO

User B opens FriendChat
  → creates a PeerJS peer, gets a unique callid
  → emits "placingcallid" to server

Either user clicks "Call"
  → emits "checkifcall" → server checks if both callids are registered
  → if yes, emits "cancall" back with both peer IDs
  → PeerJS connects directly browser-to-browser (no server in the middle)
```

WebRTC / PeerJS is **peer-to-peer** — once connected, video/audio data flows directly between browsers, not through your Express server.

---

*This file is a living document — concepts are added as they come up.*
