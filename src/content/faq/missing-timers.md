---
question: "Why are some timers missing when others in the same fight work?"
group: Timers
order: 3
---

Usually because the game doesn't log an NPC's ability casts (`AbilityActivated` events) until you cast an ability directly on that NPC.

Any timer that's triggered by a boss's cast can be affected. It happens most in multi-boss fights, and to healers who never target the boss.

Other known causes:

- Nothing is logged while the boss is stealthed.
- Some mechanics separate you from the fight and interfere with logging, such as being trapped in Styrak's nightmare.
