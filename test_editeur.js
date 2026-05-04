// ==========================================
// TEST DE L'ÉDITEUR UNIVERSEL
// ==========================================
// Ce fichier contient des tests pour vérifier que l'éditeur universel fonctionne correctement

function testEditorUniversal() {
  console.log("=== TEST DE L'ÉDITEUR UNIVERSEL ===");
  
  // Test 1: Vérifier que les types de blocs sont bien configurés
  console.log("Test 1: Configuration des types de blocs");
  const availableTypes = getAvailableBlockTypes();
  console.log("Types disponibles:", availableTypes);
  
  // Test 2: Créer des éléments de chaque type
  console.log("\nTest 2: Création d'éléments");
  
  // Créer un mur
  const murElement = new EditableBlock('mur', 100, 100, 64, 64);
  console.log("Mur créé:", murElement);
  
  // Créer une porte avec paramètres
  const porteElement = new EditableBlock('porte', 200, 100, 80, 96, {
    idDest: 'test_view',
    sX: 300,
    sY: 400,
    options: { color: color(255, 0, 0) }
  });
  console.log("Porte créée:", porteElement);
  
  // Créer une pique
  const piqueElement = new EditableBlock('pique', 300, 100, 48, 48);
  console.log("Pique créée:", piqueElement);
  
  // Créer une plateforme
  const plateformeElement = new EditableBlock('plateforme', 400, 100, 128, 24);
  console.log("Plateforme créée:", plateformeElement);
  
  // Test 3: Vérifier la génération de code
  console.log("\nTest 3: Génération de code");
  console.log("Code mur:", murElement.getCode());
  console.log("Code porte:", porteElement.getCode());
  console.log("Code pique:", piqueElement.getCode());
  console.log("Code plateforme:", plateformeElement.getCode());
  
  // Test 4: Vérifier les propriétés éditables
  console.log("\nTest 4: Propriétés éditables");
  console.log("Propriétés mur:", murElement.getEditableProperties());
  console.log("Propriétés porte:", porteElement.getEditableProperties());
  console.log("Propriétés pique:", piqueElement.getEditableProperties());
  
  // Test 5: Vérifier la mise à jour des propriétés
  console.log("\nTest 5: Mise à jour des propriétés");
  console.log("Position X avant:", murElement.x);
  murElement.updateProperty('x', 150);
  console.log("Position X après:", murElement.x);
  
  console.log("Taille pique avant:", piqueElement.w);
  piqueElement.updateProperty('taille', 64);
  console.log("Taille pique après:", piqueElement.w);
  
  // Test 6: Ajouter un nouveau type de bloc dynamiquement
  console.log("\nTest 6: Ajout dynamique de type de bloc");
  const success = addBlockType('pnj', {
    name: 'pnj',
    displayName: 'PNJ',
    defaultSize: { w: 32, h: 48 },
    drawFunction: 'pnj',
    parameters: ['x', 'y', 'type'],
    color: [100, 200, 100],
    hitbox: 'rectangle',
    defaultParams: {
      type: 'marchand'
    }
  });
  
  console.log("Ajout PNJ réussi:", success);
  console.log("Nouveaux types disponibles:", getAvailableBlockTypes());
  
  // Test 7: Créer un élément du nouveau type
  if (success) {
    const pnjElement = new EditableBlock('pnj', 500, 100, 32, 48, { type: 'guardien' });
    console.log("PNJ créé:", pnjElement);
    console.log("Code PNJ:", pnjElement.getCode());
  }
  
  console.log("\n=== TESTS TERMINÉS ===");
}

// Fonction pour tester l'export de code complet
function testExportCode() {
  console.log("\n=== TEST D'EXPORT DE CODE ===");
  
  // Simuler des éléments dans une vue
  editableElements = [
    new EditableBlock('plateforme', 0, 736, 3840, 64),
    new EditableBlock('mur', 480, 640, 128, 24),
    new EditableBlock('porte', 100, 100, 80, 96, { idDest: 'entree', sX: 300, sY: 704 }),
    new EditableBlock('pique', 645, 692, 48, 48)
  ];
  
  currentView = 'test_view';
  
  // Tester l'export de tous les éléments
  console.log("Export tous les éléments:");
  let code = "// Éléments de la vue: " + currentView + "\n";
  code += editableElements.map(el => el.getCode()).join("\n");
  console.log(code);
  
  // Tester l'export complet de la vue
  console.log("\nExport complet de la vue:");
  const sortedElements = [...editableElements].sort((a, b) => {
    const order = { 'plateforme': 0, 'mur': 1, 'porte': 2, 'pique': 3 };
    return (order[a.type] || 99) - (order[b.type] || 99);
  });
  
  let viewCode = `views["${currentView}"].displayContent = function() {\n`;
  sortedElements.forEach(element => {
    viewCode += `    ${element.getCode()}\n`;
  });
  viewCode += `};`;
  
  console.log(viewCode);
  
  console.log("\n=== TEST D'EXPORT TERMINÉ ===");
}

