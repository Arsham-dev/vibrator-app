# Velvet

A remote vibration app built with Expo. One person takes control, the other lets go: the controller sets the intensity, rhythm and duration, and the receiver's phone vibrates in real time.

This repository is the mobile app only. The realtime server lives in its own project; the [protocol](#protocol) it has to speak is documented below. The app needs a server to pair two phones: without one it never connects to anyone.

## Getting started

```bash
npm install
npx expo start
```

Open the app in Expo Go by scanning the QR code: with the Camera app on iOS, or from inside Expo Go on Android. Every native module the app uses ships with Expo Go, so no development build is needed. Vibration only works on a real phone; simulators and emulators stay silent.

### Connecting to a server

Copy `.env.example` to `.env.local` and set the WebSocket URL:

```bash
EXPO_PUBLIC_LINK_URL=wss://your-server.example.com
```

The address can also be written with `https://` (or `http://`): the app turns it into `wss://` (or `ws://`), since it is the same server either way. Restart `npx expo start` and reload the app. Settings → Connection shows "Live server" once the URL is picked up. The value is compiled into the app bundle, so it is public: never put a secret in it. `.env.local` is gitignored.

Without a URL the app does not pair at all: the home screen shows "No server configured", and Let go and Take control both stop with an error. There is no virtual partner, so nothing connects or vibrates unless a real person joins with your code.

### Building with EAS

EAS Build does not upload gitignored files, so `.env.local` never reaches a cloud build. Store the URL as an EAS environment variable instead, once for each environment that `eas.json` uses:

```bash
npx eas-cli@latest env:set --name EXPO_PUBLIC_LINK_URL --value wss://your-server.example.com --environment development --visibility plaintext
npx eas-cli@latest env:set --name EXPO_PUBLIC_LINK_URL --value wss://your-server.example.com --environment preview --visibility plaintext
npx eas-cli@latest env:set --name EXPO_PUBLIC_LINK_URL --value wss://your-server.example.com --environment production --visibility plaintext
```

Each build profile in `eas.json` names its `environment`, and the build picks the variable up from there. For over-the-air updates, pass the environment too: `npx eas-cli@latest update --environment production`.

## Scripts

| Command                           | What it does                                     |
| --------------------------------- | ------------------------------------------------ |
| `npm start`                       | Start the Expo dev server                        |
| `npm run ios` / `npm run android` | Start and open in a simulator or emulator        |
| `npm run typecheck`               | Type-check with TypeScript (strict)              |
| `npm run lint`                    | Lint with ESLint                                 |
| `npm run format`                  | Format everything with Prettier                  |
| `npm test`                        | Run the Jest unit tests                          |
| `npm run verify`                  | Type-check, lint, format check and tests, in one |

## How it works

The **receiver** opens a room and shares a six-digit code. The share message includes a link that opens the join screen with the code filled in and connects straight away. The **controller** joins with the code and gets the console: an intensity dial from 0 to 100%, six rhythms, and a duration from 5 seconds to 5 minutes. Turning the dial or switching the rhythm during a session reaches the partner live.

Built-in safeguards:

- The receiver can stop at any moment, and the controller is told.
- Vibration stops when either side leaves, when the connection drops, or when the receiver's app goes to the background.
- Every session has an end time, capped at 10 minutes, which the receiver's phone enforces on its own.
- The receiver's screen stays awake while the room is open.
- Every message from the network is validated against the protocol, and anything malformed is dropped.

### Rhythms

Each rhythm is a pure function of time, `envelope(pattern, elapsedMs)` in `src/haptics/patterns.ts`, scaled by the intensity. The same function drives the vibration and the animations on both phones, so what the controller sees is what the receiver feels.

| Rhythm    | Cycle | Shape                                      |
| --------- | ----- | ------------------------------------------ |
| Steady    |       | Constant                                   |
| Pulse     | 0.7 s | Even on/off beats                          |
| Wave      | 2.8 s | A smooth swell between 12% and 100%        |
| Heartbeat | 1.1 s | A strong beat, a softer echo, then a pause |
| Tease     | 4.8 s | Irregular bursts of varying strength       |
| Surge     | 6 s   | Builds from 15% to full, then drops        |

### Haptics

Neither React Native's `Vibration` API nor `expo-haptics` can set the motor's strength, so each platform approximates it:

- **Android** turns one cycle of the rhythm into a pulse-width-modulated pattern of 50 ms frames, where stronger means a longer "on" slice per frame, and loops it with `Vibration.vibrate(pattern, true)`.
- **iOS** fires Taptic Engine impacts from `expo-haptics` on a 40 ms clock. Stronger levels fire more often and with heavier impacts. It feels like a fine buzz rather than a motor's rumble, and peaks lower than Android. Continuous Core Haptics playback would give real strength control, but it needs a native module and a development build.
- On both, any level above zero is lifted to at least 18% so it stays noticeable.

Vibration only runs while the receiver has the app open in the foreground.

## Protocol

The app talks to the server over a single WebSocket. Every frame is a JSON text message with a `type`. The server pairs two phones by code and relays messages between them; it never needs to understand the playback messages inside a relay. The source of truth is `src/link/protocol.ts`, where every message has a zod schema.

### Client → server

| `type`  | Fields            | Sent when                      |
| ------- | ----------------- | ------------------------------ |
| `host`  | `profile`         | The receiver opens a room      |
| `join`  | `code`, `profile` | The controller enters a code   |
| `relay` | `message`         | A peer message for the partner |
| `leave` |                   | Either side leaves             |

### Server → client

| `type`           | Fields    | Send it                                                    |
| ---------------- | --------- | ---------------------------------------------------------- |
| `hosted`         | `code`    | To the host, in reply to `host`                            |
| `joined`         | `partner` | To the joiner, in reply to `join`, with the host's profile |
| `partner-joined` | `partner` | To the host when someone joins, with the joiner's profile  |
| `partner-left`   |           | To the other side when one side leaves or disconnects      |
| `relay`          | `message` | To the partner, with the message unchanged                 |
| `error`          | `reason`  | In reply to a `host` or `join` that fails                  |

### Peer messages

These travel inside `relay` frames.

| `type`            | Fields                                             | Direction             |
| ----------------- | -------------------------------------------------- | --------------------- |
| `playback.start`  | `playback: { id, pattern, intensity, durationMs }` | Controller → receiver |
| `playback.update` | `id`, `pattern`, `intensity`                       | Controller → receiver |
| `playback.stop`   | `id`                                               | Controller → receiver |
| `playback.ended`  | `id`, `reason`                                     | Receiver → controller |

### Values

- `profile`: `{ "name": string }`. A name is at most 24 characters and may be empty.
- `code`: six digits, as a string.
- `id`: a string of 1 to 64 characters, chosen by the controller for each session.
- `pattern`: `steady`, `pulse`, `wave`, `heartbeat`, `tease` or `surge`.
- `intensity`: an integer from 0 to 100.
- `durationMs`: a positive integer, at most 600000 (10 minutes).
- `reason` in `error`: `room-not-found`, `room-full` or `invalid-request`.
- `reason` in `playback.ended`: `completed` (time ran out), `stopped` (the receiver tapped Stop) or `interrupted` (the receiver's app went to the background).

Two example frames from the controller:

```json
{ "type": "join", "code": "740466", "profile": { "name": "Sam" } }
```

```json
{
  "type": "relay",
  "message": {
    "type": "playback.start",
    "playback": { "id": "mjb0x8k2q7d4tf", "pattern": "wave", "intensity": 60, "durationMs": 30000 }
  }
}
```

### A session, step by step

1. The receiver sends `host`, and the server replies `hosted` with a new code.
2. The controller sends `join` with that code. The server replies `joined` to the controller and sends `partner-joined` to the receiver.
3. The controller relays `playback.start`, and the receiver starts vibrating.
4. While it runs, the controller relays `playback.update` whenever the dial or the rhythm changes (at most one every 120 ms), or `playback.stop` to end it early. A new `playback.start` replaces the running session.
5. When a session ends on the receiver's side, the receiver relays `playback.ended`. A `playback.stop` from the controller gets no reply.
6. When either side sends `leave` or disconnects, the server sends `partner-left` to the other.

### What the server must do

- Generate random six-digit codes, unique among open rooms.
- Let one controller into a room at a time. Answer any other `join` with `room-full`, an unknown code with `room-not-found`, and a malformed `host` or `join` with `invalid-request`.
- When the controller leaves, keep the room open with the same code: the receiver goes back to waiting and can be joined again.
- When the receiver leaves, close the room.
- Treat a dropped socket exactly like `leave`.
- Drop `relay` frames from a room that has no partner.
- Reply to `host` and `join` within 8 seconds; the app gives up after that.
- Rate-limit `join` attempts. Six digits is only a million codes, so an unthrottled server can be brute-forced.
- Serve over `wss://` in production.

The app opens a fresh socket for each `host` or `join` and closes it on `leave`, so one socket is one seat in one room.

## Project structure

```
src/
├── app/          Routes (Expo Router); each file re-exports a feature screen
├── features/
│   ├── home/     Role selection
│   ├── control/  Join flow and the console: dial, rhythms, durations
│   ├── receive/  Room, code sharing and playback
│   └── settings/ Name, language and connection info, saved on the device
├── haptics/      Rhythm envelopes and the Android and iOS drivers
├── link/         Protocol, WebSocket client, connection state
├── i18n/         i18next setup, language registry and translations
├── theme/        Colors, typography, spacing and motion
├── ui/           Shared components
└── lib/          Small utilities
```

State lives in small zustand stores: `useLink` for the connection, `useControl` for the console, `usePlayback` for the receiver, and `useSettings`, which is saved on the device. To change the transport, implement `LinkClient` from `src/link/link-client.ts` and choose it in `src/link/client.ts`.

## Languages

Every string the user sees is in `src/i18n/locales/en.json`. To add a language, for example German:

1. Copy `en.json` to `de.json` and translate the values.
2. Register it in `src/i18n/languages.ts`:

   ```ts
   import de from './locales/de.json';

   export const languages = {
     en: { name: 'English', translation: en },
     de: { name: 'Deutsch', translation: de },
   } satisfies Record<string, LanguageDefinition>;
   ```

The new language then shows up in Settings, and it is picked automatically when it matches the phone's language. Translation keys are typed: a key missing from `de.json`, or a typo in `t('…')`, fails `npm run typecheck`. Right-to-left languages would also need the layout mirrored with `I18nManager`, which is not set up yet.

## Renaming

"Velvet" is a working name. Change it in `app.json` (`name`, `slug`, and `scheme` for links into the app) and in `common.appName` in each translation file. The icons and splash image in `assets/` are still Expo's defaults.
