# Noodle Dojo: Pucca vs Garu

A small, dependency-free browser fighting game. Play solo against a simple CPU or locally with a second player.

## Play

Open `index.html` in a modern browser. No install or build step is needed.

| Pucca | Garu |
| --- | --- |
| `A` / `D` move | `←` / `→` move |
| `W` jump | `↑` jump |
| `F` noodle strike | `/` ninja strike |

First to three round wins takes the match. You can also open the page on one device and pass the keyboard back and forth.

## Files

- `index.html` — page and game layout
- `style.css` — responsive styling and character illustrations
- `game.js` — controls, rounds, health, CPU and scoring

## Azure landing-zone deployment

This is a static site and can be hosted using the landing zone's approved static-web hosting pattern. Before deployment, confirm the existing landing-zone module/pattern, selected subscription and region, DNS/domain requirements, and required security and cost controls. Do not apply infrastructure changes without a reviewed change and explicit apply approval.

Pucca and Garu are copyrighted characters. This project is a non-commercial fan-made prototype and is not affiliated with or endorsed by the rights holders. Replace the names and illustrations or obtain permission before public commercial use.

## GitHub Pages

The Pages source is GitHub Actions. Pull requests run the browser test and
package the public files. A push to main repeats those checks and publishes
that run's artifact to https://erritum-poc-ai.github.io/noodle-dojo-pucca-garu/.
Only the deployment job receives Pages write and OIDC permissions.

Run the checks locally from `.github/tests` with Node 26 and Chrome installed.

```sh
npm ci --ignore-scripts
npm audit
npm test
```

Set `CHROMIUM_PATH` if Chrome is outside `/usr/bin/google-chrome`.
