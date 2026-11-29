---
question: "Timers seem to be firing too early or too late or de-syncing. Why?"
group: Timers
order: 4
---

Boss ability casts and mechanics can be slightly delayed based on target changes, movement animations, and their ability priority order. For example, Propagator Core has around 5 abilities with the same priority value
that can be off-cooldown at the same time. In this case the next ability cast is randomly chosen.

Standard timers are not able to predict this. BARAS has an experimental Ability Queue feature that attempts to visualize the boss' ability cool downs and predict the next cast.
