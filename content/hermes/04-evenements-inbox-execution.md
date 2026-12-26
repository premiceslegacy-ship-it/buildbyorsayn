---
id: build-coffre-doctrine-boucle
titre: Parle-lui depuis ton téléphone
ordre: 5
resultat: Un message envoyé depuis Telegram qui devient une fiche à valider
duree: 45 min
---

Mardi, 18 h 10. Un client t'écrit : « Tu peux me faire un prix pour vendredi ? » Tu es dans les escaliers, les mains prises.

Tu transfères le message à ton agent. Quand tu arrives à la voiture, la fiche est prête : ce qu'il veut, ce qui manque, et une réponse à valider. Il n'a rien promis pour vendredi. Il t'attend.

[[maquette:TelegramDevisAvecValidation]]

## Branche une seule porte

Telegram est le plus simple pour commencer. Slack, WhatsApp et d'autres marchent aussi.

```bash
hermes gateway setup
```

Il te guide. Telegram te donnera un **jeton** pour ton bot : c'est un mot de passe, alors colle-le uniquement là où Hermes le demande, jamais dans une conversation ni une capture.

Règle aussi **qui** a le droit de lui parler. Au début, toi et personne d'autre. Un bot ouvert à tous est ouvert à tous les curieux.

## Un message ouvre un dossier

C'est la règle la plus importante de cette étape. Un message qui arrive crée une fiche. Il n'envoie rien, il ne promet rien, il ne supprime rien.

[[schema:TicketQuatreEtats]]

Chaque demande a un numéro et un état : reçue, prête, validée, envoyée. Quand la même demande arrive deux fois, il voit qu'elle existe déjà.

Et si le réseau coupe au moment où tu valides ? Il regarde d'abord dans la messagerie si le message est parti. Un client qui reçoit deux fois la même réponse, ça passe. Un client débité deux fois, beaucoup moins.

:::fais Le premier message
1. Lance `hermes gateway setup` et branche Telegram.
2. Autorise seulement ton compte.
3. Envoie « bonjour » depuis ton téléphone et attends la réponse.
4. Transfère un faux message de client et demande la fiche.
5. Envoie exactement le même une deuxième fois. S'il te dit qu'il l'a déjà, c'est gagné.
:::

Il reçoit, il prépare, il attend. Avant de lui ouvrir de vrais outils, on règle ce qu'il a le droit de toucher.
