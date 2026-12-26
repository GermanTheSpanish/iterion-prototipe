# MONOID — Mod Catalogue

Verified against the runtime registry in `mods.js`: **20 Market Mods + 3 consumables**. This file describes only what exists in gameplay. Earlier drafts listed proposed Mods (TERMINAL, GATE, FAN, FRAME, TWIN, SEQUENCE, COMPLEMENT, MIRROR, CROWN, FRONTIER, RELAY, COUPLER, RESONATOR, FORGE) that were never registered; they are not Market offers and are removed from this catalogue.

## Market cadence

A Market opens every 3 rounds (after R3, R6, R9, R12 in the 15-round standard run) and keeps opening every 3 rounds through Endless/Infinite/Ouroboros. One purchase per Market. Endgame sets such as ZERO PORT → QUANTUM PORT are built across many Markets, mainly in Endless.

## Counting ×N

"Counts ×N" means the tile number is used N times: if it adds, it adds N times as much; if it multiplies, it multiplies N times as hard. ×3 on a ×2 is ×6; ×3 on a +2 is only +6.

## Market Mods

| Mod | Code | Access | Card text |
| --- | --- | --- | --- |
| DOUBLE DOUBLE | DD | starter | This Double scores twice the first time the signal passes each Move. |
| COLLECTOR | CL | discovery | Route through 10+ different tiles and every coloured line on the route pays, not just the highest. |
| ZERO PORT | Z1 | starter | Link two tiles with a zero. The signal teleports between them instead of bouncing back. |
| QUANTUM PORT | Q1 | discovery | Endgame network: five ports clone the signal at full strength, by chance. |
| PARITY EXCHANGE | PX | discovery | On this tile the rule flips: odd numbers add, even numbers multiply. |
| CORNER | CR | starter | Exactly two neighbours, at a right angle: this tile’s number counts ×3. |
| CONVEYOR | CV | starter | In a straight line of 3–4 tiles its number counts ×2; five or more, ×3. |
| OVERLOAD | OV | starter | Its number counts once per neighbour, up to ×4. Surround it. |
| TRIPLE DOUBLE | TD | discovery | Complete the cross and the signal splits out of all three other sides, once per Move. |
| DOUBLE ECHO | DE | starter | First pass sends a second signal down the same route. You score both. |
| RECALL | RC | discovery | Once per Stage, from the tile’s panel: take it back and gain +1 Move. |
| PAIR (retired from offers; installed copies keep working) | PR | discovery | Locked side by side with a parallel neighbour: both numbers count ×2. |
| BRIDGE | BR | discovery | While this tile is the only link between two parts of the machine, its number counts ×2. |
| PIVOT | PV | discovery | Once per Round, from the tile’s panel: swing it around one end to a new legal position. |
| BROKER | BO | discovery | Arm it before a Market. Leave without buying a Mod and bank −2c off your next Mod. |
| HINGE | HG | discovery | First pass each Move, this tile swings to its mirror position and stays there. |
| BANK | BK | starter | Start a Move holding 10+ coins: counts ×2. Holding 20+: ×3. |
| FOUNDATION | FD | discovery | Pays you at every later Market: +1c, then +2c, then +3c, then +3c each time. |
| KNOT | KN | discovery | Part of two separate loops: its number counts ×4. |
| MINT | MT | starter | First time the signal scores through this tile each round: +1 coin. |

## Consumables

| Item | Card text |
| --- | --- |
| +1 MOVE | Keep one extra placement for when you need it. |
| REROLL | Keep one full-hand reroll for when the hand is dead. |
| UNDO | Keep one undo. Take back your last placement and its result. |

## Rules

- One physical tile holds at most one Tile Mod; identical printed dominoes remain distinct instances with persistent IDs.
- Topology Mods (CORNER, CONVEYOR, OVERLOAD, BRIDGE, KNOT, and retired PAIR) are lost permanently if their shape breaks; the Market card says so before purchase.
- PAIR is retired from Market offers as redundant with OVERLOAD; existing saves keep an installed PAIR working, and its collection slot remains for profile compatibility.
- DOUBLE DOUBLE costs 5c as the entry Double Mod; DOUBLE ECHO (10c) repeats the whole downstream route.
- RECALL no longer clears the pending Undo frame.
- Exact rules live in `mods.js` (`rulesDescription`); player guidance, examples and warnings live in `mod-guidance.js`.
