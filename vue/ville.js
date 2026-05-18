// ========================================== VARIABLES GLOBALES - VUE VILLE ==========================================
let pnj = [];
let monFeu;
let sonFeu;
const VILLE_WIDTH = 5760;
const VILLE_HEIGHT = 1200;

// Couleurs du désert
const desertColor = '#edc9af';
const houseColor = '#d2b48c';
const toitColor = '#a0522d';

// Dimensions des PNJ
const PNJ_WIDTH = 60;
const PNJ_HEIGHT = 90;

// ========================================== CHARGEMENT DES RESSOURCES ==========================================

function preload() {
    sonFeu = loadSound('assets/sounds/sonFeu.mp3');  // Charger le son du feu
}

// ========================================== INITIALISATION DE LA VILLE ==========================================

// Fonction d'initialisation du village et de ses PNJ

function setupVilleViews(views) {

    // Créer la vue principale du village
    views["entree_ville"] = new View("La Ville", '#ffedbc', "TOP");

    // Réinitialiser le tableau des PNJ 
    pnj = [];

    // Créer le feu de camp au centre du village avec son associé
    monFeu = new Feu(1500, 750, sonFeu);
    if (sonFeu) {
        sonFeu.loop();           // Démarrer la boucle audio du feu
        sonFeu.setVolume(0);     // Volume initial à 0 
    }

    //=========================================== POSITION ET PROPRIÉTÉS DES PNJ =======================================================================

    let dataPNJ = [
        { x: 700, y: 900, color: color(180, 2, 60), message: "Bienvenue dans le village !" },
        { x: 1150, y: 975, color: color(20, 90, 20), message: "Salutations, voyageur !" },
        { x: 3300, y: 870, color: color(170, 100, 150), message: "Le désert est redoutable..." },
        { x: 5000, y: 930, color: color(200, 140, 80), message: "Voyageur, tu es au cœur du désert" },
    ];

    let dataPNJ2 = [
        { x: 1400, y: 510, color: color(150, 20, 100) },           // Fond centre-gauche
        { x: 2880, y: 410, color: color(100, 150, 200) },          // Fond centre
        { x: 4000, y: 500, color: color(150, 20, 100) },           // Fond centre-droit
        { x: 5400, y: 460, color: color(150, 20, 100) },            // Fond droit
        { x: 2900, y: 600, color: color(150, 20, 100) },             //centre
    ];

    // Création des PNJ à partir des données 
    for (let d of dataPNJ) {
        pnj.push(new PNJ(d.x, d.y, d.color, d.message));
    }

    for (let d of dataPNJ2) {
        pnj.push(new PNJ(d.x, d.y, d.color));
    }

    // ========================================== RENDU GRAPHIQUE DE LA VILLE ==========================================

    // Fonction appelée à chaque frame pour afficher la ville et gérer les interactions

    views["entree_ville"].displayContent = function () {
        push();
        resetMatrix();      // Bloquer les positions des autres vues pour éviter décalage
        rectMode(CORNER);   // Forcer le dessin à partir du coin supérieur gauche
        ellipseMode(CENTER);
        textAlign(LEFT, BASELINE);

        // ========= Ciel =================
        background('#ffedbc');

        // ========== SOL DU DÉSERT ==========

        noStroke();
        fill(desertColor);
        rect(0, 450, VILLE_WIDTH, 750);  // Rectangle couvrant toute la largeur

        // ========== DUNES DU DÉSERT ==========

        fill('#e2bc8a');
        for (let i = 0; i < VILLE_WIDTH; i += 1500) {
            arc(i + 600, 450, 1500, 225, PI, 0);  // Demi-cercles progressifs
        }

        // ========== MAISONS DU VILLAGE ==========

        drawDesertMaison(300, 135, 600, 450, 30);    // Maison 1 (gauche)
        drawDesertMaison(1800, 225, 600, 600);       // Maison 2
        drawDesertMaison(3000, 150, 600, 450, 30);   // Maison 3
        drawDesertMaison(4200, 180, 600, 600);       // Maison 4 (droite)

        // ========== PNJ ==========
        // Afficher tous les PNJ du village
        for (let p of pnj) {
            p.display();  // Chaque PNJ gère son propre affichage et ses interactions
        }

        // ========== PORTE DE RETOUR À L'ENTRÉE ==========
        // Dessiner la porte visuellement
        push();
        fill(218, 165, 32, 220);
        stroke(120, 80, 20);
        rect(15, 615, 75, 300, 9);
        pop();

        // si le joueur touche la porte, le ramener à l'entrée
        if (typeof user !== 'undefined' &&
            user.x >= 15 && user.x <= 90 &&      // Vérifie X dans la zone de la porte
            user.y >= 615 && user.y <= 915) {    // Vérifie Y dans la zone de la porte
            currentView = "entree";              // Changer vers la vue d'entrée
            user.x = 1785;                       // Repositionner le joueur à l'entrée
            user.y = 1005;
        }

        // ========== FEU DE CAMP ==========
        // Afficher le feu
        monFeu.display();

        // ================Cactus =====================
        drawCactus(2600, 700, 1.5);  // Cactus centre-gauche
        drawCactus(4000, 900, 1);    // Cactus centre
        drawCactus(5000, 700, 1.2); // Cactus centre-droit


        texte("Appuie sur E pour interagir avec des villageois", 1866, 1010, 50, 0, [0, 0, 0]);

        pop(); // Restaurer les paramètres (fin de la vue)
    };
}

