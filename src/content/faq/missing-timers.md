---
question: "Certain timers don't seem to be showing up, even though other timers are working in the same fight. Why?"
group: Timers
order: 3
---

The most common reason for this to occur is that `AbilityActivated` events for NPCs will not appear in the logs until the local player (you) direct casts an ability on that NPC.

Any timers based on boss ability casts are susceptible to this issue. It is prevalent in multi-boss encounters and when the player is a healer that doesn't target the boss.

Other known issues include:

- Activity is not logged if the boss is in stealth
- Some instances have distance mechanics, such as being trapped in the Styrak nightmare, that interfere with event logging
