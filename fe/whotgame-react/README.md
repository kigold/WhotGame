# Whot Game — React Frontend

World-class React frontend for the Whot card game. Connects to the existing .NET backend (`be/`) which provides the API, SignalR hub, auth (OpenIddict), and game rules engine.

## Stack

- **React 19** + TypeScript
- **Vite** — dev server & production build
- **Tailwind CSS v4** — styling (custom theme via `@theme` in `src/index.css`)
- **Framer Motion** — animations (card dealing, playing, turn transitions)
- **Lucide React** — icons
- **@microsoft/signalr** — real-time WebSocket client (`/gameHub`)
- **Zustand** — lightweight client state (auth + game)
- **react-router-dom** — client-side routing
- **react-hot-toast** — notifications

## Project structure

```
fe/whotgame-react/
├── index.html
├── vite.config.ts          (dev server on :3000, proxies /api & /gameHub to :7219)
├── postcss.config.js
├── src/
│   ├── main.tsx
│   ├── App.tsx             (react-router-dom routes)
│   ├── index.css           (Tailwind + @theme custom colors)
│   ├── config.ts           (API base URL)
│   ├── lib/
│   │   └── utils.ts        (cn helper)
│   ├── types/              (TypeScript interfaces)
│   ├── services/
│   │   ├── api.ts          (fetch wrappers to backend)
│   │   ├── auth.ts         (token storage/refresh)
│   │   └── hub.ts          (SignalR hub client)
│   ├── store/              (zustand: auth + game state)
│   ├── components/
│   │   ├── ui/             (Card, CardHand, Deck, PlayerCard, Button, Modal, etc.)
│   │   └── game/
│   ├── pages/
│   │   ├── _layout.tsx     (shell nav + auth state)
│   │   ├── Login.tsx
│   │   ├── Signup.tsx
│   │   ├── Lobby.tsx       (list/create/join games)
│   │   └── Game.tsx        (real-time gameplay)
│   └── hooks/
```

## Run locally

### Prerequisites
- .NET backend running (`be/WhotGame.Silo`) on `https://localhost:7219`
- Node.js 20+

### Frontend
```powershell
cd C:\Users\Asus\source\repos\WhotGame\fe\whotgame-react
npm install
npm run dev        # http://localhost:3000
npm run build      # production build → dist/
npm run preview    # preview production build
```

The Vite dev server proxies `/api`, `/connect`, and `/gameHub` to `https://localhost:7219`, so no CORS changes are needed in development.

### Backend (keep as-is)
```powershell
cd C:\Users\Asus\source\repos\WhotGame\be
dotnet run --project WhotGame.Silo
```

## Pages

| Path | Purpose |
|------|---------|
| `/` / `/login` | Sign in (OpenIddict password grant) |
| `/signup` | Register a new account |
| `/lobby` | List games, create or join a game |
| `/game/:id` | Real-time gameplay (SignalR) |

## Backend API contract (unchanged)

The frontend consumes the existing .NET backend endpoints:

- `POST /api/Authorization/CreateUser` — signup
- `POST /connect/token` — login / refresh token
- `GET /api/game/getgames` — list games
- `POST /api/game/joingame` — join a game
- `POST /api/game/creategame` — create a game
- `GET /api/game/getgamestats/:id` — game stats & state
- `POST /api/game/playcard` — play a card
- `POST /api/game/pickcards/:id` — pick from market
- `GET /api/game/getgameleaderboard/:id` — end-game leaderboard
- SignalR hub: `/gameHub` (events: `StartGame`, `CardPlayed`, `UpdateTurn`, `ReceivedCards`, `GameLog`, `EndGame`, `AbortGame`)

Tokens (JWT + refresh) are stored in `localStorage` and sent as `Bearer` on API requests; the SignalR hub reads the token from the query string.

## Notes

- The backend `WhoteGame.Services` folder has a typo ("Whote") — it works as-is but is inconsistent with the `WhotGame` namespace convention.
- Custom theme colors (`brand-*`, `whot-dark`, etc.) are defined in `src/index.css` via Tailwind v4's `@theme`.
- Card animations use Framer Motion (`whileHover`, `whileTap`, layout animations on deal/play).
