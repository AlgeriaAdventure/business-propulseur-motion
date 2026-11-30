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

Composition par défaut : `Showreel` (storyboard : [`docs/STORYBOARD.md`](docs/STORYBOARD.md)). Composition de validation technique : `PipelineCheck`.

## Showreel « MAKE YOUR BRAND MOVE »

| Élément | Source |
|---|---|
| Animation (8 scènes, 30 temps) | `src/Showreel.tsx` → `src/scenes/*` — chaque propriété est une fonction pure de la frame (équivalent `seek(t)`) |
| Grille musicale | `src/showreel/timing.ts` (120 BPM, 1 temps = 30 frames) · géométrie des relais : `src/showreel/layout.ts` |
| Bande-son originale | `src/audio/soundtrack.html` — Web Audio API / `OfflineAudioContext`, rendue via Playwright, masterisée par FFmpeg (−14 LUFS, −1 dBTP). Ouvrable seule dans un navigateur (écoute + téléchargement WAV) |
| Logo officiel | `public/assets/logo-business-propulseur.webp` (fond blanc retiré par `scripts/tools/key-logo.py`, dessin intact) — original : `public/assets/source/` |
| Contrôle qualité | `npm run sheet` → `previews/Showreel.sheet.jpg` (1 frame par temps) · `npm run sheet -- Showreel --frames=0,899` (planche de travail) |

Boucle parfaite : la frame 899 est identique pixel pour pixel à la frame 0 (bloc électrique 160 px centré).

## Film 30 s « Donnez une nouvelle dimension à votre communication ! »

Composition `NouvelleDimension` — **1920 × 1080 · 60 FPS · 1800 frames · 30 s**, voix off française, musique et sound design originaux.
Storyboard, voix off, bande-son, technique et points d'attention : [`docs/NOUVELLE-DIMENSION.md`](docs/NOUVELLE-DIMENSION.md).

| Élément | Source |
|---|---|
| Composition | `src/dimension/NouvelleDimension.tsx` → scènes `SceneOpening` (S01-S02), `SceneServices` (S03-S04), `SceneFinale` (S05-S06) |
| Signal Créatif (objet fil rouge) | `src/dimension/Signal.tsx` + géométrie morphable `src/dimension/lib.ts` |
| Parallaxe 2.5D | `src/dimension/DepthImage.tsx` (WebGL2 + cartes de profondeur) |
| Timeline | `src/dimension/timeline.ts` (repères calés sur la voix : `vo-timing.json`) |
| Illustrations fournies | `public/assets/dimension/source/` (originaux) · `img/` (2560 px) · `depth/` · `logo-official.webp` |
| Voix off | `src/dimension/voiceover.json` → `scripts/tools/voiceover.py` → `public/audio/voiceover/` |
| Bande-son | `src/audio/soundtrack-dimension.html` → `npm run audio -- NouvelleDimension` (stem musique + mixage voix) |

```bash
npm run render -- NouvelleDimension
npm run sheet -- NouvelleDimension
```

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
- **Motion blur sélectif** (`<VelocityBlur>`) : flou directionnel calculé sur la vitesse réelle de chaque élément (obturateur 180°), **un seul rendu par frame**, désactivé sous 0,25 px — le texte immobile reste parfaitement net. Le multi-échantillonnage (`<SampledMotionBlur>`) reste disponible pour un plan qui le justifierait ; il n'est pas utilisé dans le Showreel.
- **Profondeur de champ** : flou proportionnel à la distance Z sur les vignettes qui arrivent de la profondeur (S06).
- **3D** : monde CSS 3D (`<Box3D>`) — les cartes d'interface s'extrudent réellement en volumes ; net, léger et sans GPU. Three.js reste disponible pour une séquence qui l'exigerait.
- **Performances CPU (pas de GPU)** : privilégier gradients, transforms et SVG ; limiter les `filter: blur()` plein écran. Three.js rendu en WebGL logiciel (SwiftShader) uniquement sur les séquences 3D.
- **Audio** : musique et sound design composés par synthèse (aucun échantillon ni droit tiers). Le rendu Web Audio de Chromium est reproductible à ±1e‑6 près (−125 dB, inaudible : arrondis de la réverbe à convolution) ; le WAV masterisé est régénéré à chaque rendu.
- **Vérification** : un rendu n'est déclaré terminé qu'après contrôle ffprobe conforme (`*.report.json`).
- **Environnement cloud éphémère** : livrer chaque rendu final (`npm run deliver` ou envoi direct) avant la fin de session. Aucun MP4 dans l'historique Git.

## Repères de performance (4 vCPU, sans GPU)

Rendu 15 s / 900 frames : ≈ 2 min 30 à 6 min selon la complexité. Planche 30 temps forts : ≈ 1 min.

## Licences

Polices Inter / Inter Display : SIL Open Font License 1.1 (`public/fonts/LICENSE-Inter-OFL.txt`).
Remotion : licence gratuite jusqu'à 3 personnes ; licence entreprise requise au-delà (remotion.pro).
