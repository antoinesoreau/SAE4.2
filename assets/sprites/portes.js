// ==========================================
// DESIGNS DE PORTE - Fonctions personnalisées
// ==========================================

// Design de porte de temple (porte 2D détaillée)
function porteTemple(x, y, w, h, options) {
  // Dessin d'une porte 2D détaillée
  push();
  translate(x, y);
  
  // Cadre de la porte
  fill(139, 69, 19, options.alpha);
  noStroke();
  rectMode(CENTER);
  rect(0, 0, w, h);
  
  // Intérieur de la porte (plus sombre)
  fill(101, 67, 33, options.alpha);
  rect(0, 0, w * 0.8, h * 0.9);
  
  // Panneaux décoratifs
  fill(160, 82, 45, options.alpha);
  // Panneau supérieur
  rect(0, -h * 0.25, w * 0.6, h * 0.15);
  // Panneau inférieur
  rect(0, h * 0.25, w * 0.6, h * 0.15);
  
  // Poignée de porte
  fill(255, 215, 0, options.alpha);
  circle(w * 0.3, 0, 8);
  
  // Serrure
  fill(105, 105, 105, options.alpha);
  rect(0, 0, 6, 12);
  
  // Charnières
  fill(105, 105, 105, options.alpha);
  rect(-w * 0.35, -h * 0.3, 4, 8);
  rect(-w * 0.35, h * 0.3, 4, 8);
  
  // Ombre pour effet 3D
  fill(0, 0, 0, options.alpha * 0.3);
  rect(2, 2, w * 0.8, h * 0.9);
  
  pop();
}