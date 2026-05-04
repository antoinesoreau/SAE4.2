// ==========================================
// ÉDITEUR VISUEL - OUTIL DE DÉVELOPPEMENT
// ==========================================
// Ce fichier contient l'éditeur visuel pour placer facilement les éléments du jeu
// À supprimer pour la version finale du jeu

// Variables globales de l'éditeur
let editorMode = false;
let selectedElement = null;
let isDragging = false;
let dragOffset = { x: 0, y: 0 };
let editableElements = [];
let showGrid = false;
let gridSize = 32;

// ==========================================
// CLASSE DE BASE POUR LES ÉLÉMENTS ÉDITABLES
// ==========================================
class EditableElement {
  constructor(type, x, y, w, h) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.w = w;
    this.h = h;
    this.selected = false;
  }

  // Dessine l'élément avec surbrillance si sélectionné
  draw() {
    this.drawElement();
    
    if (this.selected) {
      noFill();
      stroke(255, 255, 0);
      strokeWeight(3);
      rect(this.x - 2, this.y - 2, this.w + 4, this.h + 4);
    }
  }

  // Vérifie si un point est dans l'élément
  contains(px, py) {
    return px >= this.x && px <= this.x + this.w &&
           py >= this.y && py <= this.y + this.h;
  }

  // Déplace l'élément
  moveTo(x, y) {
    this.x = x - this.w / 2;
    this.y = y - this.h / 2;
    
    // Alignement sur la grille si activée
    if (showGrid) {
      this.x = Math.round(this.x / gridSize) * gridSize;
      this.y = Math.round(this.y / gridSize) * gridSize;
    }
  }

  // Génère le code pour cet élément
  getCode() {
    return `${this.type}(${Math.round(this.x)}, ${Math.round(this.y)}, ${Math.round(this.w)}, ${Math.round(this.h)});`;
  }
}

// ==========================================
// CLASSES SPÉCIALISÉES POUR CHAQUE TYPE D'ÉLÉMENT
// ==========================================
class EditableMur extends EditableElement {
  constructor(x, y, w, h) {
    super('mur', x, y, w, h);
  }

  drawElement() {
    fill(80, 70, 60);
    noStroke();
    rect(this.x, this.y, this.w, this.h);
  }
}

class EditablePorte extends EditableElement {
  constructor(x, y, w, h, idDest, sX, sY, options = {}) {
    super('porte', x, y, w, h);
    this.idDest = idDest;
    this.sX = sX;
    this.sY = sY;
    this.options = options;
  }

  drawElement() {
    // Utiliser le même système de dessin que la fonction porte() normale
    const x = this.x + this.w/2;
    const y = this.y + this.h/2;
    const w = this.w;
    const h = this.h;
    
    // Valeurs par défaut
    const defaultOptions = {
      color: color(0, 200),
      sprite: null,
      customDraw: null,
      alpha: 255
    };
    
    // Fusionner les options avec les valeurs par défaut
    const porteOptions = Object.assign(defaultOptions, this.options);
    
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
  }

  getCode() {
    // Générer uniquement les coordonnées à changer
    const x = Math.round(this.x + this.w/2);
    const y = Math.round(this.y + this.h/2);
    const w = Math.round(this.w);
    const h = Math.round(this.h);
    
    return `x: ${x}, y: ${y}, w: ${w}, h: ${h}`;
  }
}

class EditablePique extends EditableElement {
  constructor(x, y, taille) {
    super('pique', x, y, taille, taille);
    this.taille = taille;
  }

  drawElement() {
    fill(200, 50, 50);
    triangle(this.x, this.y + this.taille, this.x + this.taille/2, this.y, this.x + this.taille, this.y + this.taille);
  }

  contains(px, py) {
    // Triangle hitbox simplifiée
    return px >= this.x && px <= this.x + this.taille &&
           py >= this.y && py <= this.y + this.taille;
  }

  getCode() {
    return `pique(${Math.round(this.x)}, ${Math.round(this.y)}, ${Math.round(this.taille)});`;
  }
}

class EditablePlateforme extends EditableElement {
  constructor(x, y, w, h) {
    super('plateforme', x, y, w, h);
  }

