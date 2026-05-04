// // Tableau des PNJ du village vide + couleur des éléments 
// let pnj = [];
// let monFeu;
// let sonFeu;
// const desertColor = '#edc9af';
// const houseColor = '#d2b48c';
// const toitColor = '#a0522d';

// //Taille des onj
// const PNJ_WIDTH = 60;
// const PNJ_HEIGHT = 90;

// function preload() {
//     sonFeu = loadSound('assets/crepitementFeu.mp3');
// }

// //Fobction d'initialisation du village et de ses PNJ
// function setupVillage() {
//     views["village"] = new View("Le Village", color('#ffedbc'), "TOP");

//     // On vide le tableau au cas où setupVillage est appelé deux fois
//     pnj = [];
//     monFeu = new Feu(1000, 500);
//     sonFeu.loop(); // Faire jouer le son en boucle
//     sonFeu.setVolume(0); // le son est à 0 au départ 

//     //Position et couleur des PNJ
//     let dataPNJ = [
//         { x: 800, y: 600, color: color(180, 2, 60), message: "Bienvenue dans le village !" },
//         { x: 1500, y: 650, color: color(20, 90, 20), message: "Salutations, voyageur !" },
//         { x: 2200, y: 580, color: color(170, 100, 150), message: "Le désert est redoutable..." },
//         { x: 3200, y: 620, color: color(200, 140, 80), message: "Voyageur, tu es au cœur du désert" },
//         { x: 3400, y: 640, color: color(20, 140, 80), message: "Tu es bientôt au temple !" }
//     ];

//     // Création des PNJ à partir des données 
//     for (let d of dataPNJ) {
//         pnj.push(new PNJ(d.x, d.y, d.color, d.message));
//     }

//     // Fonction d'affichage du village
//     views["village"].displayContent = function () {
//         push();
//         resetMatrix();      // Viens bloquer les positions des autres fichiers pour éviter un décalage des élements
//         rectMode(CORNER);   // Force le dessin a partir du coin de l'écran
//         ellipseMode(CENTER);
//         textAlign(LEFT, BASELINE);

//         // couleur du ciel 
//         background('#ffedbc');

//         // dessiner le sol
//         noStroke();
//         fill(desertColor);
//         rect(0, 300, 3840, 500);

//         // dessiner les dunes
//         fill('#e2bc8a');
//         for (let i = 0; i < 3840; i += 1000) {
//             arc(i + 400, 300, 1000, 150, PI, 0);
//         }

//         // dessiner les maisons
//         drawDesertMaison(900, 220, 200, 130);
//         drawDesertMaison(1900, 200, 250, 150);
//         drawDesertMaison(2900, 240, 180, 110);

//         // dessiner les PNJ
//         for (let p of pnj) {
//             p.display();
//         }

//         // dessiner le mur de retour
//         fill(0);
//         rect(0, 350, 50, 250);

//         // si le joueur touche le mur de retour, on le téléporte à l'entrée du village
//         if (typeof user !== 'undefined' && user.x < 60) {
//             currentView = "entree";
//             user.x = 3700;
//         }

//         monFeu.display();

//         pop(); // Restaure les paramètres pour ne pas casser le code des autres
//     };
// }

// // Fonction de dessin d'une maison du désert
// function drawDesertMaison(x, y, w, h) {
//     push();
//     rectMode(CORNER); // Sécurité
//     fill(houseColor);
//     rect(x, y, w, h, 5);
//     fill(toitColor);
//     rect(x - 5, y, w + 10, 15);
//     fill(40);
//     rect(x + w / 2 - 20, y + h - 50, 40, 50);
//     fill(255, 230, 150);
//     ellipseMode(CENTER);
//     ellipse(x + w * 0.25, y + h * 0.35, 30, 30);
//     ellipse(x + w * 0.75, y + h * 0.35, 30, 30);
//     pop();
// }

// // Classe de base pour les PNJ du village
// class PNJ {
//     constructor(x, y, col, message) {
//         this.x = x;
//         this.y = y;
//         this.col = col;
//         this.message = message;
//     }

//     display() {
//         push();
//         rectMode(CENTER);
//         fill(this.col);
//         rect(this.x, this.y + PNJ_HEIGHT / 2, PNJ_WIDTH, PNJ_HEIGHT, 8);
//         fill('#8d5524');
//         ellipse(this.x, this.y - 50 + PNJ_HEIGHT / 2, 40, 45);
//         fill(255, 240, 200);
//         rect(this.x, this.y - 60 + PNJ_HEIGHT / 2, 50, 12, 2);

//         //savoir si le joueur est proche du PNJ pour afficher les éléments d'interaction

//         let d = dist(user.x, user.y, this.x, this.y);

//         if (d < 100) {
//             // Afficher l'invite d'appuyer sur E uniquement si E n'est pas enfoncé
//             //A voir pour remplacer le clavier par une manette
//             if (!(keyIsPressed && (key === 'e' || key === 'E'))) {
//                 fill(0);
//                 textAlign(CENTER);
//                 textSize(12);
//                 text("Appuyez sur 'E' pour parler", this.x - 60, this.y - 80);
//             } else {
//                 // Lorsqu'on appuie sur E, remplacer le message par le dialogue
//                 fill(0);
//                 textAlign(CENTER);
//                 textSize(12);
//                 text(this.message, this.x - 60, this.y - 80);
//             }
//         }

// //         if(d < 100) {
// //             if(gamepadButtonPressed(0)) {
// //                 fill(0);
// //                 textAlign(CENTER);
// //                 textSize(12);
// //                 text(this.message, this.x - 60, this.y - 80);
// //             } else {
// //                 fill(0);
// //                 textAlign(CENTER);
// //                 textSize(12);
// //                 text("Appuyez sur le bouton A", this.x - 60, this.y - 80);
// //             }
// //         }

//         pop();
//     }
// }

// class Feu {
//     constructor(x, y) {
//         this.x = x;
//         this.y = y;
//     }

//     display() {

//         push();
//         translate(this.x, this.y);

//         // Dessin des bûches
//         fill(101, 67, 33); 
//         rectMode(CENTER);
//         // On croise deux rectangles pour faire une croix
//         push();
//         rotate(PI / 4);
//         rect(0, 0, 40, 100);
//         rotate(PI / 2);
//         rect(0, 0, 40, 100);
//         pop();


//         // Calcul de le distance pour déclencher le son
//         let d = dist(user.x, user.y, this.x, this.y);

//         if(d < 300) {
//             // Plus le joueur est proche, plus le son est fort
//             let volume = map(d, 0, 500, 1, 0);
//             sonFeu.setVolume(volume);
//         } else {
//             sonFeu.setVolume(0);
//         }

//         // dessin des flammes
//         noStroke();
        
//         // Flamme rouge 
//         fill(255, 50, 0, 180);
//         let hRouge = 120; 
//         triangle(-50, 0, 50, 0, 0, -hRouge);

//         // Flamme orange 
//         fill(255, 150, 0, 200);
//         let hOrange = 80;
//         triangle(-35, 0, 35, 0, 0, -hOrange);
        
//         // Flamme jaune
//         fill(255, 255, 100);
//         let hJaune = 50;
//         triangle(-20, 0, 20, 0, 0, -hJaune);

//         pop();
//     }
// }