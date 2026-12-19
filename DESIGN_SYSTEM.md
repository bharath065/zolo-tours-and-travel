# Zolo tours & travels — Design System

## Art Direction
**Contemporary Indian Editorial Travel House.** An editorial travel journal paired with a calm, high-clarity booking workspace. Quiet authority, warm natural paper surfaces, deep forest ink, real destination photography, and disciplined cinematic moments (Hero, Earth Globe Portal, Footer) without AI-template gradients, neon glows, or cluttered card grids.

## Brand Identity
- **Full Lockup**: `Zolo tours & travels` (exact casing)
- **Visual Short Wordmark**: `ZOLO` paired with `tours & travels` descriptor
- **Logo Policy**: Text-based typographic lockup only until the client supplies an approved logo mark.
- **Internal Compatibility**: Legacy CSS custom-property names (`--saes-*`), storage keys (`saes-*`), and internal demo seed credentials are preserved untouched to avoid breaking persisted browser state.

## Palette & Contrast
| Role | Hex | Usage |
| --- | --- | --- |
| Warm Paper | `#F2EFE7` | Primary light canvas (listings, search, forms, journal, portals) |
| Soft White | `#FAF8F2` | Elevated surface panels, form inputs, reading surfaces |
| Deep Ink | `#172521` | Primary text on light; selective dark section canvas |
| Forest | `#263E36` | Secondary dark surface, sidebar shells, headings accent |
| Ocean Teal | `#315B60` | Cool geographic accent, flight/cruise/train cues, secondary links |
| Muted Terracotta | `#B66E50` (`#9E5A3E` text-safe) | Restrained focal accent, active markers, primary warm CTAs |
| Antique Brass | `#A58A58` (`#C7AE7D` on dark / `#745B32` on light) | Hairlines, editorial indices, compass/atlas details |
| Muted Ink | `#5C645D` (on light) / `#B4BCB4` (on dark) | Supporting copy, metadata, captions |
| Hairline Border | `rgba(23, 37, 33, 0.14)` / `rgba(242, 239, 231, 0.14)` | Architectural 1px dividers |

## Typography
- **Editorial Display (`font-serif`)**: `Fraunces` — headings, destination titles, journal headlines, pull quotes.
- **Poster Condensed (`font-poster`)**: `Oswald` — strictly reserved for oversized hero destination titles inspired by the editorial reference.
- **UI & Body (`font-sans`)**: `Plus Jakarta Sans` — navigation, forms, booking flows, dashboards, tables, body copy.
- **Technical & Numerals (`font-mono`)**: `IBM Plex Mono` — prices, durations, coordinates, PNR/booking references, forex values (`tabular-nums`).

## Surfaces & Materiality
- Light editorial pages alternate warm paper (`#F2EFE7`) with soft white (`#FAF8F2`) planes separated by 1px hairline rules instead of heavy drop shadows or floating neon cards.
- Radii stay crisp and architectural: `rounded-md` / `rounded-lg` / `rounded-xl` for cards, panels, and inputs; `rounded-full` reserved for destination chips, status tags, and circular icon buttons; `rounded-[2rem]` reserved for the Earth Globe portal frame.
- Subtle fixed paper-grain texture (`pointer-events-none`) at low opacity for print warmth on editorial surfaces.

## Motion Choreography
- One motion engine per component tree: CSS transitions for hover/press/focus, Framer Motion for subtle reveals and route transitions, Three.js strictly inside `InteractiveGlobe`, GSAP not mixed with Framer Motion on the same subtree.
- Strong ease-out (`cubic-bezier(0.23, 1, 0.32, 1)`) for entrances; drawer curve (`cubic-bezier(0.32, 0.72, 0, 1)`) for overlays; 120–260ms for UI state transitions.
- Full `prefers-reduced-motion` support across CSS, Framer Motion, hero slides, and the Earth globe focus sequence.

## Interactive Earth Globe
- Uses the self-hosted **NASA Earth 3D Model (Resource ID 2393)** (`public/models/earth-nasa-2393/earth.glb`, 12.32 MB glTF 2.0 binary with embedded 4096×3072 diffuse and normal textures) loaded lazily via Three.js `GLTFLoader`. No stylized procedural Earth substitute, planets, moons, or space fiction.
- Required attribution displayed below the globe selector: NASA Solar System Exploration — Earth 3D Model (Resource 2393); no endorsement by NASA is implied.
- Surface coordinates are calibrated directly against the GLB's cubemap vertex/texture layout (Prime Meridian 0° → `-Z`, 90°E → `-X`, North → `+Y`, oblate Y ratio derived from the loaded bounding box).
- Unified `focusDestination(dest)` transition used by both 3D marker clicks and DOM chip/search controls:
  1. Validate coordinates, pause auto-rotation, and cancel any in-flight transition cleanly.
  2. Pulse departing location briefly.
  3. Pull camera back to a wide Earth view.
  4. Rotate along the shortest spherical path using `Quaternion.slerpQuaternions` (no ±180° flip or gimbal lock).
  5. Render a temporary curved transfer arc between the previous and next destinations while keeping the Chennai-origin route context highlighted.
  6. Ease camera back in to focus distance and highlight the arriving marker.
  7. Keep selected panel, dynamic projected label, chip state, route context, live-region announcement, and destination link synchronized.
  8. Resume auto-rotation after an idle settle unless manually paused.
- Total sequence duration: ~2.15s (direct orientation update under `prefers-reduced-motion`).
