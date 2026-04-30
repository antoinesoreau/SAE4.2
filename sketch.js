let user;
let currentView = "entree";
let views = {};

function setup() {
  createCanvas(3840, 800);
  user = new Player(100, height / 2);
  
  // Initialiser l'éditeur si disponible
  if (typeof editorSetup === 'function') {
    editorSetup();
  }

  // ==========================================
  // CONFIGURATION DES SALLES (L'Atelier)
  // ==========================================

  // SALLE 1 : L'ENTRÉE
  views["entree"] = new View("Entrée du Temple", color(194, 178, 128));
  views["entree"].displayContent = function() {
    // Liste des blocs
    mur(1920, 0, 80, 560); // Un grand pilier du haut
    
    // Portes
    porte(300, 40, 200, 50, "couloir", 300, height - 100);
    porte(300, height - 40, 200, 50, "face_view", 120, 560);
  };

  // SALLE 2 : LE COULOIR DES PIÈGES
  views["couloir"] = new View("Couloir des Piques", color(60, 50, 40));
  views["couloir"].displayContent = function() {
    // Murs pour créer un chemin étroit
    mur(960, 64, 640, 160);
    mur(960, 576, 640, 160);
    
    // Rangée de piques
    pique(1440, 544, 48);
    pique(1920, 544, 48);
    pique(2400, 544, 48);

    // Portes
    porte(300, height - 40, 200, 80, "entree", 300, 100);
  };

  // SALLE 3 : VUE FACE (Nouvelle salle de type SIDE)
  views["face_view"] = new View("Vue de Face", color(255, 200, 150), "SIDE");
  views["face_view"].displayContent = function() {
    // Sol principal
    plateforme(0, height - 64, width, 64);
    
    // Plateformes à différents niveaux
    plateforme(480, 640, 128, 24);
    plateforme(900, 520, 700, 24);
    plateforme(880, 540, 720, 24);
    plateforme(480, 380, 180, 24);
    plateforme(280, 280, 180, 24);

    // Rangée de piques
    pique(645, 740, 48);
    pique(760, 740, 48);
    pique(600, 740, 48);
    pique(715, 740, 48);
    
    // Mur décoratif
    fill(150, 100, 50);
    rect(0, 0, 48, height);
    rect(width - 48, 0, 48, height);
    
    // Porte de retour vers l'entrée
    porte(100, 100, 80, 96, "entree", 300, height - 96);
  };
}

function draw() {
  let View = views[currentView];
  View.render();
  
  // N'afficher les blocs que si on n'est pas en mode éditeur
  if (typeof editorMode === 'undefined' || !editorMode) {
    View.displayContent(); // Affiche les blocs de la salle
  }

  // Dessiner l'éditeur si activé
  if (typeof editorDraw === 'function') {
    editorDraw();
  }

  // Ne mettre à jour le joueur que si on n'est pas en mode éditeur
  if (typeof editorMode === 'undefined' || !editorMode) {
    user.update();
    user.display();
  }
}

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

