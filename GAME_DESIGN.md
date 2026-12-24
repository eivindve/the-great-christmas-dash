# The Great Christmas Dash — Game Design

## Vision
A fast, joyful, portrait-mode endless runner with detailed pixel-art styling, smooth movement, a growing reindeer herd, and a Christmas rescue mission.

## Player fantasy
Start as Rudolph, build a spectacular reindeer team, collect Christmas supplies, unlock Santa's sleigh, and gather presents for the big night.

## Core loop
1. Collect three carrots to feed Rudolph and start building the team.
2. Collect reindeer until the team has six, while collecting carrots to keep everyone fed.
3. Find the rare sleigh, then find Santa and collect five presents.
4. Reach the house and watch Santa deliver the presents down the chimney.
5. Finish the delivery quickly; the game records the best delivery time on the device.

## Visual direction
- Detailed 16-bit-inspired pixel art.
- Portrait iPhone layout.
- Rear-running adventure camera feel.
- Snowy night forest, distant mountains, stars and northern lights.
- Rudolph has a bright red nose and a festive scarf.
- Smooth movement, subtle parallax, snow particles and screen shake.

## Controls
- Touch: drag/swipe left or right to steer continuously.
- Desktop testing: arrow keys or A/D.
- The player is free-moving rather than locked to lanes.

## Pickups
- Carrot: adds to the food supply and +35 score.
- Reindeer: adds one herd member (up to six) and +100 score.
- Bell: +150 score.
- Rocket: temporary shield that protects against hazards and pauses food loss; +75 score.
- Sleigh: appears rarely after the herd reaches six.
- Santa: appears after the sleigh is found.
- Presents: appear after Santa joins; collect five to finish the delivery.

## Hazards
- Snowman or tree: lose one reindeer.
- A brief hit-protection window prevents an immediate chain of collisions.
- When food runs out, there is a short grace period before one reindeer is lost.

## Progression
One mission with sequential objectives. The running speed and spawn rate increase gradually over time. Collectibles unlock as the mission progresses. Target delivery time is under one minute for a skilled run and under two minutes for a casual run.

## Scoring and records
The game saves the best delivery time and best score locally on the device. The end screen shows time, score, presents, and biggest herd.

## Release approach
First release is a static web game/PWA hosted on GitHub Pages. It can be added to the iPhone Home Screen and cached for offline play after the first successful load. A later Capacitor wrapper can package the same game for native iOS distribution.
