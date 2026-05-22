---
description: Règles et patterns d'écriture du code pour le projet SAE4.2
---

# Workflow Code - Règles d'écriture

## Structure du projet

```
SAE4.2/
├── sketch.js                    # Point d'entrée (setup, draw)
├── editor.js                    # Éditeur visuel (dev tool)
├── assets/
│   ├── class/                   # Classes principales
│   │   ├── player.js           # Classe Player
│   │   └── view.js             # Classe View
│   ├── components/             # Composants réutilisables
│   │   ├── general.js          # Blocs (mur, porte, plateforme...)
│   │   └── backgrounds.js      # Système de backgrounds
│   └── sprites/                # Sprites personnalisés
│       ├── portes.js           # Designs de portes
│       └── torches.js          # Torches animées
└── vue/                        # Configuration des vues par zone
    ├── temple.js              # Vues du temple
    ├── desert.js              # Vues du désert
    └── ville.js               # Vues de la ville
```

## 1. Utilisation des classes

### Player (le joueur)
Le joueur est déjà instancié dans `sketch.js`. Ne pas recréer d'instance.
- **Variable globale**: `user`
- **Propriétés utiles**: `user.x`, `user.y` (position), `user.w`, `user.h` (dimensions)
- **Contrôles automatiques**: Flèches directionnelles, SHIFT pour sprint

### View (créer une salle)
```javascript
// Créer une nouvelle vue
views["id_vue"] = new View("Nom affiché", backgroundConfig, "TYPE");

// Définir le contenu de la vue
views["id_vue"].displayContent = function() {
  // Ajouter les éléments ici
  plateforme(0, height - 300, width, 300, false);
  porte(100, 500, 80, 96, "autre_vue", 300, 704, {}, false);
};
```

## 2. Configuration des vues

### Pattern standard (fichier vue/*.js)
```javascript
function setupZoneViews(views) {
  // Vue 1
  views["vue_id"] = new View("Nom de la vue", backgroundConfig, "SIDE");
  views["vue_id"].displayContent = function() {
    // Éléments de la vue
    plateforme(x, y, w, h);
    mur(x, y, w, h);
    porte(x, y, w, h, idDest, sX, sY, options);
    // ...
  };

  // Vue 2
  views["vue_id_2"] = new View("Nom de la vue 2", backgroundConfig, "SIDE");
  views["vue_id_2"].displayContent = function() {
    // ...
  };
}
```

### Types de vues
- **"TOP"**: Vue de dessus (mouvement 4 directions)
- **"SIDE"**: Vue de face (mouvement horizontal + saut avec gravité)

### Backgrounds
Utiliser les fonctions de `assets/components/backgrounds.js`:
- `backgroundDesertTemple()` pour les temples du désert
- `backgroundSandstoneWall()` pour les murs de grès
- `backgroundHex("#RRGGBB")` pour une couleur unie
- `backgroundGradient(color1, color2, direction)` pour un dégradé

## 3. Composants (assets/components/general.js)

### Paramètre createEditable
**TOUJOURS** ajouter `false` comme dernier paramètre pour les fonctions de blocs dans le code de production:
```javascript
mur(x, y, w, h, false);           // createEditable = false
plateforme(x, y, w, h, false);   // createEditable = false
porte(x, y, w, h, idDest, sX, sY, options, false);
```

### Systèmes de coordonnées

**mur(x, y, w, h)**: Coin supérieur gauche
```javascript
mur(100, 200, 64, 64, false);  // x,y = coin supérieur gauche
```

**plateforme(x, y, w, h)**: Coin supérieur gauche
```javascript
plateforme(0, height - 300, width, 300, false);
```

**porte(x, y, w, h, idDest, sX, sY, options)**: Centre de la porte
```javascript
porte(158, 448, 250, 900, "entree", 300, 704, porteEchelleCorde, false);
// x,y = centre de la porte
// idDest = clé de la vue de destination dans views
// sX, sY = position de spawn du joueur dans la nouvelle vue
```

**pique(x, y, taille)**: Base du triangle
```javascript
pique(645, 692, 48, false);  // x,y = base du triangle
```

**torcheMurale(x, y, options)**: Centre de la torche
```javascript
torcheMurale(3226, 584, { scale: 3 });
```

### Fonctions de blocs

**mur(x, y, w, h, createEditable)**
- Mur solide avec collision
- Couleur: RGB(80, 70, 60)
- Collision complète (4 directions)

**plateforme(x, y, w, h, createEditable)**
- Plateforme avec collision par le haut uniquement
- Fonctionne uniquement en vue "SIDE"
- Couleur: RGB(222, 184, 135)

**porte(x, y, w, h, idDest, sX, sY, options, createEditable)**
- Téléporte le joueur vers une autre vue
- Options possibles:
  - `color`: couleur personnalisée (p5.Color)
  - `sprite`: image personnalisée (p5.Image)
  - `customDraw`: fonction de dessin personnalisée
  - `onEnter`: fonction appelée lors de l'entrée
  - `alpha`: transparence (0-255)
