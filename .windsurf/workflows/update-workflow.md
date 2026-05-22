---
description: Mettre à jour les workflows existants selon les nouvelles règles
---

# Mettre à jour un Workflow

## Contexte
Utiliser quand une conversation introduit de nouvelles règles ou patterns qui doivent être documentées dans un workflow existant.

## Étapes

1. **Identifier le workflow concerné**
   - Lister les workflows dans `.windsurf/workflows/`
   - Chercher un workflow qui couvre le sujet modifié
   - Si aucun ne correspond → utiliser `/create-workflow`

2. **Lire le workflow existant**
   - Ouvrir le fichier `.md`
   - Analyser la structure actuelle

3. **Appliquer les modifications**
   - **Ajouter**: Insérer nouvelles étapes/instructions
   - **Retirer**: Supprimer les parties obsolètes
   - **Mettre à jour**: Modifier le contenu existant

4. **Vérifier la cohérence**
   - Garder le format markdown
   - Conserver le frontmatter YAML
   - Mettre à jour la description si nécessaire

5. **Mettre à jour les références croisées**
   - Vérifier si d'autres workflows mentionnent celui modifié
   - Mettre à jour les listes de workflows existants

## Checklist
- [ ] Le workflow cible est identifié
- [ ] Les modifications sont appliquées
- [ ] Le format est conservé
- [ ] Les références croisées sont mises à jour