  drawElement() {
    fill(100, 80, 60);
    noStroke();
    rect(this.x, this.y, this.w, this.h);
  }
}

// ==========================================
// GESTION DE L'ÉDITEUR
// ==========================================
function toggleEditorMode() {
  editorMode = !editorMode;
  
  if (editorMode) {
    // Activer le mode éditeur
    editableElements = [];
    interceptFunctions();
    
    // Exécuter la vue actuelle pour créer les éléments éditables
    let currentViewObj = views[currentView];
    if (currentViewObj && currentViewObj.displayContent) {
      currentViewObj.displayContent();
    }
    
    // Restaurer les fonctions originales
    restoreFunctions();
    
    console.log("Mode Éditeur activé - Touche P pour désactiver");
  } else {
    // Désactiver le mode éditeur
    selectedElement = null;
    isDragging = false;
    console.log("Mode Éditeur désactivé");
  }
}

// Intercepte les fonctions originales pour créer des éléments éditables
let originalMur, originalPorte, originalPique, originalPlateforme;

function interceptFunctions() {
  // Sauvegarder les fonctions originales
  originalMur = window.mur;
  originalPorte = window.porte;
  originalPique = window.pique;
  originalPlateforme = window.plateforme;
  
  // Remplacer par des versions qui créent des éléments éditables
  window.mur = function(x, y, w, h) {
    let result = originalMur(x, y, w, h);
    createEditableMur(x, y, w, h);
    return result;
  };
  
  window.porte = function(x, y, w, h, idDest, sX, sY, options = {}, createEditable = false) {
    // Gestion de la compatibilité avec l'ancienne signature
    if (typeof options === 'boolean') {
      createEditable = options;
      options = {};
    }
    
    let result = originalPorte(x, y, w, h, idDest, sX, sY, options, createEditable);
    createEditablePorte(x - w/2, y - h/2, w, h, idDest, sX, sY, options);
    return result;
  };
  
  window.pique = function(x, y, taille) {
    let result = originalPique(x, y, taille);
    createEditablePique(x, y - taille, taille);
    return result;
  };
  
  window.plateforme = function(x, y, w, h) {
    let result = originalPlateforme(x, y, w, h);
    createEditablePlateforme(x, y, w, h);
    return result;
  };
}

function restoreFunctions() {
  if (originalMur) window.mur = originalMur;
  if (originalPorte) window.porte = originalPorte;
  if (originalPique) window.pique = originalPique;
  if (originalPlateforme) window.plateforme = originalPlateforme;
}

// ==========================================
// FONCTIONS D'EXPORTATION
// ==========================================
function copySelectedElementCode() {
  if (selectedElement) {
    let code = selectedElement.getCode();
    navigator.clipboard.writeText(code).then(() => {
      console.log("Code copié: " + code);
      showNotification("Code copié: " + code);
    });
  }
}

function exportAllElements() {
  let code = "// Éléments de la vue: " + currentView + "\n";
  code += editableElements.map(el => el.getCode()).join("\n");
  
  navigator.clipboard.writeText(code).then(() => {
    console.log("Tous les éléments copiés!");
    showNotification("Tous les éléments copiés dans le presse-papiers");
  });
}

// ==========================================
// INTERFACE UTILISATEUR
// ==========================================
function drawEditorInterface() {
  if (!editorMode) return;
  
  // Fond semi-transparent pour l'interface
  fill(0, 150);
  rect(10, 50, 400, 200);
  
  // Titre
  fill(255, 255, 0);
  textAlign(LEFT, TOP);
  textSize(20);
  text("MODE ÉDITEUR", 20, 60);
  
  // Instructions
  fill(255);
  textSize(14);
  text("P - Désactiver l'éditeur", 20, 90);
  text("Clic - Sélectionner/Déplacer un élément", 20, 110);
  text("C - Copier le code de l'élément sélectionné", 20, 130);
  text("S - Copier tous les éléments", 20, 150);
  text("G - Activer/Désactiver la grille", 20, 170);
  
  // Infos de l'élément sélectionné
  if (selectedElement) {
    fill(0, 200);
    rect(width - 320, 50, 300, 120);
    
    fill(255, 255, 0);
    textAlign(LEFT, TOP);
    textSize(16);
    text("Élément sélectionné:", width - 310, 60);
    
    fill(255);
    textSize(14);
    text("Type: " + selectedElement.type, width - 310, 85);
    text("X: " + Math.round(selectedElement.x), width - 310, 105);
    text("Y: " + Math.round(selectedElement.y), width - 310, 125);
    text("W: " + Math.round(selectedElement.w) + " H: " + Math.round(selectedElement.h), width - 310, 145);
  }
  
  // Grille si activée
  if (showGrid) {
    drawGrid();
  }
}