- Exemple avec sprite:
```javascript
porte(x, y, w, h, "destination", spawnX, spawnY, porteTemple, false);
```

**pique(x, y, taille, createEditable)**
- Triangle mortel
- Reset le joueur à la position initiale

**lave(x, y, w, h, createEditable)**
- Zone mortelle rectangulaire
- Reset le joueur à la position initiale

**torcheMurale(x, y, options)**
- Torche décorative avec flamme animée
- Options:
  - `scale`: échelle (défaut: 1.0)
  - `alpha`: transparence (défaut: 255)
  - `lit`: allumée/éteinte (défaut: true)

**texte(str, x, y, fsize, orientation_en_degree, couleur)**
- Affiche du texte
- `couleur`: array [r, g, b] ou chaîne hex

### Éléments de puzzle

**murPuzzle(steleX, steleY, porteX, porteY, porteW, porteH, puzzleId, createEditable)**
- Bloc interactif avec stèle et porte
- `puzzleId`: identifiant unique pour le puzzle
- La porte s'ouvre quand le puzzle est résolu

**stelePuzzle(x, y, puzzleId, createEditable)**
- Stèle individuelle avec puzzle
- Séquence de symboles à deviner

**porteCoulissante(x, y, w, h, puzzleId, createEditable)**
- Porte contrôlée par un puzzle
- S'ouvre verticalement quand le puzzle est résolu

## 4. Sprites personnalisés (assets/sprites/)

### Portes (portes.js)
Créer des fonctions de dessin personnalisées:
```javascript
function porteCustom(x, y, w, h, options) {
  push();
  translate(x, y);
  rectMode(CENTER);
  
  // Dessin de la porte
  fill(couleur, options.alpha);
  // ...
  
  pop();
}
```

Utilisation:
```javascript
porte(x, y, w, h, idDest, sX, sY, porteCustom, false);
```

### Torches (torches.js)
- `torcheMurale(x, y, options)`: Torche murale
- `torcheSol(x, y, options)`: Torche de sol
- Animation automatique via `updateTorcheAnimation()` dans sketch.js

## 5. Conventions de code

### Nommage
- **Fonctions**: camelCase (`setupTempleViews`, `torcheMurale`)
- **Classes**: PascalCase (`Player`, `View`)
- **Variables**: camelCase (`currentView`, `editorMode`)
- **Constantes**: UPPER_SNAKE_CASE (`BLOCK_TYPES`)

### Commentaires
```javascript
// ==========================================
// TITRE DE SECTION
// ==========================================

/**
 * Description de la fonction
 * @param {type} param - Description du paramètre
 * @returns {type} Description du retour
 */
```

### Organisation dans displayContent
```javascript
views["vue_id"].displayContent = function() {
  // 1. Plafond
  plateforme(x, y, w, h);
  
  // 2. Sol
  plateforme(x, y, w, h);
  
  // 3. Murs
  mur(x, y, w, h, false);
  
  // 4. Éléments décoratifs
  torcheMurale(x, y, { scale: 3 });
  
  // 5. Portes
  porte(x, y, w, h, idDest, sX, sY, options, false);
  
  // 6. Textes
  texte("Message", x, y, fsize, 0, [255, 255, 255]);
};
```

## 6. Chargement dans sketch.js

```javascript
function setup() {
  createCanvas(5760, 1200);
  user = new Player(100, height / 2);
  
  // Charger les vues
  if (typeof setupDesertViews === 'function') {
    setupDesertViews(views);
  }
  if (typeof setupTempleViews === 'function') {
    setupTempleViews(views);
  }
  if (typeof setupVilleViews === 'function') {
    setupVilleViews(views);
  }
}
```

## 7. Ordre de chargement dans index.html

```html
<!-- 1. Éditeur (dev tool) -->
<script src="editor.js"></script>

<!-- 2. Classes -->
<script src="assets/class/player.js"></script>
<script src="assets/class/view.js"></script>

<!-- 3. Composants -->
<script src="assets/components/general.js"></script>
<script src="assets/components/backgrounds.js"></script>

<!-- 4. Sprites -->
<script src="assets/sprites/portes.js"></script>
<script src="assets/sprites/torches.js"></script>

<!-- 5. Vues -->
<script src="vue/ville.js"></script>
<script src="vue/desert.js"></script>
<script src="vue/temple.js"></script>

<!-- 6. Principal -->
<script src="sketch.js"></script>
```

## 8. Checklist avant commit

- [ ] Tous les blocs ont `createEditable = false`
- [ ] Les portes ont un `idDest` valide (clé existante dans views)
- [ ] Les portes ont des coordonnées de spawn (sX, sY) cohérentes
- [ ] Les vues sont chargées dans sketch.js
- [ ] Les scripts sont dans le bon ordre dans index.html
- [ ] Les commentaires JSDoc sont présents pour les fonctions complexes
- [ ] Le code suit les conventions de nommage