// ==========================================
// CLASSE JOUEUR
// ==========================================

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 190;
    this.h = 20;
    this.speed = 8;
    this.isMoving = false;
    this.walkingFrame = 0;
    this.colorSkin = color(240, 200, 180);
    this.colorHair = color(60, 40, 20);
    this.colorUniform = color(40, 60, 120);
    this.colorPants = color(30);
    this.colorPackage = color(210, 150, 80);
    
    // Propriétés pour le saut (vue de face)
    this.vy = 0; // Vitesse verticale
    this.gravity = 0.8;
    this.jumpPower = -15;
    this.isGrounded = false;
  }

  update() {
    this.isMoving = false;
    
    // Vérifier si une popup de puzzle est active
    let popupActive = window.puzzlePopupActive || false;
    
    // Bloquer le mouvement si une popup est active
    if (!popupActive) {
      // Mouvement horizontal (toujours actif)
      if (keyIsDown(LEFT_ARROW))  { this.x -= this.speed; this.isMoving = true; }
      if (keyIsDown(RIGHT_ARROW)) { this.x += this.speed; this.isMoving = true; }
      
      // Vérifier le type de vue actuelle
      let currentViewObj = views[currentView];
      
      if (currentViewObj && currentViewObj.type === "SIDE") {
        // Vue de face : physique de plateforme avec saut
        if (keyIsDown(UP_ARROW) && this.isGrounded) {
          this.vy = this.jumpPower;
          this.isGrounded = false;
        }
        
        // Appliquer la gravité
        this.vy += this.gravity;
        this.y += this.vy;
        
        // Limiter la vitesse de chute
        this.vy = constrain(this.vy, -20, 20);
        
        // Contraintes pour la vue de face
        this.x = constrain(this.x, 45, width - 45);
        this.y = constrain(this.y, 60, height - 60);
        
        // Reset si on tombe vraiment trop bas (sous le canvas)
        if (this.y >= height - 40) {
          this.y = 96;
          this.vy = 0;
        }
      } else {
        // Vue de dessus : mouvement normal
        if (keyIsDown(UP_ARROW))    { this.y -= this.speed; this.isMoving = true; }
        if (keyIsDown(DOWN_ARROW))  { this.y += this.speed; this.isMoving = true; }
        
        this.x = constrain(this.x, 60, width - 60);
        this.y = constrain(this.y, 80, height - 80);
      }
    }

    if (this.isMoving) this.walkingFrame += 0.2;
    else this.walkingFrame = 0;
  }

  display() {
    push();
    translate(this.x, this.y);
    rectMode(CENTER);
    noStroke();
    let walkShake = sin(this.walkingFrame) * 4;
    let legStep = sin(this.walkingFrame) * 16;
    let packageBounce = abs(cos(this.walkingFrame)) * 5;

    fill(this.colorPants);
    rect(-15, 45 + legStep/2, 18, 24, 2);
    rect(15, 45 - legStep/2, 18, 24, 2);

    push();
    translate(walkShake, 0);
    fill(this.colorUniform);
    rect(0, 0, 50, 70, 5);
    rect(-28, -4, 14, 40, 2);
    rect(28, -4, 14, 40, 2);
    fill(this.colorSkin);
    ellipse(-28, 16, 16, 16);
    ellipse(28, 16, 16, 16);
    pop();

    push();
    translate(walkShake * 0.5, -48);
    fill(this.colorHair);
    ellipse(0, -7, 45, 40);
    fill(this.colorSkin);
    ellipse(0, 0, 42, 45);
    fill(this.colorHair);
    arc(0, -12, 45, 35, PI, TWO_PI);
    fill(50);
    ellipse(-9, 0, 7, 7);
    ellipse(9, 0, 7, 7);
    pop();

    push();
    translate(walkShake * 1.5, 12 - packageBounce);
    fill(this.colorPackage);
    rect(0, 0, 55, 40, 2);
    fill(255, 50, 50);
    rect(0, 0, 12, 40);
    pop();
    pop();
  }
}
