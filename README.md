# PlayConnect Web

The browser version of PlayConnect. It talks to the same Express/MongoDB
backend as the React Native app, so accounts, venues, bookings, events and
refunds are shared between the two.

One site serves three audiences and picks the right one from the signed-in
account's role:

| Role                 | Lands on   | Can do                                                                                        |
| -------------------- | ---------- | --------------------------------------------------------------------------------------------- |
| Visitor (signed out) | `/`        | Browse venues and events, read About/FAQs, sign up or log in                                    |
| Player               | `/`        | Book courts, submit payment proof, manage bookings, favourites, refunds, events, AI assistant   |
| Venue manager        | `/manager` | Venues and courts, booking pipeline, payment verification, vacations, events, refund review     |
| Admin                | `/admin`   | Review every player, manager and venue, promote players to managers, delete accounts           |

There is a single login screen. Entering admin credentials opens the admin
console; everyone else goes to their own portal.

## Running it

The backend must be running first:

```bash
cd ../backend
npm install
node server.js        # http://localhost:5000
```

Then start the web app:

```bash
npm install
npm start             # http://localhost:3000
```

### Pointing at the API

By default the app calls port 5000 on whatever host is serving the page, so
`localhost:3000` talks to `localhost:5000` and `192.168.0.x:3000` talks to
`192.168.0.x:5000`. To override it, create a `.env` file:

```
REACT_APP_API_URL=http://192.168.0.119:5000
```

## Accounts

Registration is self-service: pick "Player" or "Venue manager", enter the
6-digit code emailed to you, and the account is active. Admins no longer
approve signups — the admin console is for oversight and cleanup only.

## Other scripts

```bash
npm test              # routing and page render tests
npm run build         # production bundle in build/
```

## Layout of `src`

```
components/    admin/ (console chrome), cards/, common/ (Loader, Modal, ...)
contexts/      Auth, Theme, Toast, Admin
layouts/       PublicLayout, PortalLayout (player + manager), AdminLayout
pages/         admin/ auth/ booking/ events/ manager/ public/ shared/ user/ venues/
services/      apiService.js (axios wrapper), api.js (endpoint map)
styles/        global.css (theme tokens), portal.css (shared components)
utils/         format.js, slots.js, account.js
config.js      API base URL, storage keys, image URL helper
```
