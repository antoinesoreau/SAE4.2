// ========================================== VARIABLES GLOBALES - VUE VILLE ==========================================
let pnj = [];
let pnjBiblio = [];
let monFeu;
let sonFeu;
let applaudis;
let sonApplaudis;
let sonBiblio;          //  Son de réponse du Maître des lieux
let voix;               // Instance de reconnaissance vocale
let maitreParle = false;        //  true pendant que le son joue
let afficherBulleMaitre = false; // true pour afficher la bulle de réponse
let tempsBulleMaitre = 0;        // timestamp du déclenchement


const VILLE_WIDTH = 5760;
const VILLE_HEIGHT = 1200;

const desertColor = '#edc9af';
const desertRouteColor = '#e2bc8a';

// Variables pour ton système d'interrupteur (Touche L)
let courantRétabli = false; // Tout est éteint par défaut quand on arrive !
const INTERRUPTEUR_X = 400;
const INTERRUPTEUR_Y = 200;

let affichageBulleLevier = false;
let tpsBulleLevier = 0;
let toucheLongeeEnfoncee = false;
let voixAutorisee = false;

voix = new Voix();
voix.ajouterMotCle(["bonjour", "salam"], () => { /* jouer le son */ });

window.addEventListener('pointerdown', () => { voixAutorisee = true; }, { once: true, capture: true });
window.addEventListener('keydown', () => { voixAutorisee = true; }, { once: true, capture: true });

// ========================================== CHARGEMENT DES RESSOURCES ==========================================
function preload() {
    sonFeu = loadSound('assets/sounds/sonFeu.mp3');
    sonApplaudis = loadSound('assets/sounds/sonApplaudis.wav');
    // Son de la bibliothèque lorsqu'on se tient devant le Maître au bureau
    sonBiblio = loadSound('assets/sounds/sonBiblio.mp3');
}

