// ==========================================
// BIBLIOTHÈQUE DE BLOCS (Murs, Piques, Portes)
// ==========================================

// Fonction pour parser les options simplifiées (hexa ou fonction)
function parsePorteOptions(options) {
  // Si c'est une chaîne hexa, créer une couleur
  if (typeof options === 'string' && options.startsWith('#')) {
    const hex = options.substring(1);
    const r = parseInt(hex.substr(0, 2), 16);
    const g = parseInt(hex.substr(2, 2), 16);
    const b = parseInt(hex.substr(4, 2), 16);
    return { color: color(r, g, b), alpha: 200 };
  }
  
  // Si c'est une fonction, l'utiliser comme customDraw
  if (typeof options === 'function') {
    return { customDraw: options, alpha: 255 };
  }
  
  // Sinon, retourner les options comme elles sont
  return options || {};
}

function mur(x, y, w, h, createEditable = true) {
  fill(80, 70, 60);
  noStroke();
  rectMode(CORNER);
  rect(x, y, w, h);
  
  // Créer un élément éditable si demandé
  if (createEditable && typeof createEditableMur === 'function') {
    createEditableMur(x, y, w, h);
  }

  // Définition des marges de collision (Hitbox du joueur)
  let playerLeft = user.x - 45;
  let playerRight = user.x + 45;
  let playerTop = user.y - 60;
  let playerBottom = user.y + 60;

  // Vérifier si le joueur est à l'intérieur du mur
  if (playerRight > x && playerLeft < x + w && 
      playerBottom > y && playerTop < y + h) {
    
    // Calculer de combien on a pénétré dans chaque côté
    let overlapLeft = playerRight - x;
    let overlapRight = (x + w) - playerLeft;
    let overlapTop = playerBottom - y;
    let overlapBottom = (y + h) - playerTop;

    // Trouver le chemin le plus court pour sortir le joueur du mur
    let minOverlap = min(overlapLeft, overlapRight, overlapTop, overlapBottom);

    if (minOverlap === overlapLeft) {
      user.x = x - 45; // Sortie par la gauche
    } else if (minOverlap === overlapRight) {
      user.x = x + w + 45; // Sortie par la droite
    } else if (minOverlap === overlapTop) {
      user.y = y - 60; // Sortie par le haut
    } else if (minOverlap === overlapBottom) {
      user.y = y + h + 60; // Sortie par le bas
    }
  }
}

function pique(x, y, taille, createEditable = false) {
  fill(200, 50, 50);
  triangle(x, y, x + taille/2, y - taille, x + taille, y);
  
  // Créer un élément éditable si demandé
  if (createEditable && typeof createEditablePique === 'function') {
    createEditablePique(x, y - taille, taille);
  }

  // Collision mortelle
  if (dist(user.x, user.y, x + taille/2, y - taille/2) < 60) {
    // Reset de la position (mort)
    user.x = 96;
    user.y = height / 2;
  }
}
function lave(x, y, w, h, createEditable = false) {
  fill(200, 50, 50);
  rect(x, y, w, h);
  
  // Créer un élément éditable si demandé
  if (createEditable && typeof createEditablePique === 'function') {
    createEditablePique(x, y - h, h);
  }

  // Collision mortelle
  if (dist(user.x, user.y, x + w/2, y + h/2) < 60) {
    // Reset de la position (mort)
    user.x = 96;
    user.y = height / 2;
  }
}

/**
 * Crée une zone de transition (porte) entre deux salles.
 * Dessine la porte et gère la téléportation du joueur.
 * @param {number} x - Position horizontale du centre de la porte.
 * @param {number} y - Position verticale du centre de la porte.
 * @param {number} w - Largeur de la porte (en pixels).
 * @param {number} h - Hauteur de la porte (en pixels).
 * @param {string} idDest - L'identifiant (clé) de la salle de destination dans l'objet 'views'.
 * @param {number} sX - Coordonnée X où le joueur doit apparaître dans la nouvelle salle (Point de Spawn).
 * @param {number} sY - Coordonnée Y où le joueur doit apparaître dans la nouvelle salle (Point de Spawn).
 * @param {Object} options - Options de personnalisation de la porte
 * @param {p5.Color} options.color - Couleur personnalisée de la porte
 * @param {p5.Image} options.sprite - Image personnalisée pour la porte
 * @param {Function} options.customDraw - Fonction de dessin personnalisée
 * @param {Function} options.onEnter - Fonction appelée quand le joueur entre dans la porte
 * @param {number} options.alpha - Transparence de la porte (0-255)
 * @param {boolean} createEditable - Si vrai, crée un élément éditable dans l'éditeur
 */
