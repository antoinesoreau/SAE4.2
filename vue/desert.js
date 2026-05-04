// ==========================================
// VUES DE DESSUS (TYPE TOP)
// ==========================================

// Configuration des vues de dessus pour le désert
function setupDesertViews(views) {
  
  // SALLE 1 : L'ENTRÉE
  views["entree"] = new View("Desert", backgroundDesert, {
    skyColor: color(255, 220, 150),
    sandColor: color(238, 203, 173)
  });
  views["entree"].displayContent = function() {
    // Liste des blocs
    mur(1920, 0, 80, 560); // Un grand pilier du haut
    
    // Portes
    porte(300, 40, 200, 50, "couloir", 300, height - 100);
    porte(300, height - 40, 200, 50, "entree_temple", 120, 560);
  };

  // SALLE 2 : LE COULOIR DES PIÈGES
  views["couloir"] = new View("Couloir des Piques", {
    type: 'pattern_lines',
    baseColor: color(60, 50, 40),
    lineColor: color(80, 70, 60),
    spacing: 30,
    angle: 45
  });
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
}