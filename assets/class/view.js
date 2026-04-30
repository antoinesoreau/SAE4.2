// ==========================================
// CLASSE SALLE (View)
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