function porte(x, y, w, h, idDest, sX, sY, options = {}, createEditable = false) {
  // Gestion de la compatibilité avec l'ancienne signature
  if (typeof options === 'boolean') {
    createEditable = options;
    options = {};
  }
  
  // Parser les options simplifiées
  const parsedOptions = parsePorteOptions(options);
  
  // Valeurs par défaut
  const defaultOptions = {
    color: color(0, 200),
    sprite: null,
    customDraw: null,
    onEnter: null,
    alpha: 255
  };
  
  // Fusionner les options avec les valeurs par défaut
  const porteOptions = Object.assign(defaultOptions, parsedOptions);
  
  // Dessin de la porte
  push();
  rectMode(CENTER);
  
  if (porteOptions.customDraw && typeof porteOptions.customDraw === 'function') {
    // Utiliser la fonction de dessin personnalisée
    porteOptions.customDraw(x, y, w, h, porteOptions);
  } else if (porteOptions.sprite) {
    // Utiliser un sprite personnalisé
    tint(255, porteOptions.alpha);
    imageMode(CENTER);
    image(porteOptions.sprite, x, y, w, h);
  } else {
    // Dessin par défaut avec couleur personnalisée
    let porteColor = porteOptions.color;
    porteColor.setAlpha(porteOptions.alpha);
    fill(porteColor);
    noStroke();
    rect(x, y, w, h);
  }
  
  pop();
  
  // Créer un élément éditable si demandé
  if (createEditable && typeof createEditablePorte === 'function') {
    createEditablePorte(x - w/2, y - h/2, w, h, idDest, sX, sY, porteOptions);
  }

  // Détection de collision et téléportation
  if (abs(user.x - x) < w/2 + 16 && abs(user.y - y) < h/2 + 16) {
    // Appeler la fonction personnalisée si elle existe
    if (porteOptions.onEnter && typeof porteOptions.onEnter === 'function') {
      porteOptions.onEnter(idDest, sX, sY);
    }
    
    // Téléportation par défaut
    currentView = idDest;
    user.x = sX;
    user.y = sY;
  }
}

function plateforme(x, y, w, h, createEditable = false) {
  fill(222, 184, 135);
  noStroke();
  rectMode(CORNER);
  rect(x, y, w, h);
  
  // Créer un élément éditable si demandé
  if (createEditable && typeof createEditablePlateforme === 'function') {
    createEditablePlateforme(x, y, w, h);
  }

  // Collision uniquement pour les vues de face (SIDE)
  let currentViewObj = views[currentView];
  if (currentViewObj && currentViewObj.type === "SIDE") {
    let playerLeft = user.x - 45;
    let playerRight = user.x + 45;
    let playerTop = user.y - 60;
    let playerBottom = user.y + 60;

    // Vérifier si le joueur est dans la zone de la plateforme
    if (playerRight > x && playerLeft < x + w && 
        playerBottom > y && playerTop < y + h) {
      
      // Collision par le haut (atterrissage depuis le dessus)
      if (user.vy > 0 && playerBottom - user.vy <= y + 10) {
        user.y = y - 60;
        user.vy = 0;
        user.isGrounded = true;
      }
      // Si le joueur est déjà sur la plateforme et qu'il essaie de tomber
      else if (user.isGrounded && playerBottom > y + 5) {
        user.y = y - 60;
        user.vy = 0;
      }
    }
  }
}

function plafond(x, y, w, h) {
  // Couleur plus claire que les plateformes pour différencier le plafond
  fill(120, 100, 80);
  noStroke();
  rectMode(CORNER);
  rect(x, y, w, h);
  
  // Ajout d'ombres pour donner un effet de profondeur
  fill(80, 70, 60, 100);
  rect(x, y + h - 5, w, 5);
}

function lumiereExterieur(x, y, w, h) {
  // Crée un dégradé de blanc opaque à transparent
  for (let i = 0; i <= h; i++) {
    let alpha = map(i, 0, h, 255, 0); // Blanc opaque en haut, transparent en bas
    fill(255, 255, 255, alpha);
    noStroke();
    rectMode(CORNER);
    rect(x, y + i, w, 1);
  }
}

/**
 * Crée un bloc interactif composé d'une stèle avec puzzle et d'une porte qui s'ouvre.
 * @param {number} steleX - Position X de la stèle
 * @param {number} steleY - Position Y de la stèle
 * @param {number} porteX - Position X de la porte/pierre
 * @param {number} porteY - Position Y de la porte/pierre
 * @param {number} porteW - Largeur de la porte
 * @param {number} porteH - Hauteur de la porte
 * @param {string} puzzleId - Identifiant unique pour ce puzzle
 * @param {boolean} createEditable - Si vrai, crée des éléments éditables
 */