// ========================================== INITIALISATION DE LA VILLE & SES SALLES ==========================================
function setupVilleViews(views) {

    // -------------------------------------------------------------------------
    // SALLE 1 : LA VILLE GLOBALE
    // -------------------------------------------------------------------------
    views["entree_ville"] = new View("La Ville", '#ffedbc', "TOP");
    pnj = [];

    // Initialisation du feu fixe au centre
    monFeu = new Feu(2880, 620);
    if (sonFeu) {
        sonFeu.loop();
        sonFeu.setVolume(0);
    }

    // Coordonnées des PNJ de la ville
    let dataPNJ = [
        { x: 1000, y: 620, color: color(180, 2, 60), message: "Bienvenue dans le village !" },
        { x: 1420, y: 950, color: color(20, 90, 20), message: "Salutations, voyageur !" },
        { x: 3400, y: 620, color: color(170, 100, 150), message: "Le désert est redoutable..." },

        // LE PNJ DU DÉSERT (Placé juste devant l'entrée de la bibliothèque à la fin du chemin !)
        { x: 5300, y: 1000, color: color(0, 120, 120), message: "La bibliothèque est plongée dans le noir..." },
    ];

    let dataPNJ2 = [
        { x: 1420, y: 350, color: color(150, 20, 100) },
        { x: 2600, y: 650, color: color(100, 150, 200) },
        { x: 3720, y: 350, color: color(150, 20, 100) },
    ];

    for (let d of dataPNJ) pnj.push(new PNJ(d.x, d.y, d.color, d.message));
    for (let d of dataPNJ2) pnj.push(new PNJ(d.x, d.y, d.color));


    // -------------------------------------------------------------------------
    // INITIALISATION DES PNJ DE LA BIBLIOTHÈQUE GÉANTE
    // -------------------------------------------------------------------------
    pnjBiblio = [];

    // Le Maître des lieux (Au centre)
    pnjBiblio.push(new PNJ(2880, 380, color(0, 80, 150)));

    // Archivistes secondaires à l'intérieur
    pnjBiblio.push(new PNJ(800, 700, color(80, 80, 80), "Cette allée contient l'histoire des nomades."));
    pnjBiblio.push(new PNJ(1400, 350, color(100, 100, 50), "Ne faites pas de bruit, le Maître veille au grain..."));
    pnjBiblio.push(new PNJ(4200, 400, color(10, 200, 110), "Chut ! C'est la section des grimoires..."));

    //Initialisation de la reconnaissance vocale

    voix = new Voix();

    // Les mots déclencheurs → réponse du Maître des lieux
    voix.ajouterMotCle(["bonjour", "salam"], () => {

        // Vérifie qu'on est bien dans la bibliothèque et que le son ne joue pas déjà
        if (currentView !== "bibliotheque") return;
        if (maitreParle) return;

        // Calcule la distance entre le joueur et le Maître (pnjBiblio[0] = Maître)
        let maitre = pnjBiblio[0];
        let d = dist(user.x, user.y, maitre.x, maitre.y);
        if (d > 600) return; // Trop loin, le Maître ne répond pas

        // Jouer le son
        if (sonBiblio && !sonBiblio.isPlaying()) {
            sonBiblio.play();
            maitreParle = true;
            afficherBulleMaitre = true;
            tempsBulleMaitre = millis();

            // Remettre maitreParle à false quand le son est terminé
            sonBiblio.onended(() => {
                maitreParle = false;
            });
        }
    });

    // Rendu de la Ville
    views["entree_ville"].displayContent = function () {
        push();
        rectMode(CORNER); ellipseMode(CENTER);
        background(desertColor);

        // Chemins
        noStroke(); fill(desertRouteColor);
        rect(0, 500, VILLE_WIDTH, 250);
        rect(1300, 0, 250, VILLE_HEIGHT);
        rect(3600, 0, 250, VILLE_HEIGHT);

        // Barrières de rochers
        drawRocherTop(1350, 60, 1.6); drawRocherTop(1425, 60, 1.5); drawRocherTop(1500, 60, 1.7);
        drawRocherTop(1350, 1140, 1.6); drawRocherTop(1425, 1140, 1.5); drawRocherTop(1500, 1140, 1.7);
        drawRocherTop(3650, 60, 1.6); drawRocherTop(3725, 60, 1.5); drawRocherTop(3800, 60, 1.7);
        drawRocherTop(3650, 1140, 1.6); drawRocherTop(3725, 1140, 1.5); drawRocherTop(3800, 1140, 1.7);

        // Maisons
        drawDesertMaisonTop(300, 40, 600, 450);
        drawDesertMaisonTop(1600, 40, 500, 450);
        drawDesertMaisonTop(2100, 760, 600, 430);
        drawDesertMaisonTop(4200, 40, 600, 450);
        drawDesertMaisonTop(4600, 760, 550, 430);

        for (let p of pnj) p.display();
        monFeu.display();

        drawCactusTop(1100, 200, 1.5);
        drawCactusTop(2800, 1000, 1);
        drawCactusTop(3900, 350, 1.2);
        drawCactusTop(5100, 300, 1.3);
        drawRocherTop(950, 850, 1.4);
        drawRocherTop(3400, 300, 1.1);

        porte(40, 625, 150, 230, "entree", 900, 740, { color: color(218, 165, 32), alpha: 220 });

        // Grand Panneau Indicateur
        drawGrandPanneau(VILLE_WIDTH - 320, 450, "BIBLIOTHEQUE ->");

        // Porte invisible vers la bibliothèque
        porte(VILLE_WIDTH - 40, 625, 100, 250, "bibliotheque", 150, 625, { color: color(226, 188, 138), alpha: 0 });
        let desertPNJ = pnj.find(pp => pp.alwaysShowMessage);
        if (desertPNJ) {
            // Affichage du message dans une bulle de dialogue
            push();
            rectMode(CENTER);
            textAlign(CENTER, CENTER);
            textSize(24);
            let bx = desertPNJ.x;
            let by = desertPNJ.y - 100;
            let paddingX = 20;
            let paddingY = 12;
            let tw = textWidth(desertPNJ.message) + paddingX * 2;
            let th = 24 + paddingY * 2;

            // Bulle principale
            fill(255, 250);
            stroke(0, 120);
            strokeWeight(2);
            rect(bx, by, tw, th, 8);

            // Petit triangle pointe vers le PNJ
            noStroke();
            fill(255, 250);
            triangle(bx - 12, by + th / 2, bx + 12, by + th / 2, bx, desertPNJ.y - 20);

            // Texte
            fill(0);
            noStroke();
            text(desertPNJ.message, bx, by);
            pop();
        }
        pop();
    };

    // -------------------------------------------------------------------------
    // SALLE 2 : LA GRANDE BIBLIOTHÈQUE GÉANTE AVEC EFFETS DE SABLE (5760 x 1200)
    // -------------------------------------------------------------------------
    views["bibliotheque"] = new View("La Grande Bibliothèque", '#3e2723', "TOP");

    views["bibliotheque"].displayContent = function () {
        push();
        rectMode(CORNER); ellipseMode(CENTER);

        // Sol intérieur en grès chaud temple/désert
        background('#dfc09f');

        // Murs physiques invisibles
        mur(0, 0, VILLE_WIDTH, 80);
        mur(0, 0, 80, VILLE_HEIGHT);
        mur(VILLE_WIDTH - 80, 0, 80, VILLE_HEIGHT);
        mur(0, VILLE_HEIGHT - 80, VILLE_WIDTH, 80);

        // ================= AGENCEMENT DES ÉTAGÈRES =================
        let couleursLivres = ['#cd3939', '#4682b4', '#8a4606', '#163fb2', '#9f04a7'];

        // --- ZONE OUEST ---
        drawEtagereFixe(200, 750, 400, 60, couleursLivres);
        drawEtagereFixe(800, 200, 400, 60, couleursLivres);
        drawEtagereFixe(800, 380, 400, 60, couleursLivres);
        drawEtagereFixe(300, 300, 60, 300, couleursLivres);
        drawEtagereFixe(600, 450, 60, 450, couleursLivres);

        // --- ZONE CENTRALE (Le tapis et le bureau) ---
        fill('#ea2525'); noStroke();
        rect(2000, 550, 1760, 140);
        fill('#ffb300'); rect(2000, 550, 1760, 10); rect(2000, 680, 1760, 10);

        drawEtagereFixe(4000, 200, 60, 800, couleursLivres);

        // Bureau Royal
        mur(2730, 460, 300, 80);
        fill(62, 39, 35); rect(2730, 460, 300, 80, 6);
        fill(250); rect(2800, 480, 50, 40);

        drawLampeTorche(2700, 430, courantRétabli);
        drawLampeTorche(3060, 430, courantRétabli);

        // Tables d'étude
        fill(109, 76, 65);
        rect(2300, 300, 200, 90, 4); mur(2300, 300, 200, 90);
        rect(3260, 300, 200, 90, 4); mur(3260, 300, 200, 90);
        rect(2300, 850, 200, 90, 4); mur(2300, 850, 200, 90);
        rect(3260, 850, 200, 90, 4); mur(3260, 850, 200, 90);

        // --- ZONE EST ---
        drawEtagereFixe(4800, 200, 300, 60, couleursLivres);
        drawEtagereFixe(4300, 900, 800, 60, couleursLivres);
        drawEtagereFixe(4500, 400, 60, 350, couleursLivres);
        drawEtagereFixe(5100, 400, 60, 350, couleursLivres);

        fill(88); rect(1500, 850, 80, 80, 2); mur(1500, 850, 80, 80);

        // ================= TORCHES ALIGNÉES (Liées au levier) =================
        for (let xTorche = 300; xTorche < VILLE_WIDTH; xTorche += 600) {
            drawLampeTorche(xTorche, 110, courantRétabli);
            drawLampeTorche(xTorche, VILLE_HEIGHT - 110, courantRétabli);
        }

        // Interrupteur mural géant
        drawGrosInterrupteur(INTERRUPTEUR_X, INTERRUPTEUR_Y);
        // Torche allumée près de l'interrupteur (toujours allumée pour guider)
        drawLampeTorche(INTERRUPTEUR_X + 120, INTERRUPTEUR_Y, true);

        // Afficher les PNJ internes
        for (let p of pnjBiblio) {
            p.display();
        }

        // Bulle permanente au-dessus du Maître
        push();
        let maitreAff = pnjBiblio[0];
        let bulleTexte = "Dire 'Salam' pour lui parler";
        let bx = maitreAff.x;
        let by = maitreAff.y - 80;
        textSize(25); textStyle(BOLD);
        let tw = textWidth(bulleTexte) + 28;
        let th = 44;
        rectMode(CENTER); textAlign(CENTER, CENTER);
        fill(255, 245);
        stroke(0, 100);
        strokeWeight(1.5);
        rect(bx, by, tw, th, 10);
        noStroke();
        fill(0, 180);
        triangle(bx - 10, by + th / 2, bx + 10, by + th / 2, bx, maitreAff.y - 20);
        fill(50);
        noStroke();
        text(bulleTexte, bx, by);
        pop();

        // Démarrer / arrêter la détection vocale — avec état pour éviter les appels répétés à chaque frame
        let maitre = pnjBiblio[0];
        let distanceMaitre = dist(user.x, user.y, maitre.x, maitre.y);
        let joueurProcheMAitre = voixAutorisee && distanceMaitre <= 600;
        if (joueurProcheMAitre && !voix.active) {
            voix.demarrer();
        } else if (!joueurProcheMAitre && voix.active) {
            voix.arreter();
        }

        // Le son est déclenché uniquement par la reconnaissance vocale (mot "bonjour" / "salam")

        // ================= EFFET SOMBRE INTERACTIF (Si OFF) =================
        if (!courantRétabli) {
            noStroke();
            fill(15, 10, 10, 245);
            rect(0, 0, VILLE_WIDTH, VILLE_HEIGHT);
        }

        // ================= CLAVIER ANTI-BUG EMBARQUÉ =================
        if (keyIsPressed && (key === 'l' || key === 'L')) {
            if (!toucheLongeeEnfoncee) {
                let dInterrupteur = dist(user.x, user.y, INTERRUPTEUR_X, INTERRUPTEUR_Y);
                if (dInterrupteur < 160) {
                    courantRétabli = !courantRétabli;
                    if (courantRétabli) {
                        affichageBulleLevier = true;
                        tpsBulleLevier = millis();
                        if (typeof sonApplaudis !== 'undefined' && sonApplaudis) {
                            try { sonApplaudis.setVolume(0.9); sonApplaudis.play(); } catch (e) { }
                        }
                    }
                }
                toucheLongeeEnfoncee = true;
            }
        } else {
            toucheLongeeEnfoncee = false;
        }

        // ================= Interrupteur + Lampe torche =================
        if (!courantRétabli) {
            // assombrir légèrement la scène
            noStroke();
            fill(10, 8, 8, 200);
            rect(0, 0, VILLE_WIDTH, VILLE_HEIGHT);

            // Dessiner l'interrupteur géant et la torche allumée pour guider le joueur vers la solution
            drawGrosInterrupteur(INTERRUPTEUR_X, INTERRUPTEUR_Y);
            drawLampeTorche(INTERRUPTEUR_X + 120, INTERRUPTEUR_Y, true);

        }

        // Porte de retour
        porte(90, 625, 40, 200, "entree_ville", 5500, 625, {
            color: color(93, 64, 55),
            alpha: 255
        });

        let DUREE_BULLE_MAITRE = 6000; // ms — adapter à la durée de ton mp3
        if (afficherBulleMaitre) {
            if (millis() - tempsBulleMaitre < DUREE_BULLE_MAITRE) {
                let maitre = pnjBiblio[0];
                } else {
                afficherBulleMaitre = false;
            }
        }

        pop();
    };
}

