
// Configuration des vues de face pour le temple
function setupTempleViews(views) {
  
  // Entrée temple
  views["entree_temple"] = new View("Couloir secret", backgroundDesertTemple, "SIDE");
  views["entree_temple"].displayContent = function() {
    
    

    // Torches décoratives sur les murs
    torcheMurale(3226, 584, { scale: 3 });
    torcheMurale(2628, 584, { scale: 3 });
    torcheMurale(2026, 584, { scale: 3 });
    torcheMurale(1436, 584, { scale: 3 });
    torcheMurale(842, 584, { scale: 3 });
    torcheMurale(5053, 584, { scale: 3 });
    torcheMurale(4438, 584, { scale: 3 });
    torcheMurale(3853, 584, { scale: 3 });
    
    // Mur puzzle avec stèle et porte
    // Stèle à gauche, porte/pierre à droite
    murPuzzle(2030, 800, 2600, 300, 100, 600, "temple_puzzle_1");

    
    // Porte échelle en corde vers l'entrée
    porte(158, 448, 250, 900, "entree", 300, 704, porteEchelleCorde, {});
    // Porte vers temple_2
    porte(5615, 602, 350, 600, "temple_2", 400, height - 300, porteTemple, {});
    
    // Lumière forte venant de l'extérieur
    lumiereExterieur(0, 0, 300, 300);

    // Sol
    plateforme(0, height - 300, width, 300);
    // plafond
    plateforme(300, 0, width - 300, 300);
    texte("Appuie sur MAJ pour avancer plus vite", 834, 147, 50, 0, [0, 0, 0]);  };


  // Salle 2 du temple
  views["temple_2"] = new View("Sous sol du temple Salle 1", backgroundDesertTemple, "SIDE");
  views["temple_2"].displayContent = function() {
    // Sol
    plateforme(0, height - 300, width, 300);
    // plafond
    plateforme(0, 0, width, 300);

    // Torches décoratives sur les murs
    torcheMurale(3226, 584, { scale: 3 });
    torcheMurale(2628, 584, { scale: 3 });
    torcheMurale(2026, 584, { scale: 3 });
    torcheMurale(1436, 584, { scale: 3 });
    torcheMurale(842, 584, { scale: 3 });
    torcheMurale(5053, 584, { scale: 3 });
    torcheMurale(4438, 584, { scale: 3 });
    torcheMurale(3853, 584, { scale: 3 });
    torcheMurale(5677, 584, { scale: 3 });
    
    // Porte de retour vers entree_temple
    porte(180, 600, 350, 600, "entree_temple", width - 400, height - 300, porteTemple, {});
  };
}