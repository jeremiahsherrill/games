# Zombie Game: co-op multiplayer plan

Status: planned, not started (written December 25, 2026).

## Goal
Basic co-op for up to 4 friends, joined with an invite code. No paid server.
Single player keeps working exactly as it does now.

## How it works
- One player clicks **Host**. Their browser runs the whole game (the Blood code).
- Friends open the same `zombie_game.html`, click **Join** and type the code.
- Friends send only their controls (move, aim, fire). The host sends back what to draw.
- Connections use WebRTC, directly between each friend and the host.
- A free introduction service (PeerJS is the first candidate) sets up the connection.

## Game rules
| Topic | Rule |
|---|---|
| Players | 1 to 4, each with a colour, health, weapon and ammo |
| Zombies | Chase whichever living player is closest by path |
| Pickups | First player to touch one gets it |
| Downed players | A teammate stands next to them for a few seconds to revive |
| Game over | Everyone is down |
| Win | The whole horde is dead |
| Horde size | Host chooses in Settings; suggest more for more players |
| Pause | Only the host can pause |

## Chat
- A small box in a lower corner of the lobby and game screens.
- Press Enter to type, Enter again to send, Esc to close.
- While typing, movement and shooting keys do nothing, and Esc does not pause.
- Messages show the player's colour and name, and fade out during play.
- The host passes each message on to everyone, over the same connection.
- Messages are short (about 200 characters), shown as plain text only, not saved.
- Text chat only, no voice.

## Build steps
Each step should be playable and tested before the next.

1. **Four players in Blood.** Turn the single player slots into a list of players.
   Path search starts from all living players. Bites, shots, pickups and
   revives work per player. Add tests. Try it offline with idle dummy players.
2. **Drawing and HUD.** Player colours, teammate health, off-screen arrows to
   teammates, camera follows your own character.
3. **Lobby screens.** Host, Join, name and code entry, player list, Start.
4. **Networking with 2 players.** Send controls up and game state down,
   about 20 times a second. Smooth movement between updates. Add chat.
5. **Grow to 4 players** and measure the host's upload.
6. **Polish.** Friend disconnects or rejoins, host leaves, version mismatch.

## Keeping the data small
- Today each zombie is 16 bytes. Pack it into about 5 (position and direction).
- At 2,000 zombies and 20 updates a second, that is about 1.6 Mbps of host
  upload per friend (estimate, not measured).
- If that is too much, send each friend only the zombies near them.
- Send kills, pickups and explosions as small separate events.

## Risks
- Some networks block direct connections. Test early with a real friend.
  Fallbacks: play on the same Wi-Fi, or add a relay service.
- The free introduction service is outside our control.
- The game ends if the host closes the tab. A hidden host tab also slows down.
- Host from the faster internet connection.
- Blood is pre-alpha; an update could break the build. We built with 0.0.23.

## Questions for next time
- Can teammates hurt each other?
- Should a player who dies for good be able to watch?
- Is 4 the firm limit?
