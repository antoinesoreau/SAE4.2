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
    
    // Portes personnalisées désert
    porte(300, 40, 200, 50, "couloir", 300, height - 100, {
      color: color(194, 154, 108),
      alpha: 200,
      onEnter: function(dest, x, y) {
        console.log("Entrée dans le couloir des pièges !");
      }
    });
    
    // Entree temple
    porte(300, 976, 200, 50, "entree_temple", 300, 700, {
      color: color(218, 165, 32),
      alpha: 220,
      onEnter: function(dest, x, y) {
        console.log("Message personnalisé");
      }
    });

    // teleporte salle perso
    porte(300, 660, 200, 50, "temple_5", width - 400, height - 350, {
      color: color(218, 165, 32),
      alpha: 220,
      onEnter: function(dest, x, y) {
        console.log("Message personnalisé");
      }
    });
    

    //Porte entrée ville = A ajouter chez antoine
    porte(1060, 740, 200, 50, "entree_ville", 120, 560, {
      color: color(218, 165, 32),
      alpha: 220,
      onEnter: function(dest, x, y) {
        console.log("Message personnalisé");
      }
    });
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

    // Porte de retour style désert
    porte(300, height - 40, 200, 80, "entree", 300, 100, {
      customDraw: function(x, y, w, h, options) {
        // Dessin d'une porte en forme d'arche désertique
        push();
        fill(194, 154, 108, options.alpha);
        noStroke();
        rectMode(CENTER);
        rect(x, y, w, h * 0.8);
        
        // Arc supérieur
        arc(x, y - h * 0.4, w, h * 0.6, PI, TWO_PI);
        
        // Décorations sable
        fill(238, 203, 173, options.alpha * 0.5);
        for (let i = 0; i < 5; i++) {
          circle(x - w/3 + i * w/4, y, 5);
        }
        pop();
      }
    });
  };
}