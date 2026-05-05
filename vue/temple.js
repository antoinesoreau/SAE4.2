
// Configuration des vues de face pour le temple
function setupTempleViews(views) {
  
  // Entrée temple
  views["entree_temple"] = new View("Couloir secret", backgroundDesertTemple, "SIDE");
  views["entree_temple"].displayContent = function() {
    // Sol
    plateforme(0, height - 300, width, 300);
    

    // Torches décoratives sur les murs
    torcheMurale(3226, 374, { scale: 1.7 });
    torcheMurale(2628, 374, { scale: 1.7 });
    torcheMurale(2026, 374, { scale: 1.7 });
    torcheMurale(1436, 374, { scale: 1.7 });
    torcheMurale(842, 374, { scale: 1.7 });
    torcheMurale(240, 374, { scale: 1.7 });

    // Mur puzzle avec stèle et porte
    // Stèle à gauche, porte/pierre à droite
    murPuzzle(1000, 400, 1200, 300, 100, 200, "temple_puzzle_1");

    
    // Porte échelle en corde vers l'entrée
    porte(46, 250, 60, 500, "entree", 300, 704, porteEchelleCorde, {});
    // Porte vers temple_2
    porte(width - 50, 400, 110, 200, "temple_2", 150, height - 200, porteTemple, {});
    // Lumière forte venant de l'extérieur
    lumiereExterieur(0, 0, 100, 100);
    // plafond
    plateforme(100, 0, width - 100, 300);
  };


  // Entrée temple
  views["temple_2"] = new View("Couloir secret", backgroundDesertTemple, "SIDE");
  views["temple_2"].displayContent = function() {
    // Sol
    plateforme(0, height - 300, width, 300);
    // plafond
    plateforme(0, 0, width, 300);

    // Torches décoratives sur les murs
    torcheMurale(3226, 374, { scale: 1.7 });
    torcheMurale(2628, 374, { scale: 1.7 });
    torcheMurale(2026, 374, { scale: 1.7 });
    torcheMurale(1436, 374, { scale: 1.7 });
    torcheMurale(842, 374, { scale: 1.7 });
    torcheMurale(240, 374, { scale: 1.7 });
    
    // Porte de retour vers entree_temple
    porte(50, 400, 110, 200, "entree_temple", width - 150, height - 200, porteTemple, {});

  };
}