# GitHub Profile Beautifier

The generator behind [my GitHub profile](https://github.com/MysticLin). Four pixel animations play through the same 17 weeks of public commits.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MysticLin/MysticLin/main/assets/snake-night.svg">
  <img src="https://raw.githubusercontent.com/MysticLin/MysticLin/main/assets/snake.svg" width="390" alt="Snake following days with commits">
</picture>
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/MysticLin/MysticLin/main/assets/blocks-night.svg">
  <img src="https://raw.githubusercontent.com/MysticLin/MysticLin/main/assets/blocks.svg" width="390" alt="Blocks falling into the calendar">
</picture>

Each cell is one day. Snake visits active days, bricks break on impact, blocks clear a week when all seven days have commits, and a tiny ship flies through the gaps.

The save slot links to the latest public commit. A seven-day streak earns the crown. More than ten commits in one day unlocks the chest. The cat sleeps on quiet days, walks after the first commit and jumps after five.

## Local preview

Run this from the project root with Node.js 24 and an authenticated GitHub CLI.

```sh
node src/refresh.mjs
```

Open `src/MysticLin-demo.html` to switch seasons, replay the cat's day and inspect the calendar. The generated README and SVGs are in `src/profile-ready/`. To rebuild from a previous local snapshot, run `node src/build.mjs`.

## Source

- [Calendar and animation paths](src/calendar.mjs)
- [Seasonal sprites, achievements and cat](src/progress.mjs)
- [Project list](src/build.mjs) and [pixel frames](src/frames.mjs)
- [README export](src/profile-pack.mjs)

The generator reads GitHub's commit contributions, filters out private repositories and uses Asia/Shanghai for the current day. The browser preview includes controls that are omitted from the profile README.

Icons from [Devicon](https://github.com/devicons/devicon) and [HackerNoon](https://github.com/hackernoon/pixel-icon-library) are bundled with their [Devicon](src/assets/devicon/LICENSE.txt) and [HackerNoon](src/assets/icons/LICENSE.txt) licenses.
