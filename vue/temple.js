
// Configuration des vues de face pour le temple
function setupTempleViews(views) {
  
  // Entrée temple
  views["entree_temple"] = new View("Couloir secret", {
    type: 'gradient',
    color1: color(255, 200, 150),
    color2: color(200, 150, 100),
    direction: 'vertical'
  }, "SIDE");
  views["entree_temple"].displayContent = function() {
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
    
    // Porte de retour 2D vers l'entrée
    porte(100, 100, 80, 96, "entree", 300, height - 96, porteTemple);
  };
}