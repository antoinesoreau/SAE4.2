---
description: Guide pour créer des workflows automatiques dans le projet
---

# Workflow de Documentation - Créer des Workflows

Ce workflow explique comment créer de nouveaux workflows pour automatiser des tâches dans le projet.

## Structure d'un workflow

Un workflow est un fichier `.md` dans le dossier `.windsurf/workflows/` avec:

1. **Frontmatter YAML** (en haut du fichier):
```yaml
---
description: Courte description du workflow
---
```

2. **Contenu Markdown**: Instructions détaillées pour accomplir la tâche

## Créer un nouveau workflow

### Étape 1: Créer le fichier
- **Emplacement**: `.windsurf/workflows/nom-du-workflow.md`
- **Nom**: Utiliser kebab-case (ex: `add-new-view.md`, `fix-bug-pattern.md`)
- **Extension**: `.md`

### Étape 2: Ajouter le frontmatter
```yaml
---
description: Description courte et claire de ce que fait le workflow
---
```

### Étape 3: Écrire les instructions

#### Format recommandé
```markdown
# Titre du Workflow

## Contexte
Expliquer quand et pourquoi utiliser ce workflow.

## Étapes

1. **Première étape**
   - Détail de l'action
   - Commande si nécessaire
   - Fichiers concernés

2. **Deuxième étape**
   - ...

## Checklist
- [ ] Point à vérifier
- [ ] Autre point
```

#### Exemple concret
```markdown
---
description: Ajouter une nouvelle vue au jeu
---

# Ajouter une nouvelle vue

## Contexte
Utiliser ce workflow quand vous voulez ajouter une nouvelle salle/zone au jeu.

## Étapes

1. **Ouvrir le fichier de la zone correspondante**
   - Temple: `vue/temple.js`
   - Désert: `vue/desert.js`
   - Ville: `vue/ville.js`

2. **Ajouter la nouvelle vue dans setupZoneViews**
   ```javascript
   views["nouvelle_vue"] = new View("Nom affiché", backgroundConfig, "SIDE");
   views["nouvelle_vue"].displayContent = function() {
     // Contenu de la vue
   };
   ```

3. **Ajouter les éléments dans displayContent**
   - Utiliser les fonctions de `assets/components/general.js`
   - Toujours mettre `false` comme dernier paramètre
   - Exemple: `plateforme(0, height - 300, width, 300, false);`

4. **Créer les portes de connexion**
   - Porte vers cette vue depuis une autre
   - Porte de retour vers l'autre vue
   - Vérifier que les idDest correspondent

## Checklist
- [ ] La vue a un ID unique
- [ ] Le background est configuré
- [ ] Les éléments ont createEditable = false
- [ ] Les portes ont des idDest valides
- [ ] Les coordonnées de spawn (sX, sY) sont cohérentes
```

## Bonnes pratiques

### Description du frontmatter
- **Courte**: 1-2 phrases maximum
- **Claire**: Décrire ce que le workflow fait, pas comment
- **Action-oriented**: Commencer par un verbe (ex: "Ajouter", "Créer", "Corriger")

### Organisation du contenu
- **Sections claires**: Utiliser des titres markdown (##, ###)
- **Étapes numérotées**: Pour les séquences d'actions
- **Exemples de code**: Inclure des snippets quand applicable
- **Checklist**: Pour vérifier que tout est correct

### Références aux fichiers
- Utiliser des chemins relatifs depuis la racine du projet
- Ex: `vue/temple.js`, `assets/components/general.js`
- Mentionner les fonctions spécifiques quand pertinent

### Commandes
- Inclure les commandes bash si nécessaire
- Préciser le répertoire de travail
- Ex: `npm install` dans le dossier racine

## Workflows existants

- `code.md`: Règles d'écriture du code
- `create-workflow.md`: Ce workflow (méta!)
- `update-workflow.md`: Mettre à jour les workflows existants

## Utiliser un workflow

Pour utiliser un workflow existant:
1. Ouvrir le fichier `.windsurf/workflows/nom-du-workflow.md`
2. Suivre les étapes dans l'ordre
3. Cocher la checklist à la fin

## Maintenance

### Mettre à jour un workflow
- Si une procédure change, mettre à jour le workflow correspondant
- Garder les exemples de code à jour
- Ajouter de nouvelles étapes si nécessaire

### Supprimer un workflow
- Si le workflow n'est plus pertinent, supprimer le fichier
- Vérifier qu'aucun autre workflow n'y fait référence
