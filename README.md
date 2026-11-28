# Site MMLB 2026

Site personnel de Matthieu Moreau-Le Breton : profil et CV, entrepreneuriat (Convergence, Marguerite.com, The British Institute for AI, je-suis-les-sciences.com), recherche (projet de thèse et chaire I-S-Q), éducation (cours universitaires), politique et outils.

Site statique sans dépendance : ouvrir `index.html` dans un navigateur.
Les sources sont dans `src/body.html` ; `index.html` est la version complète à héberger.
Les passages encore à rédiger sont marqués « À compléter » (classe CSS `todo`), les liens pas encore disponibles « Lien à venir » (classe `soon`).

## Cours (onglet Éducation)

Le contenu des cours est dans `tools/cours.json` (une entrée par cours, dix diapositives chacune). Après modification :

```bash
node tools/build_cours.js      # régénère les .pptx dans assets/cours/ (nécessite pptxgenjs)
python3 tools/build_site.py    # met à jour les cartes et l’aperçu dans src/body.html, puis régénère index.html
```

Après toute modification de `src/body.html`, relancer `python3 tools/build_site.py`.

Hébergement possible avec GitHub Pages : Settings → Pages → Deploy from a branch → `main` / racine.
