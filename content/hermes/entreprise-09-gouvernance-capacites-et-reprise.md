---
id: build-agentique-entreprise-09
titre: Laisse-le travailler pendant que tu dors
ordre: 20
resultat: Une tâche planifiée qui livre, se tait quand il faut et s'arrête quand ça casse
duree: 1 h
---

On y est. Lundi, 7 h, un message t'attend : ce qui a bougé cette semaine, trois idées avec leurs sources, une question. Tu n'as rien lancé.

C'est une tâche planifiée. Tu lui donnes une heure, un travail et un endroit où livrer.

[[maquette:CalendrierTachePlanifiee]]

## D'abord à la main

Ne planifie jamais quelque chose que tu n'as pas réussi à lancer toi-même, plusieurs fois. À 7 h, tu ne seras pas là pour lui expliquer.

Et une tâche planifiée démarre **toute neuve**. Elle ne se souvient pas de votre conversation d'hier. Tout ce qu'il lui faut doit être écrit dans la tâche, dans un skill ou dans un dossier qu'elle peut ouvrir.

Demande-lui simplement : « Tous les lundis à 7 h, prépare ma veille avec le skill *veille* et envoie-la-moi ici. » Il te montre ce qu'il va créer et tu acceptes. Tu peux aussi passer par le terminal :

```bash
hermes cron create "0 7 * * 1" "Prépare ma veille de la semaine" --skill veille
hermes cron list
hermes cron run <tâche>
hermes cron history <tâche>
```

`run` la lance tout de suite, pour de vrai, livraison comprise. `history` te montre les passages précédents.

[[maquette:TerminalCronEtHistorique]]

## Ce qui rend une tâche supportable

- **Elle sait se taire.** Rien de nouveau cette semaine ? « Rien de nouveau. » Une ligne. Si elle invente trois idées pour te faire plaisir, tu arrêteras de la lire.
- **Elle prépare, tu publies.** À 7 h du matin, personne ne relit. Rien ne part vers l'extérieur.
- **Elle a quelqu'un.** Si personne n'a ouvert le rapport depuis un mois, supprime la tâche.
- **Elle se plaint quand ça rate.** Une source a disparu, une clé a expiré : tu veux le savoir le jour même.

[[schema:VeillePlanifieeAvecFrein]]

## Le frein

`hermes pause` empêche tout nouveau départ. Ce qui tourne déjà va au bout. Si une tâche précise déraille, `hermes cron cancel` arrête son passage en cours.

Après une coupure, ne relance pas les yeux fermés. Regarde ce qui est parti, puis reprends à partir de là.

:::fais Ta première nuit
1. Choisis un travail en lecture seule que tu as déjà réussi trois fois à la main.
2. Demande-lui de le planifier, avec l'heure, le skill et l'endroit où livrer.
3. Lance-le une fois avec `hermes cron run` et lis le résultat.
4. Enlève-lui une source, exprès, et relance. Il doit te le dire.
5. Teste `hermes pause`, puis `hermes resume`.
6. Va dormir. Demain matin, si le message est utile et que tu n'as rien eu à réparer, tu as une équipe.
:::

Regarde d'où tu viens. Au premier chapitre, tu regardais quelqu'un travailler, avec un carnet. Aujourd'hui, une partie de ce travail se fait sans toi, avec ta méthode, et tu sais l'arrêter, la corriger et la vendre.

Les outils changeront. Recommence le tour avec les nouveaux : une personne, un travail qui coince, une petite version, une vérification, ce que tu en gardes. Le reste, tu l'as déjà.
