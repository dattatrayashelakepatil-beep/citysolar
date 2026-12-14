# CITY SOLAR — Solar Signal Design System

CITY SOLAR is positioned as an architectural solar engineering brand: **The intelligence of energy.**
The visual language is editorial, technical and restrained. It must read as one designed identity,
not a collection of reference-derived sections.

## Reference principles applied

| Benchmark | Principle translated into CITY SOLAR |
| --- | --- |
| Energy Ports | Solar-specific 3D storytelling and product exploration |
| Pacific Energy | Engineering systems explained through interactive technical visuals |
| Tesla Energy | Premium product hierarchy and quiet, conversion-focused navigation |
| Fluence | Clear technical information architecture for hardware |
| Vestas | Large-scale visual storytelling and numerical credibility |
| Ørsted | Editorial composition and environmental responsibility without generic green design |
| Electricity Maps | Data-led presentation and information hierarchy |
| Octopus Energy | Plain-language service explanation and low-friction enquiry flow |

References are quality benchmarks only. No layout, palette or asset is copied.

## Colour tokens (Solar Signal)

| Token | Hex | Use |
| --- | --- | --- |
| Midnight Blue | `#14263A` | Type, navigation, technical surfaces |
| Midnight Deep | `#0D1B2A` | 3D stages, footer depth |
| Porcelain | `#F5F3ED` | Editorial page fields |
| Signal Orange | `#F0643B` | Primary CTAs, active states, energy accents |
| Voltage Yellow | `#F3C969` | Sunlight, generation, stored energy |
| Steel Grey | `#D7DFE5` | Dividers, secondary surfaces |
| Slate | `#536373` | Secondary text and technical labels |
| Pure White | `#FFFFFF` | Contrast type on dark surfaces |

Colour is allocated deliberately: porcelain and white carry most of the page, midnight blue carries
structure, and orange/yellow are reserved for action and energy flow.

## Typography

- **Space Grotesk** — display headings, oversized editorial statements.
- **Inter** — body copy and interface text.
- **IBM Plex Mono** — technical labels, units, stage indices and numerical readouts.

Type scale is fluid (`clamp()`), with balanced line lengths and tabular numerals for data.

## Layout rhythm

Sections alternate deliberately rather than repeating one card grid:

1. Cinematic drone-video hero with editorial type field.
2. Slim credibility register.
3. Asymmetric sector selector with large architectural image.
4. Dark interactive six-stage system architecture.
5. Hardware studio with 3D product viewer and specification table.
6. Installation journey with vertical editorial steps.
7. Feature project composition plus compact project index.
8. Interactive assessment application.
9. Engineering standards as numbered ledger.
10. Customer-experience carousel.
11. FAQ accordion.
12. Consultation CTA and structured footer.

## 3D and motion

- Hero: full-bleed muted drone orbit over a real rooftop photovoltaic array (Pexels License), colour-graded
  toward Solar Signal, with a gentle scroll parallax. A 540p cut loads on phones; playback pauses off-screen
  and in hidden tabs. The interactive 3D microgrid remains the fallback for reduced-motion users or failed loads.
- Six-stage circuit: one scroll source drives everything. The grid pins below the header once it fully fits the
  viewport (including the phone quote bar), the all-intra video scrubs in both directions, and the readout,
  progress bar and stage rail follow the same progress value. Selecting a stage scrolls to that exact point
  instead of freezing the sync. The 3D diorama remains the fallback.
- Hardware studio: panel, inverter and battery GLBs modelled in Sculta (`3d-source/*.sculta`, `npm run models`),
  loaded over an instant procedural fallback and drag-rotated on demand.
- Reduced-motion users receive static fallbacks. Software WebGL receives lower-cost rendering.

## Data integrity

Company figures, testimonials, contact details and product SKUs are not invented. Placeholder slots
are labelled as pending verification in `src/config/company.ts` and remain visibly marked until
verified records are supplied.
