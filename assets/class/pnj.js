// ========================================== CLASSE PNJ GLOBAL ==========================================
class PNJ {
    constructor(x, y, col, message = null) { 
        this.x = x; 
        this.y = y; 
        this.col = col; 
        this.message = message; 
    }
    
    display() {
        push();
        rectMode(CENTER); ellipseMode(CENTER); noStroke();
        
        // Corps / Épaules (Taille adaptée au joueur)
        fill(this.col); 
        rect(this.x, this.y, 95, 70, 10);  
        
        // Tête et cheveux
        fill('#8d5524'); ellipse(this.x, this.y, 40, 40);  
        fill(60, 40, 20); ellipse(this.x, this.y - 3, 44, 44);

        // Interaction Proximité
        let d = dist(user.x, user.y, this.x, this.y);
        if (this.message && d < 160) {
            if (keyIsPressed && (key === 'e' || key === 'E')) {
                drawBulle(this.x + 35, this.y - 65, this.message, 360);
            } else {
                // Agrandir le fond pour contenir la lettre 'E' en size 35
                fill(255); rect(this.x, this.y - 60, 64, 52, 8);
                fill(0); textSize(35); textStyle(BOLD); textAlign(CENTER, CENTER);
                text("E", this.x, this.y - 60);
            }
        }
        pop();
    }
}