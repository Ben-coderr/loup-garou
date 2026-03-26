# Local Multiplayer — Loup Garou Leader

Add a **local network multiplayer mode** where the leader hosts a room over WiFi/hotspot. Other players install the same app, join the room with a code, enter their name, and receive their assigned role directly on their own device — all in real-time.

## How It Works

```mermaid
sequenceDiagram
    participant Leader as Leader (Host)
    participant Server as WS Server (on Leader device)
    participant P1 as Player 1
    participant P2 as Player 2

    Leader->>Server: Create Room (start WS server)
    Server-->>Leader: Room Code (last 3 digits of IP + port)
    P1->>Server: Join with room code + name
    P2->>Server: Join with room code + name
    Server-->>Leader: Real-time player list update
    Leader->>Server: Start Game (select roles, assign)
    Server-->>P1: Your role is: Seer
    Server-->>P2: Your role is: Werewolf
```

## User Review Required

> [!IMPORTANT]
> **Networking approach**: React Native doesn't natively support running a WebSocket *server* on-device. We have two options:
>
> 1. **`react-native-tcp-socket`** — Run a raw TCP server on the leader's phone; implement a lightweight WS-like protocol on top. Requires `npx expo prebuild` (already done). Most reliable for LAN/hotspot.
> 2. **External tiny server** — Use a free cloud relay (e.g. a small Socket.IO server on Render/Railway) so both leader and players are *clients*. Requires internet access — **defeats the hotspot-only goal**.
>
> I recommend **Option 1** (`react-native-tcp-socket`) since it works fully offline over hotspot. This requires a native module, but you already have a prebuild setup.

> [!WARNING]
> This is a large feature with approximately **8–12 new files** and modifications to several existing ones. I recommend building it incrementally: first the networking layer, then the UI, then integrating with the existing game flow.

## Proposed Changes

### 1. Networking Layer

#### [NEW] `utils/server.ts`
Lightweight TCP/WebSocket server that runs on the leader's device. Manages:
- Starting/stopping the server on a configurable port (default: 8888)
- Accepting client connections
- Broadcasting messages to all connected clients
- Handling join requests, name registration, game state sync

#### [NEW] `utils/client.ts`
Client-side networking for players joining a room:
- Connect to leader's IP + port
- Send join request with player name
- Listen for role assignment and game state updates
- Handle disconnection/reconnection

#### [NEW] `store/multiplayerStore.ts`
Zustand store for multiplayer state:
- `isHost: boolean` — am I the leader?
- `roomCode: string` — display code for joining
- `connectedPlayers: { id, name, ready }[]` — live player list
- `myRole: Role | null` — the role assigned to this player (client-side)
- `gamePhase: 'lobby' | 'playing' | 'ended'`
- Actions: `createRoom()`, `joinRoom(code)`, `kickPlayer()`, `startMultiplayerGame()`

---

### 2. New Screens

#### [NEW] `app/game/multiplayer/host.tsx`
The **leader's lobby** screen:
- Shows room code prominently (large font, copy-to-clipboard)
- Shows the leader's local IP address
- Real-time list of connected players with join animations
- "Start Game" button (navigates to role selection → auto-distributes roles to all devices)

#### [NEW] `app/game/multiplayer/join.tsx`
The **player's join** screen:
- Input field for room code (or IP address)
- Input field for player name
- "Join" button → connects via TCP and waits in lobby
- Shows "Waiting for leader to start..." state

#### [NEW] `app/game/multiplayer/player-role.tsx`
The **player's role reveal** screen:
- After the leader starts the game, each player's device shows their assigned role
- Same premium card design as the existing `assign.tsx` reveal
- Displays role name, faction, description, and image

---

### 3. Integration with Existing Flow

#### [MODIFY] `app/game/mode.tsx`
Add a **third game mode card**: "Multijoueur Local" with a `wifi` icon and coral-pink accent. Selecting it navigates to `multiplayer/host.tsx`.

#### [MODIFY] `types/index.ts`
- Add `'multiplayer'` to the `GameMode` type union
- Add multiplayer-specific types

---

### 4. Dependencies

| Package | Purpose |
|---------|---------|
| `react-native-tcp-socket` | TCP server + client on-device |
| `expo-network` | Get device's local IP address |

Both require `npx expo prebuild` (already set up).

---

## Verification Plan

### Automated
- `npx tsc --noEmit` — zero errors

### Manual Testing
1. Build on **two physical Android devices** (or 1 emulator + 1 device)
2. Device A creates hotspot → opens app → selects "Multijoueur Local" → lobby shows room code
3. Device B connects to hotspot WiFi → opens app → enters room code + name → appears in Device A's lobby
4. Device A selects roles → starts game → Device B shows its assigned role
5. Verify disconnection handling (player leaves, leader closes room)
