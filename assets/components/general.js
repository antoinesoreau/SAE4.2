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

function mur(x, y, w, h, createEditable = false) {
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
  fill(100, 80, 60);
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