// ========================================== FONCTIONS DE RENDU GRAPHIQUE ==========================================

function drawGrosInterrupteur(x, y) {
    push();
    rectMode(CENTER); textAlign(CENTER, CENTER);

    fill(90); stroke(50); strokeWeight(3);
    rect(x, y, 90, 90, 6);

    noStroke();
    if (!courantRétabli) {
        fill(235, 40, 40); rect(x, y + 15, 45, 35, 4);
        fill(255); textSize(18); textStyle(BOLD); text("OFF", x, y + 15);
    } else {
        fill(40, 210, 40); rect(x, y - 15, 45, 35, 4);
        fill(255); textSize(18); textStyle(BOLD); text("ON", x, y - 15);
    }

    // Message épuré qui s'affiche sous l'interrupteur si on s'en approche
    let d = dist(user.x, user.y, x, y);
    if (d < 160 && !courantRétabli) {
        fill(255); textStyle(BOLD); textSize(25);
        text("L - ENCLENCHER LE LEVIER", x, y + 70);
    }
    pop();
}

function drawEtagereFixe(x, y, w, h, listeCouleurs) {
    mur(x, y, w, h);
    push(); rectMode(CORNER); noStroke();
    fill(62, 39, 35); rect(x, y, w, h, 4);

    if (w > h) {
        let indexCouleur = 0;
        for (let i = 8; i < w - 16; i += 16) {
            fill(listeCouleurs[indexCouleur % listeCouleurs.length]);
            rect(x + i, y + 5, 12, h - 10);
            indexCouleur++;
        }
    } else {
        let indexCouleur = 0;
        for (let j = 8; j < h - 16; j += 14) {
            fill(listeCouleurs[indexCouleur % listeCouleurs.length]);
            rect(x + 5, y + j, w - 10, 12);
            indexCouleur++;
        }
    }
    pop();
}

