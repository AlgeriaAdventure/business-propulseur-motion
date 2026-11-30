# Business Propulseur — Motion Design Studio

**MAKE YOUR BRAND MOVE.** Studio de production publicitaire en motion design (Remotion 4.0.548 · React 19 · TypeScript · Three.js · FFmpeg).

Livrable standard : **MP4 H.264 + AAC · 1920 × 1080 · 60 FPS · 15 s · 900 frames**.

## Démarrage

```bash
npm ci            # installation exacte (versions verrouillées)
npm run check     # diagnostic environnement (n'installe rien)
npm run render    # production complète du Showreel → renders/
```

| Commande | Rôle |
|---|---|
| `npm run check` | Vérifie Node ≥ 22, FFmpeg/libx264, Chromium, version Remotion, polices, logo, disque |
| `npm run studio` | Prévisualisation interactive Remotion Studio |
| `npm run audio [-- <Id>]` | Synthèse du sound design + mixage FFmpeg (−14 LUFS, durée exacte 15 s) |
| `npm run sheet [-- <Id>]` | Planche de contrôle des 30 temps forts → `previews/<Id>.sheet.jpg` |
| `npm run render [-- <Id>]` | check → audio → rendu → **vérification ffprobe** → rapport JSON |
| `npm run verify -- <mp4>` | Contrôle qualité d'un fichier (frames comptées réellement) |
| `npm run deliver -- <mp4>` | Publie MP4 + rapport + planche en GitHub Release (hors historique Git) |

Composition par défaut : `Showreel`. Composition de validation technique : `PipelineCheck`.

## Architecture

```
src/
  index.ts · Root.tsx        enregistrement des compositions
  brand/                     tokens (couleurs, typo, safe areas), polices, registre des assets officiels
  lib/                       contraintes vidéo, courbes d'easing, helpers de mouvement
  components/                éléments réutilisables (KineticText, VelocityBlur, BrandSweep, GradientField, Grain, BrandLogo…)
  scenes/                    scènes individuelles du storyboard (_lab/ = tests techniques)
  audio/                     feuille de mixage (cues.json) + composant Soundtrack
  keymoments.json            30 temps forts par composition (planche de contrôle)
public/
  assets/                    logo officiel, images, ressources fournies
  fonts/                     Inter / Inter Display (woff2, OFL) — aucune dépendance réseau
  audio/music/               musiques sous licence (si fournies)
scripts/                     pipeline Node (check, audio, sheet, render, verify, deliver)
renders/                     exports MP4 (non versionnés)
previews/                    planches de contrôle (seules les *.sheet.jpg sont versionnées)
```

## Palette

| Bleu électrique | Turquoise | Corail | Bleu profond | Blanc cassé |
|---|---|---|---|---|
| `#246BFD` | `#18C8B8` | `#FF685D` | `#10233D` | `#F5F7FA` |

## Règles de production

- **Logo** : uniquement le logo officiel déposé dans `public/assets/` et déclaré dans `src/brand/assets.ts`. Jamais de logo inventé ou redessiné — sans fichier, `<BrandLogo>` ne rend rien.
- **Motion blur sélectif** (`<VelocityBlur>`) : flou directionnel calculé sur la vitesse réelle de chaque élément (obturateur 180°), **un seul rendu par frame**, désactivé sous 0,25 px. Le multi-échantillonnage (`<SampledMotionBlur>`) est réservé aux plans qui le justifient.
- **Performances CPU (pas de GPU)** : privilégier gradients, transforms et SVG ; limiter les `filter: blur()` plein écran. Three.js rendu en WebGL logiciel (SwiftShader) uniquement sur les séquences 3D.
- **Audio** : sound design synthétisé de façon déterministe (aucun droit tiers). Musique uniquement si fichier licencié fourni.
- **Vérification** : un rendu n'est déclaré terminé qu'après contrôle ffprobe conforme (`*.report.json`).
- **Environnement cloud éphémère** : livrer chaque rendu final (`npm run deliver` ou envoi direct) avant la fin de session. Aucun MP4 dans l'historique Git.

## Repères de performance (4 vCPU, sans GPU)

Rendu 15 s / 900 frames : ≈ 2 min 30 à 6 min selon la complexité. Planche 30 temps forts : ≈ 1 min.

## Licences

Polices Inter / Inter Display : SIL Open Font License 1.1 (`public/fonts/LICENSE-Inter-OFL.txt`).
Remotion : licence gratuite jusqu'à 3 personnes ; licence entreprise requise au-delà (remotion.pro).
