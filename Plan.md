# Plan.md — WhotGame

## 1. What this app does (in one sentence)

WhotGame is a real-time, multiplayer implementation of the Whot card game. Players sign up/sign in, join or create game rooms, and take turns playing cards that match by color, shape, or name. Special cards (Pick 2, Pick 4, Reverse, Hold On, General Market, Joker) change the flow of the game. The first player to empty their hand wins.

## 2. Architecture overview

The app has two parts:

| Part | Tech | Responsibility |
|------|------|----------------|
| **Backend (be)** | .NET 6 + ASP.NET Core + Orleans (actor model) + SQL Server + OpenIddict + SignalR | Auth (OAuth2/OpenIddict), game rooms, game rules engine, card dealing, real-time turn updates |
| **Frontend (fe/whotapp)** | Angular 16 + Angular Material + SignalR client | Login/signup, game lobby, hand display, play/pick card actions, real-time game feed |

### Backend project structure

```
be/WhotGame.sln
├── WhotGame.Abstractions     # Grain interfaces (IGameGrain, IPlayerGrain), models, constants
├── WhotGame.Core             # EF Core DbContext, repositories, entities (User, Game, Card), DTOs, enums
├── WhotGame.Grains           # Orleans grains: GameGrain (game rules), PlayerGrain (player state)
├── WhotGame.Silo             # ASP.NET Core host: Program.cs, controllers, auth, SignalR GameHub, OpenIddict
└── WhoteGame.Services        # Note: folder name has a typo ("Whote"). IGameService, ICardService, GameHub, GameService, CardService
```

### Data flow (typical turn)

```mermaid
sequenceDiagram
    participant FE as Angular Frontend
    participant API as GameController (ASP.NET)
    participant GG as GameGrain (Orleans)
    participant PG as PlayerGrain (Orleans)
    participant Hub as GameHub (SignalR)
    FE->>API: PlayCard / PickCards (HTTP, JWT)
    API->>GG: TryPlayCard / TryPickCardsAsync
    GG->>PG: TryPlayCardAsync / AddCardsAsync
    PG-->>GG: updated card / result
    GG->>Hub: BroadcastCardPlayed / BroadcastGameLog / BroadcastUpdateTurn
    Hub->>FE: real-time push (WebSocket)
    FE-->>user: UI updates (card played, turn changes, logs)
```

## 3. What's already built (Done)

Based on the code and `README.md`:

- User registration & login via OpenIddict (password + refresh token flows)
- JWT stored in `localStorage` on the frontend with auto-refresh via an HTTP interceptor
- Game creation, listing available games, joining a game
- Card deck generation (number cards 1-10 × 4 colors × 5 shapes + 6 special cards per color)
- Real-time game hub (SignalR) broadcasting card plays, turn updates, game logs, start/end/abort
- Game rules: match by color/shape/name, special card handling (Pick 2/4, Reverse, Hold On, General Market, Joker)
- Leaderboard when a game ends
- Angular Material UI: login/signup dialogs, home page, game page, card/player components, pick-card & joker dialogs

## 4. Known issues & TODOs (from code comments)

Backend (from `GameController.cs` bottom comment block):

- Add validation for player turn
- Fix `CurrentPlayerTurnIndex` negative value handling
- Fix pick-card bug (card not added to player's cards)
- Fix `LastActivityTime` update
- Add "end of game" to game log
- Handle `ValidationException` and return correct messages
- Make sure card IDs start from 1 in `GenerateCards`
- Refactor: log play before General Market pick
- Check Pick 2 / Pick 4 and rebound logic
- Joker should not have its own color/shape
- Do not allow actions after game ended
- Persist player games so a page refresh returns the user to their existing game
- Clean up orphaned games stuck in `Created` status (background service)

Frontend (from `game.component.ts` and `README.md`):

- Pick-card modal needs 3 clicks to close (bug)
- No close button on "received market" modal
- Joker card needs design + color/shape selection modal
- Add a timer per turn (1–2 min) with grace period
- AI player for testing / single-player
- Game viewer (read-only) for audience
- Countdown clock when waiting for players
- Better leaderboard screen design when game ends

Note: The `WhoteGame.Services` folder name is misspelled relative to the solution (`WhoteGame.Services.csproj` vs `WhotGame` namespace convention). This works but is inconsistent.

## 5. Build plan (phases)

### Phase 1 — Stabilize & fix bugs (immediate)

1. Fix the negative `CurrentPlayerTurnIndex` bug in `GameGrain.UpdatePlayerTurn()`.
2. Fix `ValidationException` handling so error messages reach the client (currently `throw` → 500 via middleware; should return `400` with message).
3. Fix pick-card bug so picked cards are added to the player's hand.
4. Fix `WhoteGame.Services` folder/project name inconsistency (rename to `WhotGame.Services`).
5. Fix the pick-card modal "3 clicks to close" bug in the frontend.
6. Add close button to "received cards" (General Market) modal.

### Phase 2 — Polish the core game loop

1. Add a per-turn timer (configurable, default 60–120s) with 30s grace warning.
2. Auto-skip or kick a player who doesn't play in time (if >1 other players remain).
3. Prevent actions after a game has ended.
4. Handle the first-card-on-table being a Joker (pick random color/shape or don't use Joker as starter).
5. Improve the end-of-game leaderboard screen design.

### Phase 3 — Persistence & reliability

1. Persist `PlayerActiveGame` so a page refresh returns the user to their existing game instead of creating a new one.
2. Add a background service to clean up orphaned games stuck in `Created` status.
3. Ensure grain state survives server restarts (switch from in-memory to persistent storage, or at least document the limitation).

### Phase 4 — Features

1. Game viewer / spectator mode (read-only view of an in-progress game).
2. Countdown clock in the lobby while waiting for players to join.
3. AI player (bot) for testing and single-player mode.
4. Polished card designs (especially Joker).

## 6. How to run

**Backend:**
```powershell
cd C:\Users\Asus\source\repos\WhotGame\be
dotnet build WhotGame.sln
dotnet run --project WhotGame.Silo
```
- API + SignalR: `https://localhost:7219` (check `launchSettings.json` for exact port)
- Swagger: `/swagger`
- Orleans dashboard: `:8000` (dev)
- Requires SQL Server (`ConnectionStrings:Default` in `appsettings.json` / environment)

**Frontend:**
```powershell
cd C:\Users\Asus\source\repos\WhotGame\fe\whotapp
npm install
npm start
```
- App: `http://localhost:4200`
- API base URL is in `src/app/config.ts` (dev: `https://localhost:7219`)

## 7. Database

- SQL Server, connection string `ConnectionStrings:Default`
- EF Core context: `AppDbContext` (`WhotGame.Core.Data.Context`)
- Tables: `Users`, `Roles`, `UserRole`, `Games`, `PlayerActiveGame`, plus OpenIddict tables
- No migrations folder visible — use `EnsureCreated` (Worker seeds 3 users) or add migrations as needed