function murPuzzle(steleX, steleY, porteX, porteY, porteW, porteH, puzzleId = 'default', createEditable = false) {
  // Réduire l'écart entre la stèle et la porte de moitié
  const ecartReduit = (porteX - steleX) / 2;
  const nouvellePorteX = steleX + ecartReduit;
  
  // Initialiser le stockage de puzzles si nécessaire
  if (!window.puzzlesResolus) {
    window.puzzlesResolus = {};
  }
  
  // Initialiser l'état global de popup
  if (!window.puzzlePopupActive) {
    window.puzzlePopupActive = false;
  }
  
  // État du puzzle
  if (!window.puzzlesResolus[puzzleId]) {
    window.puzzlesResolus[puzzleId] = {
      resolu: false,
      sequence: [],
      sequenceCorrecte: [1, 2, 3, 4], // Séquence à deviner
      indexActuel: 0,
      symboles: ['△', '○', '□', '◇'],
      popupActive: false,
      symboleSelectionne: 0,
      porteY: porteY, // Position Y originale de la porte
      porteOuverte: false,
      animationPorte: 0
    };
  }
  
  let puzzle = window.puzzlesResolus[puzzleId];
  
  // Mettre à jour l'état global de popup
  window.puzzlePopupActive = puzzle.popupActive;
  
    
  // ===== POPUP DU PUZZLE =====
  if (puzzle.popupActive) {
    push();
    
    // Fond semi-transparent
    fill(0, 0, 0, 200);
    rect(0, 0, width, height);
    
    // Popup de la stèle agrandie
    rectMode(CENTER);
    fill(194, 178, 128);
    rect(width/2, height/2, 800, 600, 20);
    
    // Bordure dorée
    stroke(200, 170, 100);
    strokeWeight(4);
    noFill();
    rect(width/2, height/2, 770, 570, 15);
    noStroke();
    
    // Titre
    fill(255, 255, 255);
    textAlign(CENTER, CENTER);
    textSize(48);
    text("Stèle Mystérieuse", width/2, height/2 - 180);
    
    // Zone des symboles
    textSize(80);
    for (let i = 0; i < 4; i++) {
      let symX = width/2 - 90 + (i * 60);
      let symY = height/2 - 60;
      
      // Highlight du symbole actuel
      if (i === puzzle.indexActuel) {
        fill(255, 255, 200, 100);
        rect(symX, symY, 50, 50, 8);
      }
      
      // Couleur du symbole
      if (i < puzzle.sequence.length) {
        if (puzzle.sequence[i] === puzzle.sequenceCorrecte[i]) {
          fill(100, 200, 100); // Vert clair si correct
        } else {
          fill(200, 100, 100); // Rouge si incorrect
        }
      } else {
        fill(150, 150, 200); // Bleu gris si non sélectionné
      }
      
      text(puzzle.symboles[puzzle.sequence[i] - 1] || '?', symX, symY);
    }
    
    // Sélecteur de symboles
    textSize(55);
    for (let i = 0; i < 4; i++) {
      let selX = width/2 - 90 + (i * 60);
      let selY = height/2 + 80;
      
      // Highlight du sélecteur actuel
      if (i === puzzle.symboleSelectionne) {
        fill(255, 255, 200, 150);
        rect(selX, selY, 50, 50, 8);
      }
      
      fill(200, 200, 200);
      text(puzzle.symboles[i], selX, selY);
    }
    
    // Instructions
    fill(255, 255, 255);
    textSize(24);
    text("← → : Choisir un symbole | ESPACE : Valider | ÉCHAP : Quitter", width/2, height/2 + 160);
    
    pop();
  }
  
  // ===== DESSIN DE LA STÈLE (normal) =====
  if (!puzzle.popupActive) {
    push();
    rectMode(CENTER);
    
    // Base de la stèle (grès) - taille augmentée
    fill(194, 178, 128);
    rect(steleX, steleY, 100, 120, 8);
    
    // Face de la stèle (sable clair) - taille augmentée
    fill(238, 203, 173);
    rect(steleX, steleY - 15, 85, 95, 5);
    
    // Symboles sur la stèle (taille augmentée)
    textAlign(CENTER, CENTER);
    textSize(32);
    
    for (let i = 0; i < 4; i++) {
      let symX = steleX - 30 + (i * 20);
      let symY = steleY - 15;
      
      if (puzzle.resolu) {
        fill(50, 200, 50); // Vert si résolu
      } else {
        fill(100, 100, 150); // Bleu gris si non résolu
      }
      
      text(puzzle.symboles[i], symX, symY);
    }
    
    // Indicateur d'interaction
    if (!puzzle.resolu && dist(user.x, user.y, steleX, steleY) < 100) {
      fill(0);
      textSize(48);
      text("Clique sur E", steleX, steleY - 130);
    }
    
    pop();
  }
  
  // ===== ANIMATION DE LA PORTE =====
  if (puzzle.resolu && !puzzle.porteOuverte) {
    puzzle.porteOuverte = true;
  }
  
  if (puzzle.porteOuverte && puzzle.animationPorte < porteH) {
    puzzle.animationPorte += 2; // Vitesse d'animation
  }
  
  // ===== DESSIN DE LA PORTE/PIERRE =====
  push();
  rectMode(CORNER);
  
  let porteYActuelle = porteY;
  if (puzzle.porteOuverte) {
    porteYActuelle = porteY - puzzle.animationPorte;
  }
  
  if (!puzzle.resolu) {
    // Porte fermée (pierres apparentes)
    
    // Rectangle de fond pour combler les trous - taille augmentée
    fill(160, 140, 100);
    noStroke();
    rect(nouvellePorteX, porteYActuelle, 80, porteH);
    
    // Pierres individuelles
    let pierreColors = [
      [187, 155, 114],
      [195, 163, 122],
      [179, 147, 106],
      [203, 171, 130],
      [175, 143, 102]
    ];
    
    let pierreIndex = 0;
    for (let y = 0; y < porteH; y += 35) {
      for (let x = 0; x < 80; x += 35) {
        // Alternance pour effet de maçonnerie
        let offsetX = (y / 35) % 2 === 0 ? 0 : 17;
        let pierreX = nouvellePorteX + x + offsetX;
        let pierreY = porteYActuelle + y;
        
        // Ne pas dépasser les limites
        if (pierreX + 35 <= nouvellePorteX + 80) {
          // Pierre individuelle - taille augmentée
          fill(pierreColors[pierreIndex % pierreColors.length]);
          stroke(140, 120, 80);
          strokeWeight(3);
          rect(pierreX, pierreY, 35, 35, 5);
          
                    
                    
          pierreIndex++;
        }
      }
    }
    
    noStroke();
    
    // Ombre portée - taille augmentée
    fill(0, 0, 0, 30);
    rect(nouvellePorteX + 8, porteYActuelle + porteH, 64, 8);
    
  } else {
    // Porte ouverte (animation avec pierres)
    if (puzzle.animationPorte < porteH) {
      // Rectangle de fond pour combler les trous pendant l'animation - taille augmentée
      fill(160, 140, 100);
      noStroke();
      rect(nouvellePorteX, porteYActuelle, 80, porteH);
      
      // Pierres individuelles pendant l'animation
      let pierreColors = [
        [187, 155, 114],
        [195, 163, 122],
        [179, 147, 106],
        [203, 171, 130],
        [175, 143, 102]
      ];
      
      let pierreIndex = 0;
      for (let y = 0; y < porteH; y += 35) {
        for (let x = 0; x < 80; x += 35) {
          let offsetX = (y / 35) % 2 === 0 ? 0 : 17;
          let pierreX = nouvellePorteX + x + offsetX;
          let pierreY = porteYActuelle + y;
          
          if (pierreX + 35 <= nouvellePorteX + 80 && pierreY + 35 >= porteYActuelle) {
            // Pierre individuelle - taille augmentée
            fill(pierreColors[pierreIndex % pierreColors.length]);
            stroke(140, 120, 80);
            strokeWeight(3);
            rect(pierreX, pierreY, 35, 35, 5);
            
                        
            pierreIndex++;
          }
        }
      }
      
          }
    
    // Ombre au sol quand la porte est ouverte - taille augmentée
    if (puzzle.animationPorte >= porteH) {
      fill(0, 0, 0, 40);
      ellipse(nouvellePorteX + 40, porteY + porteH + 8, 64, 12);
    }
  }
  
  pop();
  
  // ===== COLLISIONS =====
  
  // Collision avec la porte si fermée
  if (!puzzle.resolu) {
    let playerLeft = user.x - 45;
    let playerRight = user.x + 45;
    let playerTop = user.y - 60;
    let playerBottom = user.y + 60;
    
    if (playerRight > nouvellePorteX && playerLeft < nouvellePorteX + porteW && 
        playerBottom > porteY && playerTop < porteY + porteH) {
      
      let overlapLeft = playerRight - nouvellePorteX;
      let overlapRight = (nouvellePorteX + porteW) - playerLeft;
      let overlapTop = playerBottom - porteY;
      let overlapBottom = (porteY + porteH) - playerTop;
      
      let minOverlap = min(overlapLeft, overlapRight, overlapTop, overlapBottom);
      
      if (minOverlap === overlapLeft) {
        user.x = nouvellePorteX - 45;
      } else if (minOverlap === overlapRight) {
        user.x = nouvellePorteX + porteW + 45;
      } else if (minOverlap === overlapTop) {
        user.y = porteY - 60;
      } else if (minOverlap === overlapBottom) {
        user.y = porteY + porteH + 60;
      }
    }
  }
  
  // ===== INTERACTION AVEC LE PUZZLE =====
  
  // Ouverture/Fermeture du popup
  if (!puzzle.resolu && dist(user.x, user.y, steleX, steleY) < 80 && !puzzle.popupActive) {
    if (keyIsPressed && (key === 'e' || key === 'E')) {
      puzzle.popupActive = true;
      puzzle.symboleSelectionne = 0;
      keyIsPressed = false;
    }
  }
  
  // Contrôles dans le popup
  if (puzzle.popupActive) {
    if (keyIsPressed) {
      if (keyCode === LEFT_ARROW) {
        puzzle.symboleSelectionne = (puzzle.symboleSelectionne - 1 + 4) % 4;
        keyIsPressed = false;
      } else if (keyCode === RIGHT_ARROW) {
        puzzle.symboleSelectionne = (puzzle.symboleSelectionne + 1) % 4;
        keyIsPressed = false;
      } else if (key === ' ') {
        // Ajouter le symbole sélectionné
        puzzle.sequence[puzzle.indexActuel] = puzzle.symboleSelectionne + 1;
        puzzle.indexActuel++;
        
        // Vérifier si la séquence est complète
        if (puzzle.indexActuel >= puzzle.sequenceCorrecte.length) {
          let estCorrect = true;
          for (let i = 0; i < puzzle.sequenceCorrecte.length; i++) {
            if (puzzle.sequence[i] !== puzzle.sequenceCorrecte[i]) {
              estCorrect = false;
              break;
            }
          }
          
          if (estCorrect) {
            puzzle.resolu = true;
            puzzle.popupActive = false;
          } else {
            // Réinitialiser après 2 secondes
            setTimeout(() => {
              puzzle.sequence = [];
              puzzle.indexActuel = 0;
            }, 2000);
          }
        }
        keyIsPressed = false;
      } else if (keyCode === ESCAPE) {
        puzzle.popupActive = false;
        keyIsPressed = false;
      }
    }
  }
  
  // Créer des éléments éditables si demandé
  if (createEditable && typeof createEditableMurPuzzle === 'function') {
    createEditableMurPuzzle(steleX, steleY, porteX, porteY, porteW, porteH, puzzleId);
  }
}