function drawGrid() {
  stroke(255, 50);
  strokeWeight(1);
  
  for (let x = 0; x < width; x += gridSize) {
    line(x, 0, x, height);
  }
  
  for (let y = 0; y < height; y += gridSize) {
    line(0, y, width, y);
  }
}

function showNotification(message) {
  // Notification temporaire (à améliorer si nécessaire)
  console.log(message);
}

// ==========================================
// GESTION DES ÉVÉNMENTS SOURIS
// ==========================================
function handleEditorMousePressed() {
  if (!editorMode) return;
  
  // Rechercher l'élément cliqué
  selectedElement = null;
  
  // Parcourir les éléments du dernier au premier (ordre Z)
  for (let i = editableElements.length - 1; i >= 0; i--) {
    if (editableElements[i].contains(mouseX, mouseY)) {
      selectedElement = editableElements[i];
      
      // Désélectionner les autres
      editableElements.forEach(el => el.selected = false);
      selectedElement.selected = true;
      
      // Préparer le drag
      isDragging = true;
      dragOffset.x = mouseX - selectedElement.x;
      dragOffset.y = mouseY - selectedElement.y;
      
      break;
    }
  }
  
  // Si aucun élément n'est sélectionné, désélectionner tout
  if (!selectedElement) {
    editableElements.forEach(el => el.selected = false);
  }
}

function handleEditorMouseDragged() {
  if (!editorMode || !isDragging || !selectedElement) return;
  
  selectedElement.moveTo(mouseX - dragOffset.x, mouseY - dragOffset.y);
}

function handleEditorMouseReleased() {
  if (!editorMode) return;
  
  isDragging = false;
}

// ==========================================
// GESTION DES ÉVÉNENTS CLAVIER
// ==========================================
function handleEditorKeyPressed() {
  if (key === 'p' || key === 'P') {
    toggleEditorMode();
  }
  
  if (!editorMode) return;
  
  if (key === 'c' || key === 'C') {
    copySelectedElementCode();
  }
  
  if (key === 's' || key === 'S') {
    exportAllElements();
  }
  
  if (key === 'g' || key === 'G') {
    showGrid = !showGrid;
  }
}

// ==========================================
// FONCTIONS DE CRÉATION D'ÉLÉMENTS
// ==========================================
function createEditableMur(x, y, w, h) {
  let element = new EditableMur(x, y, w, h);
  editableElements.push(element);
  return element;
}

function createEditablePorte(x, y, w, h, idDest, sX, sY, options = {}) {
  let element = new EditablePorte(x, y, w, h, idDest, sX, sY, options);
  editableElements.push(element);
  return element;
}

function createEditablePique(x, y, taille) {
  let element = new EditablePique(x, y, taille);
  editableElements.push(element);
  return element;
}

function createEditablePlateforme(x, y, w, h) {
  let element = new EditablePlateforme(x, y, w, h);
  editableElements.push(element);
  return element;
}

// ==========================================
// HOOKS POUR L'INTÉGRATION AVEC sketch.js
// ==========================================
function editorDraw() {
  if (!editorMode) return;
  
  // Dessiner tous les éléments éditables
  editableElements.forEach(element => {
    element.draw();
  });
  
  // Dessiner l'interface
  drawEditorInterface();
}

// Ces fonctions seront appelées depuis sketch.js
function editorSetup() {
  console.log("Éditeur initialisé - Appuyez sur P pour activer");
}

// Surcharge de displayContent pour ne pas afficher les éléments originaux en mode éditeur
function editorDisplayContent() {
  if (!editorMode) return;
  
  // En mode éditeur, on ne dessine que les éléments éditables
  // Les éléments originaux ne sont pas dessinés pour éviter la duplication
}
