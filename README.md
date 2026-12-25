# Générateur de mèmes

Choisis une image sur une roue 3D, écris ton texte, enregistre ton mème. Fait en React, avec les modèles de l'API Imgflip.

- La roue tourne à la souris, au doigt ou avec les boutons, et « Au hasard » la lance.
- Autant de textes que tu veux (8 au plus), à déplacer sur l'image à la souris, au doigt ou au clavier.
- Tu peux partir de ta propre photo : elle reste dans ton navigateur.
- Le mème s'enregistre en PNG, se copie, ou se partage depuis un téléphone.

## Lancer le projet

```bash
npm install
npm run dev      # serveur de développement
npm test         # tests
npm run build    # version de production dans dist/
npm run lint     # vérification ESLint
```

Les images viennent de `https://api.imgflip.com/get_memes` : il faut une connexion Internet. Si l'API ne répond pas, la page le dit et tu peux utiliser ta propre image.

## Où est quoi

- `components/Wheel` : la roue, en CSS 3D
- `components/Editor` : le texte, l'image et l'enregistrement, sur un `<canvas>`
- `src/meme.js` : la recherche, la découpe du texte et le dessin, avec leurs tests

Commencé comme projet scolaire (TP3), continué ensuite pour le plaisir.
