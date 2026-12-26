---
id: build-coffre-corpus21
titre: Installe-le et confie-lui un petit travail
ordre: 1
resultat: Un agent qui répond, et trois faux dossiers bien traités
duree: 30 min
---

Le premier soir, tout le monde fait la même chose. On installe, on branche Gmail, Telegram, l'agenda, et on demande : « gère mes mails ». Quand ça rate, impossible de savoir pourquoi.

Fais comme avec quelqu'un que tu viens d'embaucher. Le premier jour, tu ne lui donnes pas les codes de la banque.

## Installe

Le plus simple, sur Mac et Windows, c'est l'application. Tu la télécharges sur [hermesagent.com](https://hermesagent.com/) et tu suis les étapes.

Si tu préfères le terminal, sur Mac, Linux ou WSL2 :

```bash
curl -fsSL https://hermesagent.com/install.sh | bash
```

Sur Windows, dans PowerShell :

```powershell
iex (irm https://hermesagent.com/install.ps1)
```

Ces commandes viennent de la documentation officielle, relue le 26 décembre 2026. Avant de coller une commande trouvée sur Internet, prends l'habitude d'ouvrir l'adresse et de vérifier le nom du site.

## Choisis son cerveau

```bash
hermes setup
```

Il te demande avec quel modèle tu veux travailler. Tu peux commencer avec le modèle gratuit quand il est proposé, te connecter avec ton abonnement ChatGPT, ou utiliser une clé. Tu changeras plus tard avec `hermes model`, sans rien perdre du reste.

Vérifie que tout va bien :

```bash
hermes doctor
hermes status
```

[[maquette:TerminalInstallationHermes]]

Puis tape `hermes` et dis-lui bonjour. S'il répond, arrête-toi là pour l'installation. Tant que la conversation normale ne marche pas, n'ajoute rien.

## Donne-lui un faux travail

Crée un dossier vide. Mets dedans trois faux messages de clients, un par fichier. Un complet, un où il manque une adresse, un bizarre.

[[maquette:PremierEssaiTerminal]]

Demande-lui de lire les trois et de préparer une réponse pour chacun, sans rien envoyer.

Regarde surtout le deuxième. S'il t'a dit que l'adresse manquait, vous partez bien. S'il en a inventé une, tu viens d'apprendre pourquoi on fait ça avec des faux clients.

:::fais Son premier jour
1. Installe Hermes et lance `hermes setup`.
2. Passe `hermes doctor` et règle ce qu'il signale.
3. Discute deux minutes avec lui, normalement.
4. Donne-lui les trois faux messages et la consigne.
5. Vérifie qu'il n'a rien inventé et rien touché. Si oui, il peut revenir demain.
:::

Garde un œil sur `hermes pause`. Cette commande bloque tout nouveau départ, et `hermes resume` relance. On aime savoir où est le frein avant d'accélérer.