/**
 * Crée une stèle de puzzle individuelle.
 * @param {number} x - Position X de la stèle
 * @param {number} y - Position Y de la stèle
 * @param {string} puzzleId - Identifiant unique pour ce puzzle
 * @param {boolean} createEditable - Si vrai, crée un élément éditable
 */
function stelePuzzle(x, y, puzzleId = 'default', createEditable = false) {
  // Initialiser le stockage de puzzles si nécessaire
  if (!window.puzzlesResolus) {
    window.puzzlesResolus = {};
  }
  
  // Initialiser l'état global de popup
  if (!window.puzzlePopupActive) {
    window.puzzlePopupActive = false;
  }
  
  // État du puzzle
  if (!window.puzzlesResolus[puzzleId]) {
    window.puzzlesResolus[puzzleId] = {
      resolu: false,
      sequence: [],
      sequenceCorrecte: [1, 2, 3, 4], // Séquence à deviner
      indexActuel: 0,
      symboles: ['△', '○', '□', '◇'],
      popupActive: false,
      symboleSelectionne: 0
    };
  }
  
  let puzzle = window.puzzlesResolus[puzzleId];
  
  // Mettre à jour l'état global de popup
  window.puzzlePopupActive = puzzle.popupActive;
  
  // ===== MESSAGE D'INCITATION =====
  if (!puzzle.resolu && !puzzle.popupActive && dist(user.x, user.y, x, y) < 100) {
    push();
    fill(255, 255, 255, 200);
    rectMode(CENTER);
    rect(x, y - 100, 200, 30, 5);
    fill(0);
    textAlign(CENTER, CENTER);
    textSize(14);
    text("Appuyez sur E pour activer la stèle", x, y - 100);
    pop();
  }
  
  // ===== POPUP DU PUZZLE =====
  if (puzzle.popupActive) {
    push();
    
    // Fond semi-transparent
    fill(0, 0, 0, 200);
    rect(0, 0, width, height);
    
    // Popup de la stèle agrandie
    rectMode(CENTER);
    fill(194, 178, 128);
    rect(width/2, height/2, 800, 600, 20);
    
    // Bordure dorée
    stroke(200, 170, 100);
    strokeWeight(4);
    noFill();
    rect(width/2, height/2, 770, 570, 15);
    noStroke();
    
    // Titre
    fill(255, 255, 255);
    textAlign(CENTER, CENTER);
    textSize(48);
    text("Stèle Mystérieuse", width/2, height/2 - 180);
    
    // Zone des symboles
    textSize(80);
    for (let i = 0; i < 4; i++) {
      let symX = width/2 - 90 + (i * 60);
      let symY = height/2 - 60;
      
      // Highlight du symbole actuel
      if (i === puzzle.indexActuel) {
        fill(255, 255, 200, 100);
        rect(symX, symY, 50, 50, 8);
      }
      
      // Couleur du symbole
      if (i < puzzle.sequence.length) {
        if (puzzle.sequence[i] === puzzle.sequenceCorrecte[i]) {
          fill(100, 200, 100); // Vert clair si correct
        } else {
          fill(200, 100, 100); // Rouge si incorrect
        }
      } else {
        fill(150, 150, 200); // Bleu gris si non sélectionné
      }
      
      text(puzzle.symboles[puzzle.sequence[i] - 1] || '?', symX, symY);
    }
    
    // Sélecteur de symboles
    textSize(55);
    for (let i = 0; i < 4; i++) {
      let selX = width/2 - 90 + (i * 60);
      let selY = height/2 + 80;
      
      // Highlight du sélecteur actuel
      if (i === puzzle.symboleSelectionne) {
        fill(255, 255, 200, 150);
        rect(selX, selY, 50, 50, 8);
      }
      
      fill(200, 200, 200);
      text(puzzle.symboles[i], selX, selY);
    }
    
    // Instructions
    fill(255, 255, 255);
    textSize(24);
    text("← → : Choisir un symbole | ESPACE : Valider | ÉCHAP : Quitter", width/2, height/2 + 160);
    
    pop();
  }
  
  // ===== DESSIN DE LA STÈLE (normal) =====
  if (!puzzle.popupActive) {
    push();
    rectMode(CENTER);
    
    // Base de la stèle (grès)
    fill(194, 178, 128);
    rect(x, y, 60, 80, 5);
    
    // Face de la stèle (sable clair)
    fill(238, 203, 173);
    rect(x, y - 10, 50, 60, 3);
    
    // Symboles sur la stèle (miniature)
    textAlign(CENTER, CENTER);
    textSize(16);
    
    for (let i = 0; i < 4; i++) {
      let symX = x - 15 + (i * 10);
      let symY = y - 10;
      
      if (puzzle.resolu) {
        fill(50, 200, 50); // Vert si résolu
      } else {
        fill(100, 100, 150); // Bleu gris si non résolu
      }
      
      text(puzzle.symboles[i], symX, symY);
    }
    
    // Indicateur d'interaction
    if (!puzzle.resolu && dist(user.x, user.y, x, y) < 100) {
      fill(255, 255, 255, 150);
      textSize(48);
      text("E", x, y + 35);
    }
    
    pop();
  }
  
  // ===== INTERACTION AVEC LE PUZZLE =====
  
  // Ouverture/Fermeture du popup
  if (!puzzle.resolu && dist(user.x, user.y, x, y) < 80 && !puzzle.popupActive) {
    if (keyIsPressed && (key === 'e' || key === 'E')) {
      puzzle.popupActive = true;
      puzzle.symboleSelectionne = 0;
      keyIsPressed = false;
    }
  }
  
  // Contrôles dans le popup
  if (puzzle.popupActive) {
    if (keyIsPressed) {
      if (keyCode === LEFT_ARROW) {
        puzzle.symboleSelectionne = (puzzle.symboleSelectionne - 1 + 4) % 4;
        keyIsPressed = false;
      } else if (keyCode === RIGHT_ARROW) {
        puzzle.symboleSelectionne = (puzzle.symboleSelectionne + 1) % 4;
        keyIsPressed = false;
      } else if (key === ' ') {
        // Ajouter le symbole sélectionné
        puzzle.sequence[puzzle.indexActuel] = puzzle.symboleSelectionne + 1;
        puzzle.indexActuel++;
        
        // Vérifier si la séquence est complète
        if (puzzle.indexActuel >= puzzle.sequenceCorrecte.length) {
          let estCorrect = true;
          for (let i = 0; i < puzzle.sequenceCorrecte.length; i++) {
            if (puzzle.sequence[i] !== puzzle.sequenceCorrecte[i]) {
              estCorrect = false;
              break;
            }
          }
          
          if (estCorrect) {
            puzzle.resolu = true;
            puzzle.popupActive = false;
          } else {
            // Réinitialiser après 2 secondes
            setTimeout(() => {
              puzzle.sequence = [];
              puzzle.indexActuel = 0;
            }, 2000);
          }
        }
        keyIsPressed = false;
      } else if (keyCode === ESCAPE) {
        puzzle.popupActive = false;
        keyIsPressed = false;
      }
    }
  }
  
  // Créer des éléments éditables si demandé
  if (createEditable && typeof createEditableStelePuzzle === 'function') {
    createEditableStelePuzzle(x, y, puzzleId);
  }
}

