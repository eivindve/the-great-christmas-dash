# The Great Christmas Dash — Game Design

## Vision
A fast, joyful, portrait-mode endless runner with detailed pixel-art styling, smooth movement, a growing reindeer herd, and a Christmas rescue mission.

## Player fantasy
Start as Rudolph, build a spectacular reindeer team, collect Christmas supplies, unlock Santa's sleigh, and gather presents for the big night.

## Core loop
1. Swipe left and right to move freely across the snowy path.
2. Collect carrots for points, reindeer to grow the herd, bells for bonus points, rockets for a speed boost, and later sleigh/Santa/presents.
3. Dodge snowmen and Christmas trees.
4. Collisions remove reindeer. The run ends when the herd reaches zero.
5. Travel as far as possible and beat the local high score.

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
- Carrot: +35 score.
- Reindeer: adds one herd member and +100 score.
- Bell: +150 score.
- Rocket: temporary speed boost and +75 score.
- Sleigh: appears after the herd reaches 6.
- Santa: appears after the herd reaches 12.
- Presents: appear after the herd reaches 18; +300 score per present.

## Hazards
- Snowman: lose one reindeer.
- Tree: lose up to three reindeer.
- A brief hit-protection window prevents an immediate chain of collisions.

## Progression
One continuous run. Speed increases over time. Collectibles and new visual beats are unlocked as the herd grows.

## Scoring and records
The game saves the best score locally on the device. The end screen shows score, distance, gifts, and biggest herd.

## Release approach
First release is a static web game/PWA hosted on GitHub Pages. It can be added to the iPhone Home Screen and cached for offline play after the first successful load. A later Capacitor wrapper can package the same game for native iOS distribution.