// ==========================================
// CLASSE JOUEUR (Intact)
// ==========================================

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 90;
    this.h = 120;
    this.speed = 8;
    this.isMoving = false;
    this.walkingFrame = 0;
    this.colorSkin = color(240, 200, 180);
    this.colorHair = color(60, 40, 20);
    this.colorUniform = color(40, 60, 120);
    this.colorPants = color(30);
    this.colorPackage = color(210, 150, 80);
    
    // Propriétés pour le saut (vue de face)
    this.vy = 0; // Vitesse verticale
    this.gravity = 0.8;
    this.jumpPower = -15;
    this.isGrounded = false;
  }

  update() {
    this.isMoving = false;
    
    // Mouvement horizontal (toujours actif)
    if (keyIsDown(LEFT_ARROW))  { this.x -= this.speed; this.isMoving = true; }
    if (keyIsDown(RIGHT_ARROW)) { this.x += this.speed; this.isMoving = true; }
    
    // Vérifier le type de vue actuelle
    let currentViewObj = views[currentView];
    
    if (currentViewObj && currentViewObj.type === "SIDE") {
      // Vue de face : physique de plateforme avec saut
      if (keyIsDown(UP_ARROW) && this.isGrounded) {
        this.vy = this.jumpPower;
        this.isGrounded = false;
      }
      
      // Appliquer la gravité
      this.vy += this.gravity;
      this.y += this.vy;
      
      // Limiter la vitesse de chute
      this.vy = constrain(this.vy, -20, 20);
      
      // Contraintes pour la vue de face
      this.x = constrain(this.x, 45, width - 45);
      this.y = constrain(this.y, 60, height - 60);
      
      // Reset si on tombe vraiment trop bas (sous le canvas)
      if (this.y >= height - 40) {
        this.y = 96;
        this.vy = 0;
      }
    } else {
      // Vue de dessus : mouvement normal
      if (keyIsDown(UP_ARROW))    { this.y -= this.speed; this.isMoving = true; }
      if (keyIsDown(DOWN_ARROW))  { this.y += this.speed; this.isMoving = true; }
      
      this.x = constrain(this.x, 60, width - 60);
      this.y = constrain(this.y, 80, height - 80);
    }

    if (this.isMoving) this.walkingFrame += 0.2;
    else this.walkingFrame = 0;
  }

  display() {
    push();
    translate(this.x, this.y);
    rectMode(CENTER);
    noStroke();
    let walkShake = sin(this.walkingFrame) * 4;
    let legStep = sin(this.walkingFrame) * 16;
    let packageBounce = abs(cos(this.walkingFrame)) * 5;

    fill(this.colorPants);
    rect(-15, 45 + legStep/2, 18, 24, 2);
    rect(15, 45 - legStep/2, 18, 24, 2);

    push();
    translate(walkShake, 0);
    fill(this.colorUniform);
    rect(0, 0, 50, 70, 5);
    rect(-28, -4, 14, 40, 2);
    rect(28, -4, 14, 40, 2);
    fill(this.colorSkin);
    ellipse(-28, 16, 16, 16);
    ellipse(28, 16, 16, 16);
    pop();

    push();
    translate(walkShake * 0.5, -48);
    fill(this.colorHair);
    ellipse(0, -7, 45, 40);
    fill(this.colorSkin);
    ellipse(0, 0, 42, 45);
    fill(this.colorHair);
    arc(0, -12, 45, 35, PI, TWO_PI);
    fill(50);
    ellipse(-9, 0, 7, 7);
    ellipse(9, 0, 7, 7);
    pop();

    push();
    translate(walkShake * 1.5, 12 - packageBounce);
    fill(this.colorPackage);
    rect(0, 0, 55, 40, 2);
    fill(255, 50, 50);
    rect(0, 0, 12, 40);
    pop();
    pop();
  }
}

// ==========================================
// CLASSE SALLE
// ==========================================

class View {
  constructor(name, bgColor, type = "TOP") {
    this.name = name;
    this.bgColor = bgColor;
    this.type = type; // "TOP" (View de dessus) ou "SIDE" (View de face/plateforme)
    this.displayContent = function() {}; 
  }

  render() {
    background(this.bgColor);
    
    // Interface utilisateur (Bandeau titre)
    fill(0, 80);
    noStroke();
    rect(0, 0, width, 40);
    
    fill(255);
    textAlign(CENTER, CENTER);
    textSize(18);
    // On affiche le nom et le type de View pour le debug
    text(`${this.name} (${this.type === "TOP" ? "View de dessus" : "View de face"})`, width / 2, 20);
  }
}

function star(x, y, r1, r2, n) {
  let angle = TWO_PI / n;
  let halfAngle = angle / 2.0;
  beginShape();
  for (let a = 0; a < TWO_PI; a += angle) {
    let sx = x + cos(a) * r2;
    let sy = y + sin(a) * r2;
    vertex(sx, sy);
    sx = x + cos(a + halfAngle) * r1;
    sy = y + sin(a + halfAngle) * r1;
    vertex(sx, sy);
  }
  endShape(CLOSE);
}

// ==========================================
// GESTIONNAIRES D'ÉVÉNEMENTS POUR L'ÉDITEUR
// ==========================================
function mousePressed() {
  if (typeof handleEditorMousePressed === 'function') {
    handleEditorMousePressed();
  }
}

function mouseDragged() {
  if (typeof handleEditorMouseDragged === 'function') {
    handleEditorMouseDragged();
  }
}

function mouseReleased() {
  if (typeof handleEditorMouseReleased === 'function') {
    handleEditorMouseReleased();
  }
}

function keyPressed() {
  if (typeof handleEditorKeyPressed === 'function') {
    handleEditorKeyPressed();
  }
}