/**
 * Crée une porte coulissante contrôlée par puzzle.
 * @param {number} x - Position X de la porte
 * @param {number} y - Position Y de la porte
 * @param {number} w - Largeur de la porte
 * @param {number} h - Hauteur de la porte
 * @param {string} puzzleId - Identifiant du puzzle qui contrôle cette porte
 * @param {boolean} createEditable - Si vrai, crée un élément éditable
 */
function porteCoulissante(x, y, w, h, puzzleId = 'default', createEditable = false) {
  // Initialiser le stockage de puzzles si nécessaire
  if (!window.puzzlesResolus) {
    window.puzzlesResolus = {};
  }
  
  // État du puzzle
  if (!window.puzzlesResolus[puzzleId]) {
    window.puzzlesResolus[puzzleId] = {
      resolu: false,
      porteY: y, // Position Y originale de la porte
      porteOuverte: false,
      animationPorte: 0
    };
  }
  
  let puzzle = window.puzzlesResolus[puzzleId];
  
  // ===== ANIMATION DE LA PORTE =====
  if (puzzle.resolu && !puzzle.porteOuverte) {
    puzzle.porteOuverte = true;
  }
  
  if (puzzle.porteOuverte && puzzle.animationPorte < h) {
    puzzle.animationPorte += 2; // Vitesse d'animation
  }
  
  // ===== DESSIN DE LA PORTE COULISSANTE =====
  push();
  rectMode(CORNER);
  
  let porteYActuelle = y;
  if (puzzle.porteOuverte) {
    porteYActuelle = y - puzzle.animationPorte;
  }
  
  if (!puzzle.resolu) {
    // Porte fermée (pierres apparentes)
    
    // Rectangle de fond pour combler les trous
    fill(160, 140, 100);
    noStroke();
    rect(x, porteYActuelle, w, h);
    
    // Pierres individuelles
    let pierreColors = [
      [187, 155, 114],
      [195, 163, 122],
      [179, 147, 106],
      [203, 171, 130],
      [175, 143, 102]
    ];
    
    let pierreIndex = 0;
    for (let py = 0; py < h; py += 25) {
      for (let px = 0; px < w; px += 25) {
        // Alternance pour effet de maçonnerie
        let offsetX = (py / 25) % 2 === 0 ? 0 : 12;
        let pierreX = x + px + offsetX;
        let pierreY = porteYActuelle + py;
        
        // Ne pas dépasser les limites
        if (pierreX + 25 <= x + w) {
          // Pierre individuelle
          fill(pierreColors[pierreIndex % pierreColors.length]);
          stroke(140, 120, 80);
          strokeWeight(2);
          rect(pierreX, pierreY, 25, 25, 3);
          
          pierreIndex++;
        }
      }
    }
    
    noStroke();
    
    // Ombre portée
    fill(0, 0, 0, 30);
    rect(x + 5, porteYActuelle + h, w - 10, 5);
    
  } else {
    // Porte ouverte (animation avec pierres)
    if (puzzle.animationPorte < h) {
      // Rectangle de fond pour combler les trous pendant l'animation
      fill(160, 140, 100);
      noStroke();
      rect(x, porteYActuelle, w, h);
      
      // Pierres individuelles pendant l'animation
      let pierreColors = [
        [187, 155, 114],
        [195, 163, 122],
        [179, 147, 106],
        [203, 171, 130],
        [175, 143, 102]
      ];
      
      let pierreIndex = 0;
      for (let py = 0; py < h; py += 25) {
        for (let px = 0; px < w; px += 25) {
          let offsetX = (py / 25) % 2 === 0 ? 0 : 12;
          let pierreX = x + px + offsetX;
          let pierreY = porteYActuelle + py;
          
          if (pierreX + 25 <= x + w && pierreY + 25 >= porteYActuelle) {
            // Pierre individuelle
            fill(pierreColors[pierreIndex % pierreColors.length]);
            stroke(140, 120, 80);
            strokeWeight(2);
            rect(pierreX, pierreY, 25, 25, 3);
            
            pierreIndex++;
          }
        }
      }
    }
    
    // Ombre au sol quand la porte est ouverte
    if (puzzle.animationPorte >= h) {
      fill(0, 0, 0, 40);
      ellipse(x + w/2, y + h + 5, w * 0.8, 8);
    }
  }
  
  pop();
  
  // ===== COLLISIONS =====
  
  // Collision avec la porte si fermée
  if (!puzzle.resolu) {
    let playerLeft = user.x - 45;
    let playerRight = user.x + 45;
    let playerTop = user.y - 60;
    let playerBottom = user.y + 60;
    
    if (playerRight > x && playerLeft < x + w && 
        playerBottom > y && playerTop < y + h) {
      
      let overlapLeft = playerRight - x;
      let overlapRight = (x + w) - playerLeft;
      let overlapTop = playerBottom - y;
      let overlapBottom = (y + h) - playerTop;
      
      let minOverlap = min(overlapLeft, overlapRight, overlapTop, overlapBottom);
      
      if (minOverlap === overlapLeft) {
        user.x = x - 45;
      } else if (minOverlap === overlapRight) {
        user.x = x + w + 45;
      } else if (minOverlap === overlapTop) {
        user.y = y - 60;
      } else if (minOverlap === overlapBottom) {
        user.y = y + h + 60;
      }
    }
  }
  
  // Créer des éléments éditables si demandé
  if (createEditable && typeof createEditablePorteCoulissante === 'function') {
    createEditablePorteCoulissante(x, y, w, h, puzzleId);
  }
}

