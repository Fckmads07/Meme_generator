
# 🎭 Générateur de Mèmes

---

## Description

Application React qui génère des mèmes avec des images de l'API Imgflip.
L'utilisateur peut ajouter du texte en haut et en bas de l'image.

Projet scolaire (TP3).

---

## Lancer le projet

```bash
npm install
npm run dev      # serveur de développement
npm run build    # version de production dans dist/
npm run lint     # vérification ESLint
```

Les images viennent de `https://api.imgflip.com/get_memes` : il faut une connexion Internet.
Si l'API ne répond pas, un message d'erreur s'affiche au lieu d'une page vide.

---

## Étapes de développement

- [x] Création des composants Header, Footer, Meme Generator
- [x] Mettre un Header
- [x] Mettre un Footer
- [x] Création du Meme Generator avec useEffect et fetch
- [x] Mise en page du Meme Generator
- [x] Mise dans App.jsx pour exécution
- [x] Modification du CSS
- [x] Modification du Header
- [x] Changement de l'icône et du nom du site
- [x] Amelioration du README