// ========================================== FONCTION DE DESSIN DES MAISONS ==========================================

function drawDesertMaison(x, y, w, h, windowLift = 0) {
    push();
    rectMode(CORNER);

    // ========== MUR PRINCIPAL ==========
    fill(210, 180, 140);
    rect(x, y, w, h, 5);  // Rectangle arrondi pour la maison

    // ========== TOIT ==========
    fill(160, 82, 45);
    rect(x - 5, y - 10, w + 10, 20);  // Barre plate sur le haut (toit)

    // ========== PORTE D'ENTRÉE ==========
    fill(92, 64, 51);
    let doorLarg = 165;
    let doorH = 210;
    rect(x + w / 2 - doorLarg / 2, y + h - doorH, doorLarg, doorH);

    // ========== FENÊTRES ==========
    // rebords des fenêtres
    fill(139, 90, 43);

    let windowSize = 120;                           // Taille des fenêtres
    let windowOffsetY = y + h * 0.25 - windowLift;  // Hauteur 
    let leftWindowX = x + w * 0.25 - windowSize / 2;   // Position fenêtre gauche 
    let rightWindowX = x + w * 0.75 - windowSize / 2;  // Position fenêtre droite 

    // Cadre gauche
    rect(leftWindowX, windowOffsetY, windowSize, windowSize, 6);
    // Cadre droite
    rect(rightWindowX, windowOffsetY, windowSize, windowSize, 6);

    // Vitres des fenêtres 
    fill(255, 191, 0);
    // Vitre gauche
    rect(leftWindowX + 5, windowOffsetY + 5, windowSize - 10, windowSize - 10, 6);
    // Vitre droite
    rect(rightWindowX + 5, windowOffsetY + 5, windowSize - 10, windowSize - 10, 6);

    pop();
}

// ========================================== FONCTION DE DESSIN DES CACTUS ==========================================

function drawCactus(x, y, scale = 1) {
    push();
    rectMode(CENTER);
    noStroke();

    let cGreen = color(76, 120, 68);
    let sGreen = color(50, 80, 45);

    // Tronc
    fill(cGreen);
    rect(x, y - (75 * scale), 30 * scale, 150 * scale, 5);

    // Bras Gauche
    rect(x - (25 * scale), y - (90 * scale), 40 * scale, 15 * scale); // horizontal
    rect(x - (45 * scale), y - (120 * scale), 20 * scale, 70 * scale, 4); // vertical

    // Bras Droit
    rect(x + (20 * scale), y - (60 * scale), 30 * scale, 15 * scale);
    rect(x + (35 * scale), y - (85 * scale), 20 * scale, 60 * scale, 4);

    // Quelques épines (petits carrés)
    pop();
}

// ========================================== CLASSE PNJ ==========================================
// Représente un Personnage Non-Joueur du village
// La taille ajuste en fonction de la position Y (profondeur/perspective)

class PNJ {
    constructor(x, y, col, message = null) {
        this.x = x;
        this.y = y;
        this.col = col;
        this.message = message;
    }

    // ========== CALCUL DE L'ÉCHELLE EN FONCTION DE LA PROFONDEUR ==========
    // Plus le PNJ est bas (Y grand), plus il est grand (perspective de profondeur)
    getScale() {
        return map(this.y, 300, VILLE_HEIGHT, 0.4, 1.8);
    }

    display() {
        push();
        rectMode(CENTER);

        // ========== CALCUL DE L'ÉCHELLE ET DES DIMENSIONS ==========
        let scale = this.getScale();  // Récupérer l'échelle basée sur Y
        let w = PNJ_WIDTH * scale;    // Largeur ajustée
        let h = PNJ_HEIGHT * scale;   // Hauteur ajustée

        // ========== CORPS DU PNJ ==========
        fill(80, 50, 20);
        rect(this.x - w / 4, this.y + h, w / 2 - 5, h / 2, 5);
        rect(this.x + w / 4, this.y + h, w / 2 - 5, h / 2, 5);

        fill(this.col);
        rect(this.x, this.y + h / 2, w, h, 8);  // Corps carré arrondi avec dimension ajustée



        // ========== TÊTE DU PNJ ==========
        fill('#8d5524');
        ellipse(this.x, this.y - 50 * scale + h / 2, 40 * scale, 45 * scale);  // Tête proportionnelle

        // ========== VISAGE SIMPLIFIÉ ==========
        fill(255, 240, 200);
        rect(this.x, this.y - 60 * scale + h / 2, 50 * scale, 12 * scale, 2);  // Visage proportionnel


        // =============================== INTERACTION AVEC LE JOUEUR ==========================================

        // =============================== INTERACTION DANS LA CLASSE PNJ ==========================================
        let d = dist(user.x, user.y, this.x, this.y);
        let proximiter = 150;

        if (this.message && d < proximiter) {
            let bulleX = this.x + 30 * scale;
            let bulleY = this.y - 70 * scale;

            if (!(keyIsPressed && (key === 'e' || key === 'E'))) {
                //Ne rien faire
            } else {
                // Le message réel
                drawBulle(bulleX, bulleY, this.message, 250);
            }
        }
        pop();
    }
}