function texte(str, x, y, fsize, orientation_en_degree, couleur) {
  push();
  
  // Appliquer la couleur si spécifiée
  if (couleur !== undefined) {
    if (Array.isArray(couleur)) {
      fill(couleur[0], couleur[1], couleur[2]);
    } else if (typeof couleur === 'string') {
      fill(couleur);
    }
  }
  
  // Appliquer la taille de police
  textSize(fsize);
  
  // Appliquer l'orientation si spécifiée
  if (orientation_en_degree !== undefined && orientation_en_degree !== 0) {
    translate(x, y);
    rotate(radians(orientation_en_degree));
    text(str, 0, 0);
  } else {
    text(str, x, y);
  }
  
  pop();
}


// ==========================================
// INPUT BUS — Couche d'abstraction des entrées
// ==========================================
// Usage minimal (clavier seul) :
//   inputBus.register('keyboard');
//
// Avec webcam en plus :
//   inputBus.register('keyboard');
//   inputBus.register('webcam');   // nécessite ml5.js chargé avant
//
// Dans draw() du jeu, remplacer keyIsDown(LEFT_ARROW) par :
//   inputBus.gauche
//   inputBus.droite
//   inputBus.haut   (saut en vue SIDE)
//   inputBus.bas
//   inputBus.action (touche E / geste "lève la main")
// ==========================================