function drawLampeTorche(x, y, allumée) {
    push(); ellipseMode(CENTER); noStroke();
    if (allumée) {
        fill(255, 213, 79, 45); ellipse(x, y, 180, 180);
        fill(255, 236, 179, 90); ellipse(x, y, 70, 70);
    }
    fill(55, 71, 79); ellipse(x, y, 20, 20);
    if (allumée) {
        fill(255, 143, 0); ellipse(x, y, 10, 10);
    }
    pop();
}

//Panneau bliblio 
function drawGrandPanneau(x, y, texte) {
    push(); rectMode(CENTER); textAlign(CENTER, CENTER);
    fill(93, 64, 55); rect(x, y + 40, 24, 80);
    fill(141, 110, 99); stroke(62, 39, 35); strokeWeight(4); rect(x, y, 240, 60, 5);
    noStroke(); fill(255); textSize(26); textStyle(BOLD); text(texte, x, y);
    pop();
}

function drawDesertMaisonTop(x, y, w, h) {
    mur(x, y, w, h);
    push(); rectMode(CORNER); noStroke();
    fill(180, 140, 100); rect(x, y, w, h, 8);
    fill(210, 180, 140); rect(x + 20, y + 20, w - 40, h - 40, 6);
    fill(160, 82, 45); rect(x + w - 80, y + 40, 50, 50);
    fill(139, 90, 43); rect(x + w / 2 - 50, y + h - 6, 100, 12, 4);
    pop();
}

