# battle
Forge Master PvP matchup explorer for P3AK and PRIME

[Open Battle](https://noodleshopfm.github.io/battle/)

Choose a clan and member. Duel shows the selected member's results in either role. Rankings exclude self-duels. The heatmap includes self-duels and uses the same overall ranking for both axes.

The Dec 20, 2026 UTC arena snapshot uses 2,000 simulated fights per ordered pairing. Estimates can differ from live results. In rates.js each cell contains [attacker wins, draws]. Defender wins are the remainder. profiles.js contains the public Stats fields, localized names and capture times for the same snapshot. The clan timestamp uses its most recent capture, shown in the viewer’s local time. Power is reconstructed from the captured stats. Critical damage subtracts 20 percentage points from the displayed secondary stat. Attack range is a flat bonus. Keep raw captures and the engine private.