// const inputBus = (() => {

//   // ------------------------------------------
//   // État public — ce que le jeu lit chaque frame
//   // ------------------------------------------
//   const state = {
//     gauche:  false,
//     droite:  false,
//     haut:    false,
//     bas:     false,
//     action:  false,   // interaction (E, geste main levée, son fort…)
//   };

//   // ------------------------------------------
//   // Sources actives
//   // ------------------------------------------
//   const sources = {};

//   // ------------------------------------------
//   // Fusion : une action est vraie si AU MOINS
//   // une source l'active (OR logique)
//   // ------------------------------------------
//   function merge() {
//     for (const k in state) state[k] = false;
//     for (const name in sources) {
//       const s = sources[name];
//       if (!s.enabled) continue;
//       for (const k in state) {
//         if (s.state[k]) state[k] = true;
//       }
//     }
//   }

//   // ------------------------------------------
//   // SOURCE : Clavier + Souris
//   // ------------------------------------------
//   function createKeyboardSource() {
//     const s = {
//       enabled: true,
//       state: { gauche: false, droite: false, haut: false, bas: false, action: false },
//     };

//     // p5.js keyPressed / keyReleased sont appelés automatiquement.
//     // On accroche aussi window pour être sûr.
//     function updateKeys() {
//       s.state.gauche  = !!(typeof keyIsDown === 'function' && (keyIsDown(LEFT_ARROW)  || keyIsDown(65))); // ← ou A
//       s.state.droite  = !!(typeof keyIsDown === 'function' && (keyIsDown(RIGHT_ARROW) || keyIsDown(68))); // → ou D
//       s.state.haut    = !!(typeof keyIsDown === 'function' && (keyIsDown(UP_ARROW)    || keyIsDown(87) || keyIsDown(32))); // ↑ W Espace
//       s.state.bas     = !!(typeof keyIsDown === 'function' && (keyIsDown(DOWN_ARROW)  || keyIsDown(83))); // ↓ ou S
//     }

//     // action (E) : pulsé, pas maintenu — on utilise un flag custom
//     let actionPulse = false;
//     window.addEventListener('keydown', (e) => {
//       if (e.key === 'e' || e.key === 'E') { actionPulse = true; }
//     });
//     // Reset de l'action après une frame (appelé dans tick())
//     s.consumeAction = () => { s.state.action = actionPulse; actionPulse = false; };
//     s.tick = () => { updateKeys(); s.consumeAction(); };

//     return s;
//   }

//   // ------------------------------------------
//   // SOURCE : Webcam + ml5 Handpose
//   // Détecte si une main est levée au-dessus
//   // de la ligne médiane de l'image.
//   // Interprétation des gestes :
//   //   main à gauche  → gauche
//   //   main à droite  → droite
//   //   main très haute (y < 30% hauteur) → haut / saut
//   //   poing fermé (peu de doigts détectés) → action
//   // ------------------------------------------
//   function createWebcamSource(options = {}) {
//     const opts = Object.assign({
//       miroir: true,          // miroir horizontal (comme une webcam normale)
//       seuilHauteur: 0.35,    // y/height < seuilHauteur → "main levée" = haut
//       seuilGauche:  0.40,    // x/width  < seuilGauche  → main côté gauche
//       seuilDroite:  0.60,    // x/width  > seuilDroite  → main côté droit
//       seuilAction:  3,       // nb de doigts levés < seuilAction → poing = action
//       debug: false,          // affiche un canvas de debug ml5
//     }, options);