function drawCactusTop(x, y, scale = 1) {
    push(); ellipseMode(CENTER); rectMode(CENTER); noStroke();
    fill(50, 80, 45); ellipse(x, y, 50 * scale, 50 * scale);
    fill(76, 120, 68); ellipse(x, y, 40 * scale, 40 * scale);
    rect(x - 30 * scale, y, 25 * scale, 12 * scale, 2); ellipse(x - 40 * scale, y, 16 * scale, 16 * scale);
    rect(x + 30 * scale, y + 3 * scale, 25 * scale, 12 * scale, 2); ellipse(x + 40 * scale, y + 3 * scale, 16 * scale, 16 * scale);
    pop();
}

function drawRocherTop(x, y, scale = 1) {
    mur(x - (35 * scale), y - (30 * scale), 70 * scale, 60 * scale);
    push(); ellipseMode(CENTER); noStroke();
    fill(120, 95, 75); ellipse(x + 3, y + 4, 75 * scale, 60 * scale);
    fill(155, 120, 95); ellipse(x, y, 70 * scale, 55 * scale);
    fill(175, 140, 115); ellipse(x - 6 * scale, y - 5 * scale, 45 * scale, 32 * scale);
    pop();
}

function drawBulle(x, y, texte, largeur = 460) {
    push();
    textSize(36); textStyle(BOLD);
    let paddingX = 32; let paddingY = 28; let txtWidth = largeur - (paddingX * 2);
    let txtHeight = ceil(textWidth(texte) / txtWidth) * 48 + (paddingY * 2);
    if (txtHeight < 100) txtHeight = 100;

    fill(255); stroke(0); strokeWeight(3);
    triangle(x, y, x + 18, y - 20, x + 36, y - 20);
    rectMode(CORNER); rect(x - 24, y - txtHeight - 18, largeur, txtHeight, 16);

    noStroke(); fill(0); textAlign(LEFT, TOP);
    text(texte, x - 24 + paddingX, y - txtHeight + paddingY, txtWidth, txtHeight - (paddingY * 2));
    pop();
}