// ========================================== CLASSE FEU ==========================================
// Représente un feu de camp avec ses bûches, flammes et audio
class Feu {
    constructor(x, y, sound) {
        this.x = x;
        this.y = y;
        this.sound = sound;
    }

    display() {
        push();
        translate(this.x, this.y);  // Placer le repère au centre du feu

        // ========== DESSINER LES BÛCHES ==========
        fill(101, 67, 33);
        rectMode(CENTER);


        push();
        rotate(PI / 4);              // Rotation de 45°
        rect(0, 0, 45, 85);          // Première bûche
        rotate(PI / 2);              // Rotation de 90° 
        rect(0, 0, 45, 85);          // Deuxième bûche 
        pop();

        // ========== GESTION DE L'AUDIO ==========
        // Calculer la distance entre le joueur et le feu
        let d = dist(user.x, user.y, this.x, this.y);

        // Ajuster le volume du son en fonction de la proximité du joueur
        if (this.sound) {
            if (d < 300) {
                // Joueur à proximité : augmenter progressivement le volume
                let volume = map(d, 0, 300, 1, 0);
                this.sound.setVolume(volume, 0.08);
            } else {
                // Joueur trop loin : couper le son progressivement
                this.sound.setVolume(0, 0.08);
            }
        }

        // ========== DESSINER LES FLAMMES ==========

        noStroke(); // Pas de contour pour les flammes

        // Flamme ROUGE 
        fill(255, 50, 0, 180);
        let hRouge = 120;
        triangle(-52, 0, 52, 0, 0, -hRouge);

        // Flamme ORANGE 
        fill(255, 150, 0, 200);
        let hOrange = 80;
        triangle(-35, 0, 35, 0, 0, -hOrange);

        // Flamme JAUNE 
        fill(255, 255, 100);
        let hJaune = 45;
        triangle(-18, 0, 18, 0, 0, -hJaune);

        pop();
    }
}

// ========================================== FONCTION DE DESSIN DES BULLES ======================================

function drawBulle(x, y, texte, largeur = 380) {
    push();
    textSize(25); // Taille de texte pour les bulles
    let paddingX = 20;
    let paddingY = 20;
    let txtWidth = largeur - (paddingX * 2);

    // Calculer la hauteur nécessaire en fonction de la longueur du texte
    let txtHeight = ceil(textWidth(texte) / txtWidth) * 30 + (paddingY * 2);
    if (txtHeight < 80) txtHeight = 80; // Hauteur minimale

    // Le petit triangle (la queue de la bulle)
    fill(255);
    stroke(0);
    strokeWeight(2);
    triangle(x, y, x + 10, y - 15, x + 25, y - 15);

    // Le corps de la bulle (Rectangle arrondi)
    rectMode(CORNER);
    rect(x - 20, y - txtHeight - 15, largeur, txtHeight, 20);

    // Le texte
    noStroke();
    fill(0);
    textAlign(LEFT, TOP);
    text(texte, x - 20 + paddingX, y - txtHeight + paddingY, txtWidth, txtHeight - (paddingY * 2));
    pop();
}

// ========================================== FONCTION BIBLIOTHÈQUE ==========================================
function biblioView(views) {

    // Créer la vue de la bibliothèque
    views["entree_bliblio"] = new View("La bibliothèque", '#ffedbc', "TOP");

    // Définir le rendu graphique de la bibliothèque
    views["entree_bliblio"].displayContent = function () {
        push();
        resetMatrix();
        rectMode(CORNER);
        textAlign(LEFT, BASELINE);

        // ========== FOND DE LA BIBLIOTHÈQUE ==========
        background('#ffedbc');

        // ========== DESSINER LES ÉTAGÈRES ==========

        fill('#d2b48c');  // Couleur beige clair pour les étagères
        for (let i = 0; i < width; i += 200) {
            rect(i, 100, 150, height - 200, 5);  // Étagères verticales
        }

        // ========== DESSINER LES LIVRES ==========

        fill('#8b4513');  // Couleur marron pour les livres
        for (let i = 0; i < width; i += 200) {
            // Ajouter plusieurs livres par étagère
            for (let j = 0; j < height - 200; j += 30) {
                rect(i + 10, 110 + j, 130, 20, 2);  // Petits rectangles arrondie = livres
            }
        }

        // ========== DESSINER LE SOL ==========

        fill('#c0c0c0');
        rect(0, height - 100, width, 100);
        pop();
    };
}




