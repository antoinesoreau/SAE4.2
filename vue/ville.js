// ==========================================
// VUES DE LA VILLE (TYPE TOP)
// ==========================================

// Configuration des vues pour la ville
function setupVilleViews(views) {
  
  // SALLE 1 : PLACE CENTRALE
  views["place_centrale"] = new View("Place Centrale", {
    type: 'pattern_stars',
    baseColor: color(20, 20, 40),
    starColor: color(0, 255, 255),
    density: 30
  });
  views["place_centrale"].displayContent = function() {
    // Fontaine centrale
    mur(1920, 400, 100, 100);
    
    // Bancs
    mur(1600, 350, 80, 20);
    mur(2160, 350, 80, 20);
    
    // Portes vers autres zones avec personnalisation
    porte(300, 40, 200, 50, "rue_commerce", 300, height - 100, {
      color: color(255, 100, 50),
      alpha: 180
    });
    
    porte(3540, 40, 200, 50, "quartier_residentiel", 300, height - 100, {
      color: color(50, 255, 100),
      alpha: 200
    });
  };

  // SALLE 2 : RUE DU COMMERCE
  views["rue_commerce"] = new View("Rue du Commerce", backgroundNeon, {
    bgColor: color(10, 10, 30),
    neonColor: color(255, 0, 255),
    gridSpacing: 40
  });
  views["rue_commerce"].displayContent = function() {
    // Étals de marché
    mur(800, 300, 120, 80);
    mur(1200, 300, 120, 80);
    mur(1600, 300, 120, 80);
    mur(2000, 300, 120, 80);
    mur(2400, 300, 120, 80);
    mur(2800, 300, 120, 80);
    
    // Porte de retour avec style néon
    porte(300, height - 40, 200, 80, "place_centrale", 300, 100, {
      color: color(255, 0, 255),
      alpha: 150,
      onEnter: function(dest, x, y) {
        console.log("Téléportation vers la place centrale !");
      }
    });
  };

  // SALLE 3 : QUARTIER RÉSIDENTIEL
  views["quartier_residentiel"] = new View("Quartier Résidentiel", backgroundForest, {
    skyColor: color(135, 206, 235),
    leafColor: color(50, 150, 50)
  });
  views["quartier_residentiel"].displayContent = function() {
    // Maisons
    mur(600, 200, 150, 200);
    mur(1000, 200, 150, 200);
    mur(1400, 200, 150, 200);
    mur(1800, 200, 150, 200);
    mur(2200, 200, 150, 200);
    mur(2600, 200, 150, 200);
    
    // Porte de retour avec dessin personnalisé
    porte(3540, height - 40, 200, 80, "place_centrale", 300, 100, {
      customDraw: function(x, y, w, h, options) {
        // Dessin d'une porte en forme de maison
        push();
        fill(139, 69, 19, options.alpha);
        noStroke();
        rectMode(CENTER);
        rect(x, y, w, h * 0.7);
        
        // Toit
        fill(200, 50, 50, options.alpha);
        triangle(x - w/2, y - h * 0.35, x, y - h * 0.7, x + w/2, y - h * 0.35);
        
        // Poignée
        fill(255, 215, 0, options.alpha);
        circle(x + w/4, y, 10);
        pop();
      }
    });
  };
}