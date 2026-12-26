---
id: url
titre: Mets ton site en ligne et donne les clés
ordre: 15
resultat: Une adresse qui marche, et un client qui possède ses comptes
duree: 1 h 30
---

Entre ton ordinateur et l'adresse que ton client tapera, il y a quatre étapes. Elles ont des noms un peu barbares. Une fois que tu vois le trajet, ça devient aussi simple que d'envoyer un colis.

[[schema:DuDossierAuDomaine]]

- **Le dossier**, sur ton ordinateur. C'est ton site.
- **Git et GitHub.** Git prend une photo de ton dossier à chaque étape. GitHub range ces photos en ligne. Tu casses tout ? Tu reviens à la photo d'hier.
- **L'hébergeur**, comme Vercel ou Cloudflare. Un ordinateur toujours allumé qui montre ton site.
- **Le domaine**, `maisonlila.fr`. L'adresse sur la boîte aux lettres.

Quand tu envoies une nouvelle photo sur GitHub, l'hébergeur la voit et met le site à jour. Tout seul.

## Commence par les comptes du client

Avant de toucher au code, règle une question : à qui est le site ? Si tout est sur **ton** compte, ton client dépend de toi pour toujours, et le jour où vous vous fâchez, il perd son adresse.

Il crée ses comptes. GitHub, l'hébergeur, le domaine. Il t'invite dessus. Ça prend un quart d'heure de plus et tu passes pour quelqu'un de sérieux, parce que tu l'es.

## Ouvre le bon dossier

Dans ton outil, ouvre uniquement le dossier du projet. Jamais ton Bureau entier : ton IA pourrait lire ou modifier des fichiers qui n'ont rien à voir.

[[maquette:OuvrirOuCloner]]

Le projet est déjà sur ton ordinateur ? **Open Folder**. Il existe seulement sur GitHub ? **Clone Repository**, avec l'adresse que tu trouves derrière le bouton **Code**.

![Écran Antigravity avec Open Folder et Clone Repository.](/assets/tutorials/antigravity-ouvrir-ou-cloner.jpg)

![Menu Code de GitHub avec l'adresse de clonage.](/assets/tutorials/github-copier-url-clone.jpg)

Pour un projet neuf, crée un dépôt **privé** sur GitHub, et laisse la case README décochée. Sinon GitHub ajoute un fichier que ton dossier n'a pas, et le premier envoi se plaint.

![Première étape de création d'un dépôt GitHub.](/assets/tutorials/github-creer-depot-etape-1.jpg)

![Choix de visibilité et option README dans GitHub.](/assets/tutorials/github-creer-depot-etape-2.jpg)

Ton IA peut taper les commandes pour toi. Lis-les quand même une fois, tu verras que ce n'est pas de la magie :

```bash
git init
git remote add origin https://github.com/compte-demo/site-client.git
git branch -M main
```

« Commence à prendre des photos. Voilà où les ranger. La version principale s'appelle main. »

## Lance-le chez toi

Pour la plupart des sites faits avec l'IA, deux commandes suffisent :

```bash
npm install
npm run dev
```

La première installe les pièces dont le site a besoin. La deuxième l'allume et te donne une adresse locale. Ouvre-la, clique partout. Si une ligne rouge apparaît, copie-la à ton IA telle quelle. Ne la résume pas, le détail important est toujours celui qu'on oublie.

## Envoie ta première photo

Regarde ce qui part avant d'envoyer. C'est le moment où on publie une clé secrète par accident.

```bash
git status
git add app/page.tsx public/logo.svg
git commit -m "Première version de la page"
git push -u origin main
```

`git status` te montre la liste. Si tu vois un fichier `.env` dedans, arrête tout : c'est là que sont tes mots de passe. Demande à ton IA de l'ajouter à `.gitignore`. Et si une clé est déjà partie, l'effacer ne suffit pas. Va la désactiver chez le service qui te l'a donnée.

## Allume-le pour tout le monde

[[schema:DepotVersHebergeur]]

Sur Vercel, tu importes le dépôt, tu vérifies que c'est le bon et que la branche est `main`, tu ajoutes les réglages secrets si ton site en a, et tu lances. Tu reçois une adresse provisoire.

« Build réussi », ça veut dire que ça s'allume. Ça ne dit pas que ça marche. Remplis le formulaire et va regarder dans la boîte mail si le message est arrivé.

## Branche le nom, sans couper les mails

Le domaine a un petit annuaire, les **DNS**. Il dit où est le site, et aussi où arrivent les e-mails. Beaucoup de gens cassent les mails d'un client en branchant son site, parce qu'ils effacent une ligne qu'ils ne comprenaient pas.

1) Fais une capture de tout l'annuaire avant de commencer.
2) Ajoute uniquement les lignes que l'hébergeur te donne.
3) Ne supprime rien que tu ne comprends pas. Demande.
4) Attends, ça peut prendre un moment.
5) Teste l'adresse avec et sans `www`, puis envoie un e-mail au client pour vérifier qu'il le reçoit.

## Remets les clés

[[schema:RemiseDesCles]]

La livraison, c'est un rendez-vous. Vous ouvrez le site ensemble. Il change un texte ou une photo devant toi. Tu lui montres comment revenir en arrière. Tu lui donnes une page avec ses comptes, ce qui se paie et quand, et qui appeler.

S'il doit modifier souvent son contenu, installe un petit espace de gestion, un **CMS** comme Sanity. Si c'est deux fois par an, il t'appellera, et c'est très bien aussi.

:::fais De ton dossier à son adresse
1. Fais créer les trois comptes au nom du client.
2. Range le projet sur GitHub, en privé, et vérifie qu'aucun secret n'est parti.
3. Mets-le sur l'hébergeur et teste l'adresse provisoire : liens, formulaire, téléphone.
4. Provoque une erreur : un e-mail mal écrit, un champ vide.
5. Branche le domaine en gardant toutes les lignes des mails.
6. Fais modifier quelque chose au client, devant toi. Quand il y arrive seul, c'est livré.
:::

Tu viens de faire tout le chemin, de l'idée à l'adresse. Il reste une question : qu'est-ce que tu gardes, toi, une fois que c'est livré ?