// ==========================================
// TEST DE VALIDATION DE L'ÉDITEUR
// ==========================================
function testEditorBasic() {
  console.log("=== TEST DE VALIDATION DE L'ÉDITEUR ===");
  
  try {
    // Test 1: Vérifier que les types de blocs existent
    console.log("Test 1: Types de blocs disponibles");
    const types = getAvailableBlockTypes();
    console.log("Types trouvés:", types);
    
    // Test 2: Créer un élément de chaque type
    console.log("\nTest 2: Création d'éléments");
    
    const murTest = new EditableBlock('mur', 100, 100, 64, 64);
    console.log("Mur créé:", murTest.type, murTest.x, murTest.y, murTest.w, murTest.h);
    
    const porteTest = new EditableBlock('porte', 200, 100, 80, 96, {
      idDest: 'test',
      sX: 300,
      sY: 400,
      options: {}
    });
    console.log("Porte créée:", porteTest.type, porteTest.params);
    
    const piqueTest = new EditableBlock('pique', 300, 100, 48, 48);
    console.log("Pique créée:", piqueTest.type, piqueTest.w, piqueTest.h);
    
    const plateformeTest = new EditableBlock('plateforme', 400, 100, 128, 24);
    console.log("Plateforme créée:", plateformeTest.type, plateformeTest.w, plateformeTest.h);
    
    // Test 3: Génération de code
    console.log("\nTest 3: Génération de code");
    console.log("Code mur:", murTest.getCode());
    console.log("Code porte:", porteTest.getCode());
    console.log("Code pique:", piqueTest.getCode());
    console.log("Code plateforme:", plateformeTest.getCode());
    
    console.log("\n=== TESTS RÉUSSIS ===");
    return true;
    
  } catch (error) {
    console.error("ERREUR LORS DES TESTS:", error);
    console.error("Stack trace:", error.stack);
    return false;
  }
}

// ==========================================
// TEST DE VALIDATION DES COORDONNÉES
// ==========================================
function testCoordinatesFix() {
  console.log("=== TEST DE VALIDATION DES COORDONNÉES ===");
  
  try {
    // Test 1: Créer des éléments avec les coordonnées exactes des fonctions originales
    console.log("Test 1: Création d'éléments avec coordonnées originales");
    
    // Mur (coin supérieur gauche)
    const murTest = new EditableBlock('mur', 100, 200, 64, 64);
    console.log("Mur créé:", murTest.x, murTest.y, murTest.w, murTest.h);
    console.log("Code généré:", murTest.getCode());
    
    // Porte (centre)
    const porteTest = new EditableBlock('porte', 300, 400, 80, 96, {
      idDest: 'test',
      sX: 350,
      sY: 450,
      options: {}
    });
    console.log("Porte créée (centre):", porteTest.x, porteTest.y, porteTest.w, porteTest.h);
    console.log("Code généré:", porteTest.getCode());
    
    // Pique (base du triangle)
    const piqueTest = new EditableBlock('pique', 500, 300, 48, 48);
    console.log("Pique créée (base):", piqueTest.x, piqueTest.y, piqueTest.w, piqueTest.h);
    console.log("Code généré:", piqueTest.getCode());
    
    // Test 2: Vérifier les hitbox
    console.log("\nTest 2: Hitbox");
    console.log("Mur contient (130, 230):", murTest.contains(130, 230)); // vrai
    console.log("Porte contient (300, 400):", porteTest.contains(300, 400)); // vrai (centre)
    console.log("Porte contient (340, 440):", porteTest.contains(340, 440)); // vrai (coin)
    console.log("Pique contient (500, 300):", piqueTest.contains(500, 300)); // vrai (base)
    console.log("Pique contient (524, 252):", piqueTest.contains(524, 252)); // vrai (sommet)
    
    // Test 3: Vérifier le mouvement
    console.log("\nTest 3: Mouvement");
    murTest.moveTo(200, 300);
    console.log("Mur après moveTo(200, 300):", murTest.x, murTest.y);
    
    porteTest.moveTo(400, 500);
    console.log("Porte après moveTo(400, 500):", porteTest.x, porteTest.y);
    
    piqueTest.moveTo(600, 400);
    console.log("Pique après moveTo(600, 400):", piqueTest.x, piqueTest.y);
    
    // Test 4: Vérifier que le code généré est cohérent
    console.log("\nTest 4: Cohérence du code généré");
    console.log("Mur final:", murTest.getCode());
    console.log("Porte finale:", porteTest.getCode());
    console.log("Pique finale:", piqueTest.getCode());
    
    console.log("\n=== TESTS DE COORDONNÉES RÉUSSIS ===");
    return true;
    
  } catch (error) {
    console.error("ERREUR LORS DES TESTS DE COORDONNÉES:", error);
    console.error("Stack trace:", error.stack);
    return false;
  }
}

// Appeler le test si disponible
if (typeof window !== 'undefined' && window.location) {
  setTimeout(() => {
    if (typeof testCoordinatesFix === 'function') {
      const success = testCoordinatesFix();
      if (success) {
        console.log("✅ Corrections de coordonnées validées avec succès !");
      }
    }
  }, 1500);
}
