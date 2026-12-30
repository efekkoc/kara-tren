<div align="center">

# 🚂 Kara Tren

**The last train. The last passengers. No stopping until the harbour.**

<sub>🇹🇷 Son tren. Son yolcular. Limana kadar durmak yok. Hareket halindeki trende geçen yandan görünüşlü zombi oyunu.</sub>

<p>
<img src="https://img.shields.io/badge/JavaScript-no%20build%20step-F7DF1E?style=for-the-badge" alt="JavaScript no%20build%20step" />
<img src="https://img.shields.io/badge/Three.js-2.5D-000000?style=for-the-badge&logo=three.js&logoColor=white" alt="Three.js 2.5D" />
<img src="https://img.shields.io/badge/Canvas-2D-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="Canvas 2D" />
<img src="https://img.shields.io/badge/Language-Turkish-18181B?style=for-the-badge" alt="Language Turkish" />
</p>

<img src="docs/screenshots/biomes.jpg" width="100%" alt="Fighting on the roof in four chapters" />

</div>

## The game
A side-scrolling zombie shooter on a moving train. Fight on the roof, inside the wagons and under them. Keep the boiler fed, duck before tunnels, and uncouple a wagon when it is lost. Spend scrap in the workshop between runs.

## Screens
<table><tr>
<td align="center" width="33%"><img src="docs/screenshots/horde.jpg" width="100%" alt="The horde" /><br /><sub><b>The horde</b></sub></td>
<td align="center" width="33%"><img src="docs/screenshots/workshop.jpg" width="100%" alt="Workshop" /><br /><sub><b>Workshop</b></sub></td>
<td align="center" width="33%"><img src="docs/screenshots/map.jpg" width="100%" alt="Chapters" /><br /><sub><b>Chapters</b></sub></td>
</tr></table>

### The 2D version
The game started as pure 2D canvas art. That version is still here and playable in `2d/`.
<table><tr>
<td align="center" width="50%"><img src="docs/screenshots/2d-title.jpg" width="100%" alt="2D title" /><br /><sub><b>2D title</b></sub></td>
<td align="center" width="50%"><img src="docs/screenshots/2d-run.jpg" width="100%" alt="2D run" /><br /><sub><b>2D run</b></sub></td>
</tr></table>

## Highlights
- **5 chapters:** dead city, black forest, iron pass, swamp and the harbour road.
- **7 weapons**, plus a roof turret, kicks and TNT.
- **9 zombie types** and a boss, the Rail Butcher.
- Ragdolls, headshots and lost limbs. Contains stylised blood.
- Upgrades for the character, weapons and train, saved in the browser.

## Play it
```bash
python3 -m http.server 8347
```
Open `http://localhost:8347` for the main game or `http://localhost:8347/2d/` for the 2D version.

| Key | Action | Key | Action |
|---|---|---|---|
| `A` `D` | Walk | `Space` | Jump |
| `W` `S` | Roof / inside / under | `E` | Use, uncouple |
| Left click | Fire | Right click, `F` | Kick |
| `1`-`7`, `Q` | Weapon | `R` / `G` | Reload / TNT |

## Credits
Characters: Microsoft Rocketbox (MIT). Weapons and roadside objects: Post Apocalypse Pack by Quaternius (CC0). Three.js (MIT). Licence texts are in `model/` and `lib/`.
