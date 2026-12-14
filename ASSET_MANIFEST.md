# CITY SOLAR — Asset Manifest

All photographic assets below are sourced from Pexels under the Pexels License
(free for commercial use, no attribution required, modification allowed).
Attribution is recorded anyway as good practice. No watermarked or
unknown-license assets are used.

## Photography (src/assets/images/)

| File | Subject | Source URL | Creator | License |
| --- | --- | --- | --- | --- |
| hero_architectural_villa_*.jpg | Hillside home with rooftop array | https://www.pexels.com/photo/a-house-with-solar-panel-on-the-roof-12243093/ | Robert So | Pexels License |
| solution_residential_solar_*.jpg | Modern home, rooftop panel install | https://www.pexels.com/photo/modern-home-with-rooftop-solar-panels-29206495/ | Stefan de Vries | Pexels License |
| solution_commercial_solar_*.jpg | Drone shot, commercial rooftop array | https://www.pexels.com/photo/drone-shot-of-a-building-with-solar-panels-on-roof-4230062/ | Pexels contributor | Pexels License |
| solution_industrial_solar_*.jpg | Aerial industrial facility rooftops | https://www.pexels.com/photo/aerial-view-of-industrial-solar-panel-rooftops-29923357/ | Pexels contributor | Pexels License |
| journey_installation_craft_*.jpg | Two technicians installing panels | https://www.pexels.com/photo/solar-technician-installing-solar-panel-8853507/ | Los Muertos Crew | Pexels License |
| cta_twilight_architecture_*.jpg | Modern house with solar panels | https://www.pexels.com/photo/modern-house-with-solar-panels-20159469/ | Jakub Pabis | Pexels License |

## Video (public/videos/)

| File | Source | License |
| --- | --- | --- |
| solar-six-stage.mp4 | Generated for CITY SOLAR via Grok Imagine 1.5 (OpenBot credits, paid for by the site owner) | Site-owned |
| hero-solar-orbit.mp4 | "Aerial View of Solar Panels on Modern Building" — https://www.pexels.com/video/aerial-view-of-solar-panels-on-modern-building-34417959/ | Pexels License |
| hero-solar-orbit-540.mp4 | Phone cut (960x540) of the same clip | Pexels License |
| hero-solar-orbit-poster.jpg | First-frame poster from the same clip | Pexels License |

The hero clip was colour-graded toward the Solar Signal palette and re-encoded at
1080p CRF 31 (5.8 MB) with a 540p phone cut (1.6 MB). No audio track.

## 3D Models (public/models/, sources in 3d-source/)

The hardware viewer's panel, inverter and battery were modelled with
[Sculta](https://github.com/wrong-nebula/sculta) v0.4.7, a pure-Rust headless
B-rep/polyhedral modelling engine. Each part is watertight (WT=ok, NM=0) and
exported to glTF 2.0 with PBR materials. Regenerate with `npm run models`.

| File | Source script | Notes |
| --- | --- | --- |
| panel.glb | 3d-source/panel.sculta | 6x12 half-cut cell matrix, busbars, frame, junction box |
| inverter.glb | 3d-source/inverter.sculta | Beveled enclosure, control face, glass display, heatsink fins |
| battery.glb | 3d-source/battery.sculta | Three LFP modules, BMS head, charge bar, lifting handles |

The six-stage diorama and hero 3D scene remain original stylised Three.js work.
Free-model libraries were evaluated: Sketchfab and CGTrader downloads require
accounts and per-model license review; Poly Haven (CC0) carries no photovoltaic
equipment models.
