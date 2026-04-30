// ==========================================
// BIBLIOTHÈQUE DE BLOCS (Murs, Piques, Portes)
// ==========================================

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
 * * @param {number} x - Position horizontale du centre de la porte.
 * @param {number} y - Position verticale du centre de la porte.
 * @param {number} w - Largeur de la porte (en pixels).
 * @param {number} h - Hauteur de la porte (en pixels).
 * @param {string} idDest - L'identifiant (clé) de la salle de destination dans l'objet 'views'.
 * @param {number} sX - Coordonnée X où le joueur doit apparaître dans la nouvelle salle (Point de Spawn).
 * @param {number} sY - Coordonnée Y où le joueur doit apparaître dans la nouvelle salle (Point de Spawn).
 */
function porte(x, y, w, h, idDest, sX, sY, createEditable = false) {
  fill(0, 200);
  rectMode(CENTER);
  rect(x, y, w, h);
  
  // Créer un élément éditable si demandé
  if (createEditable && typeof createEditablePorte === 'function') {
    createEditablePorte(x - w/2, y - h/2, w, h, idDest, sX, sY);
  }

  if (abs(user.x - x) < w/2 + 16 && abs(user.y - y) < h/2 + 16) {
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