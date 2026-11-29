---
question: "Why do some timers fire early, late or drift out of sync?"
group: Timers
order: 4
---

Boss casts can shift slightly depending on target swaps, movement animations and the boss's ability priorities. For example, Propagator Core has about five abilities with the same priority that can come off cooldown at the same time, and the game picks the next cast at random.

Regular timers can't predict that. BARAS has an experimental Ability Queue overlay that shows the boss's cooldowns and tries to predict the next cast.
