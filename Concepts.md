# Concepts

---

## Two Servers

CosmicChat runs two completely separate servers:

- **React (Vite) — localhost:5173** → serves all the frontend files (HTML, CSS, JS)
- **Express — localhost:4444** → handles data, auth, real-time (API + Socket.IO)

They are independent. The browser talks to both but for different things.

---

## SPA vs MPA — How Navigation Works

### In CosmicChat (SPA)

1. Browser hits `localhost:5173` → Vite sends **all components at once** (one time only)
2. User fills login form → frontend sends request to **Express backend** to verify credentials
3. Backend says OK → frontend calls `navigate("/dashboard")` → React **swaps the component** in memory
4. No new request to Vite. No page reload. Just a component swap.

### If it were MPA

1. User submits login → backend verifies → redirects to `/dashboard`
2. Browser makes a **new request to the server** for `dashboard.html`
3. Full page reload every time

### Key difference

| | SPA (CosmicChat) | MPA |
|---|---|---|
| After login | React swaps component, URL changes | Browser requests a new HTML page |
| Page reload | Never | Every navigation |
| All pages sent | Yes, on first load | No, one page at a time |

---

## useState does NOT stay in sync with Redux

```js
const [email, setemail] = useState(userdetail.email);
```

This only runs **once** when the component mounts. It copies the value of `userdetail.email` at that moment into local state. After that, `email` and `userdetail.email` are completely independent — updating Redux does NOT update local state.

Think of it like:
```js
let a = 5;
let b = a;  // copies the value, not a live link
a = 10;
console.log(b); // still 5
```

### The bug this caused in ProfilePage

On reload:
1. Redux is wiped → `userdetail` is `{}`
2. Local state initializes to `undefined` (from empty Redux)
3. `getuserdetailaftereload()` fetches user → updates Redux
4. But local `email` state is still `undefined`
5. `userdetail.email != email` → `"real@email.com" != undefined` → `true` → **save button appears!**

### Fix
After fetching, manually sync local state too:
```js
dispatch(setuserdetail(data.data));
setemail(data.data.email);
setusername(data.data.username);
setpassword(data.data.password);
setprofilepicture(data.data.profilepicture);
```

---

*More concepts added as they come up.*