//     const s = {
//       enabled: false,   // activé seulement quand ml5 est prêt
//       state: { gauche: false, droite: false, haut: false, bas: false, action: false },
//       handposeReady: false,
//       predictions: [],
//     };

//     // Création du flux vidéo
//     const video = document.createElement('video');
//     video.width  = 320;
//     video.height = 240;
//     video.autoplay = true;
//     video.style.cssText = opts.debug
//       ? 'position:fixed;bottom:8px;right:8px;width:160px;opacity:.7;border-radius:8px;z-index:9999'
//       : 'position:absolute;left:-9999px;visibility:hidden';
//     document.body.appendChild(video);

//     navigator.mediaDevices.getUserMedia({ video: true })
//       .then(stream => {
//         video.srcObject = stream;
//         video.onloadedmetadata = () => {
//           // ml5 doit être chargé dans le sketch (CDN ou local)
//           if (typeof ml5 === 'undefined') {
//             console.warn('[InputBus] ml5.js non trouvé. Chargez-le avant inputBus.js.');
//             return;
//           }
//           const handpose = ml5.handpose(video, () => {
//             s.handposeReady = true;
//             s.enabled = true;
//             console.log('[InputBus] Webcam + Handpose prêt');
//           });
//           handpose.on('predict', results => { s.predictions = results; });
//         };
//       })
//       .catch(err => console.warn('[InputBus] Webcam refusée :', err));

//     s.tick = () => {
//       if (!s.handposeReady || s.predictions.length === 0) {
//         // Pas de main détectée → tout à false
//         for (const k in s.state) s.state[k] = false;
//         return;
//       }

//       // On prend la première main détectée
//       const hand = s.predictions[0];
//       // Centre du poignet (landmark 0)
//       const wrist = hand.landmarks[0];
//       let nx = wrist[0] / video.width;   // normalisé 0-1
//       const ny = wrist[1] / video.height;

//       // Correction miroir
//       if (opts.miroir) nx = 1 - nx;

//       s.state.gauche = nx < opts.seuilGauche;
//       s.state.droite = nx > opts.seuilDroite;
//       s.state.haut   = ny < opts.seuilHauteur;
//       s.state.bas    = false; // rare en webcam, laisser au clavier

//       // Détection du poing : compte les doigts étendus
//       // (tip_y < pip_y signifie doigt tendu, en coords image)
//       // Indices des tips : 4 (pouce), 8, 12, 16, 20
//       const tips = [4, 8, 12, 16, 20];
//       const pips = [3, 6, 10, 14, 18];
//       let doigtsTendus = 0;
//       tips.forEach((tip, i) => {
//         const tipY = hand.landmarks[tip][1];
//         const pipY = hand.landmarks[pips[i]][1];
//         if (tipY < pipY) doigtsTendus++;
//       });
//       s.state.action = doigtsTendus < opts.seuilAction;
//     };

//     return s;
//   }

//   // ------------------------------------------
//   // API publique
//   // ------------------------------------------
//   return {
//     // Expose l'état (lecture seule en pratique)
//     get gauche()  { return state.gauche;  },
//     get droite()  { return state.droite;  },
//     get haut()    { return state.haut;    },
//     get bas()     { return state.bas;     },
//     get action()  { return state.action;  },

//     /**
//      * Enregistre une source d'input.
//      * @param {'keyboard'|'webcam'} type
//      * @param {Object} options  Options spécifiques à la source (webcam uniquement)
//      */
//     register(type, options = {}) {
//       if (type === 'keyboard') {
//         sources['keyboard'] = createKeyboardSource();
//         console.log('[InputBus] Source "keyboard" enregistrée');
//       } else if (type === 'webcam') {
//         sources['webcam'] = createWebcamSource(options);
//         console.log('[InputBus] Source "webcam" enregistrée (en attente caméra…)');
//       } else {
//         console.warn('[InputBus] Source inconnue :', type);
//       }
//     },

//     /**
//      * Enregistre une source entièrement custom.
//      * @param {string} name  Nom unique
//      * @param {Function} tickFn  Appelée chaque frame, doit mettre à jour source.state
//      * @example
//      *   inputBus.registerCustom('manette', (s) => {
//      *     const gp = navigator.getGamepads()[0];
//      *     if (!gp) return;
//      *     s.state.gauche = gp.axes[0] < -0.5;
//      *     s.state.droite = gp.axes[0] >  0.5;
//      *     s.state.haut   = gp.buttons[0].pressed;
//      *     s.state.action = gp.buttons[2].pressed;
//      *   });
//      */
//     registerCustom(name, tickFn) {
//       const s = {
//         enabled: true,
//         state: { gauche: false, droite: false, haut: false, bas: false, action: false },
//       };
//       s.tick = () => tickFn(s);
//       sources[name] = s;
//       console.log(`[InputBus] Source custom "${name}" enregistrée`);
//     },

//     /**
//      * Active ou désactive une source à la volée.
//      * Utile pour désactiver le clavier pendant une démo webcam en classe.
//      */
//     setEnabled(name, enabled) {
//       if (sources[name]) sources[name].enabled = enabled;
//     },

//     /**
//      * À appeler UNE FOIS dans draw() avant toute lecture d'état.
//      * Met à jour toutes les sources puis fusionne.
//      */
//     tick() {
//       for (const name in sources) {
//         if (sources[name].tick) sources[name].tick();
//       }
//       merge();
//     },
//   };
// })();