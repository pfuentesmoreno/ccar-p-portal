# French (220 pages)

Source: https://code.claude.com/docs/_llms/fr.txt

> Premiers pas, Développer avec Claude Code, Plugins, Administration, Configuration, Référence, SDK Agent, Ressources.

# Claude Code Docs: French

> Official documentation for Claude Code, Anthropic's agentic coding tool available in the terminal, IDE, desktop app, and browser. Covers installation, configuration, skills, subagents, hooks, MCP, the Agent SDK, and reference material.

## French

### Premiers pas

#### Premiers pas

- [Aperçu](https://code.claude.com/docs/fr/overview.md): Claude Code est un outil de codage agentique qui lit votre base de code, modifie les fichiers, exécute des commandes et s'intègre à vos outils de développement. Disponible dans votre terminal, IDE, application de bureau et navigateur.
- [Démarrage rapide](https://code.claude.com/docs/fr/quickstart.md): Installez Claude Code dans votre terminal, connectez-vous et utilisez la CLI pour explorer votre base de code et effectuer votre première modification de code.
- [Journal des modifications](https://code.claude.com/docs/fr/changelog.md)

#### Concepts fondamentaux

- [Comment fonctionne Claude Code](https://code.claude.com/docs/fr/how-claude-code-works.md): Comprenez la boucle agentive, les outils intégrés et comment Claude Code interagit avec votre projet.
- [Étendre Claude Code](https://code.claude.com/docs/fr/features-overview.md): Comprenez quand utiliser CLAUDE.md, Skills, subagents, hooks, MCP et plugins.
- [Explorez le répertoire .claude](https://code.claude.com/docs/fr/claude-directory.md): Où Claude Code lit CLAUDE.md, settings.json, hooks, skills, commands, subagents, workflows, rules et auto memory. Explorez le répertoire .claude dans votre projet et ~/.claude dans votre répertoire personnel.
- [Explorez la fenêtre de contexte](https://code.claude.com/docs/fr/context-window.md): Une simulation interactive de la façon dont la fenêtre de contexte de Claude Code se remplit pendant une session. Voyez ce qui se charge automatiquement, ce que coûte chaque lecture de fichier, et quand les règles et les hooks s'exécutent.
- [Comment Claude Code utilise le prompt caching](https://code.claude.com/docs/fr/prompt-caching.md): Découvrez pourquoi un changement de modèle déclenche un tour lent sans cache dans Claude Code, ce que coûte `/compact`, et comment vérifier le taux de cache hit de votre prompt cache.

#### Utiliser Claude Code

- [Comment Claude se souvient de votre projet](https://code.claude.com/docs/fr/memory.md): Donnez à Claude des instructions persistantes avec les fichiers CLAUDE.md ou AGENTS.md, et laissez Claude accumuler automatiquement les apprentissages avec la mémoire automatique.
- [Gérer les sessions](https://code.claude.com/docs/fr/sessions.md): Nommez, reprenez, créez des branches et basculez entre les conversations Claude Code. Couvre `--continue`, `--resume`, `--from-pr`, le sélecteur `/resume`, la dénomination des sessions, l'export des transcriptions et l'emplacement des transcriptions.
- [Flux de travail courants](https://code.claude.com/docs/fr/common-workflows.md): Guides étape par étape pour explorer les bases de code, corriger les bogues, refactoriser, tester et autres tâches quotidiennes avec Claude Code.
- [Bibliothèque de prompts](https://code.claude.com/docs/fr/prompt-library.md): Des prompts à copier-coller pour Claude Code, classés par tâche et par rôle.
- [Bonnes pratiques pour Claude Code](https://code.claude.com/docs/fr/best-practices.md): Tirez le meilleur parti de Claude Code : dites à Claude ce qu'il ne peut pas voir, donnez-lui une vérification à exécuter et imposez les règles qui ne tolèrent aucune exception.

#### Plateformes et intégrations

- [Plateformes et intégrations](https://code.claude.com/docs/fr/platforms.md): Choisissez où exécuter Claude Code et ce que vous y connecter. Comparez le CLI, Desktop, VS Code, JetBrains, le web et les intégrations comme Chrome, Slack et CI/CD.
- [Continuer les sessions locales depuis n'importe quel appareil avec Remote Control](https://code.claude.com/docs/fr/remote-control.md): Continuez une session Claude Code locale depuis votre téléphone, tablette ou n'importe quel navigateur en utilisant Remote Control. Fonctionne avec claude.ai/code et l'application Claude mobile.
- [Laissez Claude coordonner le travail en cours avec Projects](https://code.claude.com/docs/fr/claude-projects.md): Donnez à Claude un ensemble de travaux connexes dans une conversation et laissez-le coordonner des sessions cloud parallèles qui partagent des référentiels, des instructions et la mémoire.
- [Claude Code sur mobile](https://code.claude.com/docs/fr/mobile.md): Démarrez, surveillez et pilotez les tâches Claude Code depuis votre téléphone avec l'application Claude pour iOS et Android.
- [Utiliser Claude Code avec Chrome](https://code.claude.com/docs/fr/chrome.md): Connectez Claude Code à votre navigateur Chrome pour tester des applications web, déboguer avec les journaux de console, automatiser le remplissage de formulaires et extraire des données des pages web.
- [Laisser Claude utiliser votre ordinateur depuis la CLI](https://code.claude.com/docs/fr/computer-use.md): Activez l'utilisation de l'ordinateur dans la CLI Claude Code pour que Claude puisse ouvrir des applications, cliquer, taper et voir votre écran sur macOS. Testez les applications natives, déboguez les problèmes visuels et automatisez les outils GUI uniquement sans quitter votre terminal.
- [Utiliser Claude Code dans VS Code](https://code.claude.com/docs/fr/vs-code.md): Installez et configurez l'extension Claude Code pour VS Code. Obtenez une assistance de codage IA avec des diffs en ligne, des mentions @, un examen du plan et des raccourcis clavier.
- [JetBrains IDEs](https://code.claude.com/docs/fr/jetbrains.md): Utilisez Claude Code avec les IDEs JetBrains, notamment IntelliJ, PyCharm, WebStorm et bien d'autres
- [Claude Tag](https://code.claude.com/docs/fr/claude-tag.md): Intégrez Claude dans les canaux Slack de votre équipe avec Claude Tag et trouvez sa documentation de configuration et d'utilisation sur claude.com.

##### Claude Code dans le cloud

- [Démarrer avec Claude Code dans le cloud](https://code.claude.com/docs/fr/web-quickstart.md): Exécutez Claude Code dans le cloud depuis votre navigateur ou téléphone. Connectez un référentiel GitHub, soumettez une tâche et examinez la PR sans configuration locale.
- [Utiliser Claude Code dans le cloud](https://code.claude.com/docs/fr/claude-code-on-the-web.md): Exécutez les sessions Claude Code dans le cloud depuis votre navigateur, téléphone, application de bureau ou terminal, déplacez-les avec `--cloud` et `--teleport`, et corrigez automatiquement les pull requests.
- [Partager une session cloud ou Remote Control](https://code.claude.com/docs/fr/share-sessions.md): Vérifiez ce que les destinataires d'une session Claude Code partagée peuvent lire, choisissez qui peut ouvrir le lien et arrêtez le partage.
- [Automatiser le travail avec les tâches planifiées](https://code.claude.com/docs/fr/routines.md): Mettez Claude Code en pilotage automatique. Créez des tâches planifiées, anciennement appelées routines, qui s'exécutent dans le cloud selon un calendrier, sur des appels API ou sur des événements GitHub.

##### Claude Code sur ordinateur

- [Démarrer avec l'application de bureau](https://code.claude.com/docs/fr/desktop-quickstart.md): Installez l'application de bureau Claude, ouvrez l'onglet Code et commencez votre première session Claude Code sur un dossier de projet sur votre ordinateur.
- [Application de bureau](https://code.claude.com/docs/fr/desktop.md): Tirez le meilleur parti de Claude Code Desktop : sessions parallèles avec isolation Git, disposition des volets par glisser-déposer, terminal intégré et éditeur de fichiers, chats latéraux, utilisation informatique, sessions Dispatch depuis votre téléphone, examen visuel des différences, aperçus d'a…
- [Claude Desktop sur Linux (bêta)](https://code.claude.com/docs/fr/desktop-linux.md): Installez et mettez à jour l'application de bureau Claude sur Ubuntu et Debian
- [Claude Code Desktop dans WSL](https://code.claude.com/docs/fr/desktop-wsl.md): Exécuter des sessions Code dans une distribution WSL 2 sur Windows
- [Planifier des tâches récurrentes dans Claude Code Desktop](https://code.claude.com/docs/fr/desktop-scheduled-tasks.md): Configurez des tâches planifiées dans Claude Code Desktop pour exécuter Claude automatiquement de manière récurrente pour les révisions de code quotidiennes, les audits de dépendances ou les briefings matinaux.
- [Tester les applications iOS dans le simulateur](https://code.claude.com/docs/fr/desktop-ios-simulator.md): Claude Code Desktop ouvre votre application dans le volet Simulateur iOS lorsque Claude la crée, l'exécute ou la vérifie.

#### Revue de code et pull requests

- [Claude Ship](https://code.claude.com/docs/fr/claude-ship.md): Découvrez les agents Claude Ship pour les pull requests GitHub : Code Review, PR Steward et Claude Approvals
- [Claude Code avec GitHub Enterprise Server](https://code.claude.com/docs/fr/github-enterprise-server.md): Connectez Claude Code à votre instance GitHub Enterprise Server auto-hébergée pour les sessions cloud, la révision de code et les marketplaces de plugins.

##### Code Review

- [Code Review](https://code.claude.com/docs/fr/code-review.md): Détectez les bugs dans les pull requests GitHub avec Code Review : Claude examine chaque modification, vérifie ses résultats et publie des commentaires en ligne. Pour les plans Team et Enterprise
- [Configurer Code Review](https://code.claude.com/docs/fr/code-review-setup.md): Activez Code Review pour votre organisation Claude : connectez GitHub, installez la Claude GitHub App, choisissez les dépôts et définissez quand les revues s'exécutent
- [Personnaliser Code Review](https://code.claude.com/docs/fr/code-review-customize.md): Ajustez ce que Code Review signale sur vos pull requests avec REVIEW.md et CLAUDE.md : recalibrez la sévérité, ignorez des chemins, ajoutez des vérifications et identifiez quelle copie s'applique.
- [Lire et demander des revues sur une pull request](https://code.claude.com/docs/fr/code-review-pull-requests.md): Lisez les résultats de Code Review sur votre pull request GitHub, répondez-y ou ignorez-les, et demandez une revue avec `@claude review`.
- [Coûts et utilisation de Code Review](https://code.claude.com/docs/fr/code-review-costs.md): Estimez et plafonnez les dépenses de votre organisation pour Claude Code Review : comment les revues sont facturées via les crédits d'utilisation, ce qui détermine les coûts et où suivre l'utilisation.
- [Dépannage de Code Review](https://code.claude.com/docs/fr/code-review-troubleshooting.md): Corrigez une revue Code Review qui n'a pas démarré, qui a échoué ou qui a été ignorée faute de budget, retrouvez les résultats manquants et résolvez les problèmes de configuration et de `REVIEW.md`.

##### Gestionnaire de PR

- [PR Steward](https://code.claude.com/docs/fr/pr-steward.md): Laissez PR Steward pousser des correctifs sur vos pull requests GitHub pour les vérifications en échec, les conflits de fusion et les retours de revue
- [Configurer PR Steward](https://code.claude.com/docs/fr/pr-steward-setup.md): Activez PR Steward pour votre organisation Claude : exigez des revues, ajoutez un dépôt, définissez des limites de dépenses et choisissez quand il démarre et pour quels auteurs
- [Travailler avec PR Steward sur une pull request](https://code.claude.com/docs/fr/pr-steward-pull-requests.md): Découvrez ce que PR Steward ajoute à votre pull request GitHub, donnez-lui des instructions, démarrez-le ou arrêtez-le avec un commentaire ou un label, et limitez ce qu'il fait pour vous
- [Ce à quoi PR Steward peut accéder](https://code.claude.com/docs/fr/pr-steward-security.md): Vérifiez l'identité GitHub, les permissions et les dépôts qu'utilise PR Steward, où ses sessions s'exécutent et ce qui limite les approbations et les fusions
- [Dépanner PR Steward](https://code.claude.com/docs/fr/pr-steward-troubleshooting.md): Corrigez un PR Steward qui n'a pas démarré, s'est arrêté ou s'est mis en pause sur une pull request GitHub, et résolvez les messages qu'un Owner voit lors de sa mise en place

##### Approbations Claude

- [Claude Approvals](https://code.claude.com/docs/fr/approvals.md): Définissez combien de personnes un chemin de votre dépôt GitHub requiert, et où Claude peut approuver, à l'aide d'un fichier de politique et d'une vérification sur les pull requests
- [Configurer Claude Approvals](https://code.claude.com/docs/fr/approvals-setup.md): Activez Claude Approvals dans un dépôt GitHub : commencez en mode observation, appliquez la politique, rendez la vérification obligatoire, limitez ses dépenses et désactivez-la
- [Utiliser Claude Approvals sur une pull request](https://code.claude.com/docs/fr/approvals-pull-requests.md): Découvrez ce que signifie le titre d'un check Claude Approvals et ce qu'il faut faire ensuite, utilisez les commandes de commentaire, et gérez les pull requests provenant de Claude et de forks
- [Claude Approvals et vos règles GitHub](https://code.claude.com/docs/fr/approvals-github-rules.md): Découvrez comment la vérification Claude Approvals fonctionne avec les revues obligatoires, CODEOWNERS et les merge queues, ce qui peut fusionner sans revue humaine, et qui peut modifier une politique
- [Référence du fichier de politique Claude Approvals](https://code.claude.com/docs/fr/approvals-policy.md): Référence du fichier de politique Claude Approvals, `.claude/approvals.yml` : ses clés, la façon dont les règles se combinent, le comptage des approbations et un exemple de politique.
- [Classifieurs Claude Approvals](https://code.claude.com/docs/fr/approvals-classifiers.md): Faites dépendre une règle Claude Approvals de la réponse de Code Review ou d'une question que vous définissez. Ajoutez un classifieur, lisez sa réponse et limitez le coût d'une exécution.
- [Dépanner Claude Approvals](https://code.claude.com/docs/fr/approvals-troubleshooting.md): Corrigez une vérification Claude Approvals qui n'est pas apparue ou ne passe pas, un fichier de politique qu'Approvals refuse, et un classifieur qui ne donne aucune réponse

##### /ship et /steward

- [Préparer une pull request avec /ship et /steward](https://code.claude.com/docs/fr/ship-command.md): Exécutez `/ship` pour ouvrir une pull request GitHub, obtenir une revue et laisser Claude traiter les retours et les vérifications en échec, ou `/steward` pour ignorer la revue sur une pull request déjà ouverte.
- [Dépanner /ship et /steward](https://code.claude.com/docs/fr/ship-command-troubleshooting.md): Recherchez un message ou un symptôme de `/ship` ou `/steward` : une commande manquante, rien de commité ni de poussé, une surveillance qui n'a pas démarré ou qui s'est arrêtée.

##### Revues à la demande

- [Effectuer une revue locale avec /code-review](https://code.claude.com/docs/fr/code-review-local.md): Exécutez `/code-review` dans une session Claude Code pour trouver des bugs dans les modifications de votre branche, orienter la revue vers une pull request ou un chemin, et demander à Claude d'appliquer les corrections.
- [Trouver des bugs avec ultrareview](https://code.claude.com/docs/fr/ultrareview.md): Exécutez une révision de code approfondie et multi-agents dans le cloud avec /code-review ultra pour trouver et vérifier les bugs avant de fusionner.

##### Analyses de sécurité

- [Détecter les problèmes de sécurité au fur et à mesure que Claude écrit du code](https://code.claude.com/docs/fr/security-guidance.md): Installez le plugin security-guidance pour que Claude examine ses propres modifications de code à la recherche de vulnérabilités et les corrige dans la même session.
- [Analyser votre base de code à la recherche de vulnérabilités](https://code.claude.com/docs/fr/claude-security.md): Installez le plugin Claude Security pour analyser votre base de code à la recherche de vulnérabilités dans une session Claude Code et transformer les résultats en correctifs que vous examinez et appliquez.

##### Exécuter Claude dans votre propre CI

- [Claude Code GitHub Actions](https://code.claude.com/docs/fr/github-actions.md): Exécutez Claude Code dans les workflows GitHub Actions pour répondre aux mentions @claude, automatiser les tâches et transformer les issues en pull requests
- [Utiliser Claude Code GitHub Actions avec les fournisseurs cloud](https://code.claude.com/docs/fr/github-actions-cloud-providers.md): Exécutez Claude Code GitHub Actions via Amazon Bedrock, Google Cloud's Agent Platform ou Microsoft Foundry au lieu de l'API Claude
- [Claude Code GitLab CI/CD](https://code.claude.com/docs/fr/gitlab-ci-cd.md): Découvrez comment intégrer Claude Code dans votre flux de travail de développement avec GitLab CI/CD

### Développer avec Claude Code

#### Agents et travail en parallèle

- [Exécuter des agents en parallèle](https://code.claude.com/docs/fr/agents.md): Comparez les façons dont Claude Code peut gérer plusieurs tâches à la fois : sous-agents, vue agent, équipes d'agents, workflows dynamiques et projets.
- [Créer des sous-agents personnalisés](https://code.claude.com/docs/fr/sub-agents.md): Créez et utilisez des sous-agents IA spécialisés dans Claude Code pour des workflows spécifiques à des tâches et une meilleure gestion du contexte.
- [Gérer plusieurs agents avec la vue agent](https://code.claude.com/docs/fr/agent-view.md): Lancez et gérez plusieurs sessions Claude Code à partir d'un seul écran. La vue agent affiche ce que chaque session fait et lesquelles ont besoin de votre intervention.
- [Orchestrer des équipes de sessions Claude Code](https://code.claude.com/docs/fr/agent-teams.md): Coordonnez plusieurs instances Claude Code travaillant ensemble en tant qu'équipe, avec des tâches partagées, la messagerie inter-agents et la gestion centralisée.
- [Messagerie entre vos autres sessions Claude Code](https://code.claude.com/docs/fr/cross-session-messaging.md): Laissez Claude lister et envoyer des messages à vos autres sessions Claude Code sur cette machine, et atteindre vos sessions sur d'autres machines ou sur le web.
- [Orchestrer des sous-agents à grande échelle avec des workflows dynamiques](https://code.claude.com/docs/fr/workflows.md): Les workflows dynamiques orchestrent de nombreux sous-agents à partir d'un script que Claude écrit et que vous pouvez relancer. Utilisez-les pour les audits de base de code, les migrations importantes et la recherche avec vérification croisée.
- [Exécuter des sessions parallèles avec worktrees](https://code.claude.com/docs/fr/worktrees.md): Isolez les sessions Claude Code parallèles dans des git worktrees séparés pour que les modifications ne se heurtent pas. Couvre le flag `--worktree`, l'isolation des subagents, `.worktreeinclude`, le nettoyage et les hooks VCS non-git.

#### MCP

- [Se connecter aux serveurs MCP](https://code.claude.com/docs/fr/mcp-quickstart.md): Ajoutez un serveur MCP à Claude Code, vérifiez la connexion et trouvez la configuration sur le disque.
- [Connecter Claude Code aux outils via MCP](https://code.claude.com/docs/fr/mcp.md): Découvrez comment connecter Claude Code à vos outils avec le Model Context Protocol.

#### Skills

- [Étendre Claude avec des skills](https://code.claude.com/docs/fr/skills.md): Créez, gérez et partagez des skills pour étendre les capacités de Claude dans Claude Code. Inclut les commandes personnalisées et les skills groupées.

#### Artefacts

- [Partager la sortie de session en tant qu'artefacts](https://code.claude.com/docs/fr/artifacts.md): Les artefacts transforment le travail de Claude Code en pages en direct et interactives sur claude.ai que vous pouvez garder privées, partager avec votre organisation ou publier via un lien public.

#### Automatisation

- [Automatiser les actions avec les hooks](https://code.claude.com/docs/fr/hooks-guide.md): Exécutez automatiquement des commandes shell lorsque Claude Code modifie des fichiers, termine des tâches ou a besoin d'une entrée. Formatez le code, envoyez des notifications, validez les commandes et appliquez les règles du projet.
- [Envoyer des événements dans une session active avec les canaux](https://code.claude.com/docs/fr/channels.md): Utilisez les canaux pour envoyer des messages, des alertes et des webhooks dans votre session Claude Code à partir d'un serveur MCP. Transférez les résultats CI, les messages de chat et les événements de surveillance pour que Claude puisse réagir en votre absence.
- [Exécuter des prompts selon un calendrier](https://code.claude.com/docs/fr/scheduled-tasks.md): Utilisez /loop et les outils de planification cron pour exécuter des prompts de manière répétée, interroger l'état ou définir des rappels ponctuels dans une session Claude Code.
- [Garder Claude orienté vers un objectif](https://code.claude.com/docs/fr/goal.md): Définissez une condition d'achèvement avec /goal et Claude continue de travailler jusqu'à ce qu'elle soit satisfaite, qu'un modèle la juge impossible, ou qu'une erreur que vous devez corriger efface l'objectif.
- [Exécuter Claude Code par programmation](https://code.claude.com/docs/fr/headless.md): Utilisez l'Agent SDK pour exécuter Claude Code par programmation depuis la CLI, Python ou TypeScript.
- [Lancer des sessions à partir de liens](https://code.claude.com/docs/fr/deep-links.md): Ouvrez une session Claude Code dans le terminal à partir d'une URL. Intégrez des liens `claude-cli://` dans des runbooks, des alertes et des tableaux de bord pour qu'un clic ouvre Claude Code dans le bon dépôt avec le bon prompt.

#### Guides

- [Configurer Claude Code dans un monorepo ou un grand dépôt de code](https://code.claude.com/docs/fr/large-codebases.md): Configurez Claude Code pour les monorepos et les grands dépôts à arborescence unique avec des fichiers CLAUDE.md imbriqués, des worktrees clairsemés, l'intelligence du code et des skills par package afin que Claude reste concentré sur le code sur lequel vous travaillez.

#### Dépannage

- [Dépanner l'installation et la connexion](https://code.claude.com/docs/fr/troubleshoot-install.md): Corrigez les erreurs de commande introuvable, PATH, permission, réseau et authentification lors de l'installation ou de la connexion à Claude Code.
- [Dépannage](https://code.claude.com/docs/fr/troubleshooting.md): Corrigez l'utilisation élevée du CPU ou de la mémoire, les blocages, le thrashing de l'auto-compaction et les problèmes de recherche dans Claude Code, et trouvez la bonne page pour d'autres problèmes.
- [Déboguer votre configuration](https://code.claude.com/docs/fr/debug-your-config.md): Diagnostiquez pourquoi CLAUDE.md, les paramètres, les hooks, les serveurs MCP ou les skills ne prennent pas effet. Utilisez /context, /doctor, /hooks et /mcp pour voir ce qui a réellement été chargé.
- [Référence des erreurs](https://code.claude.com/docs/fr/errors.md): Consultez les messages d'erreur d'exécution de Claude Code avec leur signification et comment les corriger.

### Plugins

#### Plugins

- [Aperçu des plugins](https://code.claude.com/docs/fr/plugins/overview.md): Comprenez ce qu'est un plugin Claude Code, quand vous en avez besoin au lieu d'une compétence autonome ou d'un serveur MCP, et quelle page lire pour en installer ou en créer un.

#### Utiliser des plugins

- [Installer et gérer les plugins](https://code.claude.com/docs/fr/plugins/install.md): Installez les plugins Claude Code à partir d'une marketplace sur n'importe quelle surface que vous utilisez, choisissez une portée d'installation et mettez-les à jour ou supprimez-les ultérieurement.
- [Les marketplaces d'Anthropic](https://code.claude.com/docs/fr/plugins/anthropic-marketplaces.md): Les marketplaces de plugins officielle et communautaire d'Anthropic pour Claude Code : leurs noms, leurs dépôts, comment ajouter chacune d'elles et où parcourir leurs plugins.
- [Plugins d'intelligence de code](https://code.claude.com/docs/fr/plugins/code-intelligence.md): Installez un plugin de serveur de langage pour que Claude voie les erreurs de type après les modifications et navigue dans le code par symbole, et répondez à la boîte de dialogue de recommandation du plugin LSP.
- [Sécurité et confiance des plugins](https://code.claude.com/docs/fr/plugins/security.md): Décidez si vous faites confiance à un plugin avant de l'installer, de ce qu'un plugin peut faire sur votre machine à la façon de l'examiner et de le supprimer.

#### Créer des plugins

- [Créer un plugin Claude Code](https://code.claude.com/docs/fr/plugins/create.md): Créez votre premier plugin Claude Code à partir d'un répertoire vide, testez-le sans marketplace et convertissez une configuration .claude/ existante.
- [Ajouter des composants à un plugin](https://code.claude.com/docs/fr/plugins/components.md): Ajoutez des skills, des hooks, des serveurs MCP et d'autres types de composants à un plugin Claude Code, avec un exemple qui valide chacun.
- [Dépendances des plugins](https://code.claude.com/docs/fr/plugins/dependencies.md): Déclarez les plugins dont votre plugin dépend, avec des plages de versions telles que ^1.2, et découvrez comment Claude Code installe, résout et élague les dépendances.
- [Tester les plugins avec des evals](https://code.claude.com/docs/fr/plugin-evals.md): Écrivez des cas d'eval pour votre plugin Claude Code, exécutez-les avec claude plugin eval, notez les résultats, comparez-les avec une base de référence sans plugin et contrôlez CI sur le score.
- [Publier et distribuer un plugin](https://code.claude.com/docs/fr/plugins/publish.md): Publiez un plugin Claude Code via votre propre marketplace ou le répertoire d'Anthropic, avec une checklist de pré-lancement et comment les utilisateurs reçoivent les mises à jour.
- [Mesurer le coût et l'utilisation d'un plugin](https://code.claude.com/docs/fr/plugins/measure.md): Mesurez le coût en tokens d'un plugin Claude Code, découvrez si les gens l'utilisent toujours, et sélectionnez les événements de télémétrie pour les questions de plugins à l'échelle de l'organisation.
- [Recommander votre plugin depuis votre CLI](https://code.claude.com/docs/fr/plugins/cli-hints.md): Invitez les utilisateurs de Claude Code à installer votre plugin de la marketplace officielle en émettant une balise claude-code-hint depuis votre CLI ou SDK.

#### Mods

- [Aperçu des mods](https://code.claude.com/docs/fr/plugins/mods/overview.md): Ajoutez des volets, des commandes et des règles d'appel d'outils à Claude Code avec un mod. Découvrez ce qu'un mod peut faire, comment en créer ou en installer un, et où les mods s'exécutent.
- [Créer un mod](https://code.claude.com/docs/fr/plugins/mods/create.md): Demandez à Claude d'écrire un mod Claude Code à partir d'une description, ou écrivez-en un vous-même qui compte les appels d'outils et ajoute une commande. Apprenez la boucle de rechargement et de validation.
- [Référence des mods](https://code.claude.com/docs/fr/plugins/mods/reference.md): Trouvez les déclarations de types qui répertorient chaque événement, méthode et prop des mods, et consultez l'organisation des fichiers, ce que chaque application affiche et les limites.

##### Développer

- [Dessiner dans l'interface avec un mod](https://code.claude.com/docs/fr/plugins/mods/interface.md): Dessinez des volets, une bande au-dessus de l'invite, des boutons et des champs de texte à partir d'un mod Claude Code, gérez les appuis et les entrées, et conservez l'état entre les redessinages et les sessions.
- [Galerie d'interface pour les mods](https://code.claude.com/docs/fr/plugins/mods/gallery.md): Découvrez les éléments d'interface qu'un mod Claude Code peut dessiner, comme du texte, des boutons, des champs, du Markdown, du code et des diffs, avec des exemples de code et des captures d'écran du terminal.
- [Réagir aux événements avec un mod](https://code.claude.com/docs/fr/plugins/mods/events.md): Gérez les événements Claude Code à partir d'un mod : observez, réécrivez ou répondez aux appels d'outils, aux invites et aux tours, filtrez les événements qu'un hook gère, et planifiez pour d'autres mods.
- [Utiliser l'API mods](https://code.claude.com/docs/fr/plugins/mods/api.md): Appelez l'API mods à partir d'un mod Claude Code pour ajouter des commandes et des outils, appeler un modèle, exécuter du travail sur un minuteur, envoyer des messages à d'autres sessions et accéder aux fichiers et au réseau.

##### Tester et dépanner

- [Tester un mod](https://code.claude.com/docs/fr/plugins/mods/test.md): Écrivez des tests automatisés pour un mod Claude Code qui lèvent des événements, remplacent les réponses de Claude Code et appuient sur des boutons, sans session, connexion ou réseau.
- [Dépanner un mod](https://code.claude.com/docs/fr/plugins/mods/troubleshoot.md): Découvrez pourquoi un mod Claude Code ne fait rien : associez le symptôme ou le message à sa cause, consultez les messages de refus et lisez le journal de débogage.

#### Gérer une marketplace

- [Créer une marketplace](https://code.claude.com/docs/fr/plugins/create-marketplace.md): Créez une marketplace de plugins à partir d'un fichier marketplace.json et testez-la localement avant de l'héberger.
- [Héberger et maintenir une marketplace](https://code.claude.com/docs/fr/plugins/host-marketplace.md): Publiez une marketplace de plugins où les utilisateurs peuvent y accéder, accordez l'accès à une marketplace privée, et publiez des mises à jour et des renommages sans casser les installations.
- [Recommander des plugins pour votre organisation](https://code.claude.com/docs/fr/plugins/relevance.md): Ajoutez un bloc de pertinence aux entrées de plugins de la marketplace afin que Claude Code les suggère lorsque le travail d'un utilisateur correspond, et autorisez la marketplace dans les paramètres gérés.

#### Gérer les plugins de votre organisation

- [Gérer les plugins Claude Code pour votre organisation](https://code.claude.com/docs/fr/plugins/org.md): Contrôlez les plugins que Claude Code installe et autorise sur chaque machine de votre organisation via des paramètres gérés.
- [Gérer les mods pour votre organisation](https://code.claude.com/docs/fr/plugins/mods/admin.md): Contrôlez les mods Claude Code avec des paramètres gérés : arrêtez les mods installés par les utilisateurs, autorisez uniquement les vôtres, examinez ce qu'un mod peut faire, et appliquez une politique avec votre propre mod.

#### Dépannage

- [Dépanner les plugins](https://code.claude.com/docs/fr/plugins/troubleshooting.md): Corrigez les erreurs de plugins dans Claude Code. Trouvez le message exact que vous avez vu, regroupé par étape depuis l'exécution de /plugin jusqu'à l'installation et la politique organisationnelle.
- [Référence du chargement des plugins](https://code.claude.com/docs/fr/plugins/loading.md): Tracez d'où Claude Code charge chaque plugin, quel fichier de paramètres décide s'il se charge, et pourquoi une mise à jour n'a rien changé.

#### Référence

- [Référence du manifeste de plugin](https://code.claude.com/docs/fr/plugins/manifest-reference.md): Référence pour plugin.json : les champs avec leurs types et valeurs par défaut, les formes de chemin acceptées, et les schémas userConfig et variables d'environnement.
- [Référence Marketplace](https://code.claude.com/docs/fr/plugins/marketplace-reference.md): Référence des champs marketplace.json, des entrées de plugin et des objets source de plugin et marketplace, avec les emplacements où chacun est valide.
- [Référence des commandes de plugin](https://code.claude.com/docs/fr/plugins/cli-reference.md): Référence des commandes shell claude plugin, de /plugin et /reload-plugins dans une session, et des flags qui chargent un plugin pour une seule session.

### Administration

#### Configuration et accès

- [Configurer Claude Code pour votre organisation](https://code.claude.com/docs/fr/admin-setup.md): Une carte de décision pour les administrateurs déployant Claude Code, couvrant les fournisseurs d'API, les paramètres gérés, l'application des politiques, la surveillance de l'utilisation et la gestion des données.
- [Configuration avancée](https://code.claude.com/docs/fr/setup.md): Configuration requise, installation spécifique à la plateforme, gestion des versions et désinstallation pour Claude Code.
- [Authentification](https://code.claude.com/docs/fr/authentication.md): Connectez-vous à Claude Code et configurez l'authentification pour les particuliers, les équipes et les organisations.
- [Déployer les paramètres gérés](https://code.claude.com/docs/fr/managed-settings.md): Déployez les paramètres gérés sur la machine de chaque développeur : mécanismes de livraison par système d'exploitation, comment Claude Code combine les sources gérées, et comment vérifier l'application.
- [Configurer les paramètres gérés par le serveur](https://code.claude.com/docs/fr/server-managed-settings.md): Configurez centralement Claude Code pour votre organisation via des paramètres livrés par le serveur, sans nécessiter d'infrastructure de gestion des appareils.
- [Contrôlez l'accès aux serveurs MCP pour votre organisation](https://code.claude.com/docs/fr/managed-mcp.md): Limitez les serveurs MCP que les utilisateurs peuvent ajouter ou connecter, ou fournissez des serveurs à tous les utilisateurs, avec des fichiers de configuration gérés, des paramètres gérés, des listes blanches et des listes noires.
- [Configurer le mode auto](https://code.claude.com/docs/fr/auto-mode-config.md): Indiquez au classificateur du mode auto quels dépôts, buckets et domaines votre organisation approuve, définissez vos propres règles de blocage et d'autorisation, et inspectez votre configuration.

#### Déploiement

- [Aperçu du déploiement en entreprise](https://code.claude.com/docs/fr/third-party-integrations.md): Découvrez comment Claude Code peut s'intégrer à divers services tiers et infrastructures pour répondre aux exigences de déploiement en entreprise.
- [Disponibilité des fonctionnalités](https://code.claude.com/docs/fr/feature-availability.md): Comparez les fonctionnalités de Claude Code qui fonctionnent sur chaque plan d'abonnement Anthropic, la Console Anthropic et les fournisseurs cloud tels qu'Amazon Bedrock et Google Cloud.
- [Claude Code sur Amazon Bedrock](https://code.claude.com/docs/fr/amazon-bedrock.md): Découvrez comment configurer Claude Code via Amazon Bedrock, y compris la configuration, la configuration IAM et le dépannage.
- [Claude Code sur Claude Platform on AWS](https://code.claude.com/docs/fr/claude-platform-on-aws.md): Configurez Claude Code pour utiliser l'API Claude exploitée par Anthropic avec l'authentification AWS, le contrôle d'accès IAM et la facturation AWS Marketplace.
- [Claude Code avec les modèles Claude sur Google Cloud (géré par Anthropic)](https://code.claude.com/docs/fr/claude-models-on-google-cloud-anthropic-managed.md): Configurez Claude Code pour utiliser l'API Claude qu'Anthropic exécute via votre projet Google Cloud, avec les identifiants Google Cloud, IAM et la facturation Marketplace.
- [Claude Code sur la Plateforme Agent de Google Cloud](https://code.claude.com/docs/fr/google-vertex-ai.md): Découvrez comment configurer Claude Code via la Plateforme Agent de Google Cloud, anciennement Vertex AI, y compris la configuration, la configuration IAM et la résolution des problèmes.
- [Claude Code sur Microsoft Foundry](https://code.claude.com/docs/fr/microsoft-foundry.md): Découvrez comment configurer Claude Code via Microsoft Foundry, y compris la configuration, les paramètres et la résolution des problèmes.
- [Configuration réseau d'entreprise](https://code.claude.com/docs/fr/network-config.md): Configurez Claude Code pour les environnements d'entreprise avec des serveurs proxy, des autorités de certification (CA) personnalisées et l'authentification mutuelle Transport Layer Security (mTLS).
- [Exécuter Claude Code via un lanceur d'entreprise](https://code.claude.com/docs/fr/corporate-launcher.md): Acheminez les processus que Claude Code démarre à partir de son propre binaire, y compris le service d'arrière-plan et chaque session de vue agent, via un lanceur obligatoire avec CLAUDE_CODE_PROCESS_WRAPPER ou le paramètre processWrapper.
- [Conteneurs de développement](https://code.claude.com/docs/fr/devcontainer.md): Exécutez Claude Code dans un conteneur de développement pour des environnements cohérents et isolés dans toute votre équipe.

#### Passerelles

- [Exécuter Claude Code via une passerelle](https://code.claude.com/docs/fr/gateways.md): Acheminez Claude Code via une passerelle auto-hébergée pour les identifiants centralisés, le suivi de l'utilisation et les contrôles de coûts. Couvre l'architecture, la passerelle d'applications Claude d'Anthropic et l'utilisation d'autres produits de passerelle.

##### Passerelle des applications Claude

- [Passerelle Claude apps pour Amazon Bedrock, Claude Platform sur AWS, Google Cloud et Microsoft Foundry](https://code.claude.com/docs/fr/claude-apps-gateway.md): Exécutez Claude Code via Amazon Bedrock, Claude Platform sur AWS, Google Cloud ou Microsoft Foundry derrière une passerelle auto-hébergée avec authentification SSO, accès aux modèles par groupe et télémétrie OTLP.
- [Configuration de la passerelle Claude apps](https://code.claude.com/docs/fr/claude-apps-gateway-config.md): Référence pour chaque option gateway.yaml : écouteur et TLS, OIDC, session, magasin Postgres, amonts Amazon Bedrock, Claude Platform sur AWS, Agent Platform de Google Cloud et Microsoft Foundry, routage des modèles, politiques gérées et télémétrie.
- [Limites de dépenses de la passerelle Claude apps](https://code.claude.com/docs/fr/claude-apps-gateway-spend-limits.md): Limitez les dépenses de chaque développeur via la passerelle Claude apps par jour, semaine ou mois. Définissez les limites avec une API Admin et la passerelle les applique en direct à chaque requête.
- [Déploiement et exploitation de la passerelle Claude apps](https://code.claude.com/docs/fr/claude-apps-gateway-deploy.md): Enregistrez la passerelle auprès de votre fournisseur d'identité, créez le conteneur, déployez sur Kubernetes ou Cloud Run, et exploitez-la : vérifications de santé, rotation des secrets, mises à jour et sécurité.
- [Déployer la passerelle Claude apps sur AWS](https://code.claude.com/docs/fr/claude-apps-gateway-on-aws.md): Un exemple concret d'exécution de la passerelle Claude apps sur AWS : ECS Fargate ou EKS, Amazon RDS pour PostgreSQL, AWS Secrets Manager et authentification par rôle IAM vers Amazon Bedrock.
- [Déployer la passerelle Claude apps sur Google Cloud](https://code.claude.com/docs/fr/claude-apps-gateway-on-gcp.md): Un exemple concret d'exécution de la passerelle Claude apps sur Google Cloud : Cloud Run ou GKE, Cloud SQL pour PostgreSQL, Secret Manager et authentification par compte de service vers Agent Platform de Google Cloud.

##### Autres passerelles

- [Autres passerelles LLM](https://code.claude.com/docs/fr/llm-gateway.md): Acheminez Claude Code via une passerelle LLM que votre organisation exécute déjà. Couvre la connexion de Claude Code à une passerelle, le déploiement d'une passerelle pour votre organisation et ce que Claude Code envoie à une passerelle.
- [Connecter Claude Code à une passerelle LLM](https://code.claude.com/docs/fr/llm-gateway-connect.md): Pointez Claude Code vers la passerelle LLM de votre organisation. Vérifiez si votre administrateur l'a déjà configurée, ou définissez vous-même l'URL de base et les identifiants, puis vérifiez la connexion et corrigez les erreurs de passerelle.
- [Déployer une passerelle LLM pour votre organisation](https://code.claude.com/docs/fr/llm-gateway-rollout.md): Déployez un produit de passerelle pour Claude Code : configurez-le pour transférer ce que Claude Code envoie, émettez des identifiants de développeur, distribuez la configuration via les paramètres gérés, et vérifiez le déploiement.
- [Guide de compatibilité de la passerelle Claude Code](https://code.claude.com/docs/fr/llm-gateway-protocol.md): Maintenez une passerelle LLM compatible avec Claude Code : les points de terminaison qu'elle appelle, les en-têtes et champs de corps à transmettre, et ce qui se casse quand ils sont supprimés.

#### Utilisation et coûts

- [Surveillance](https://code.claude.com/docs/fr/monitoring-usage.md): Découvrez comment activer et configurer OpenTelemetry pour Claude Code.
- [Gérer les coûts efficacement](https://code.claude.com/docs/fr/costs.md): Suivez l'utilisation des tokens, définissez des limites de dépenses pour l'équipe, et réduisez les coûts de Claude Code grâce à la gestion du contexte, la sélection du modèle, les paramètres de réflexion étendue et les hooks de prétraitement.
- [Suivre l'utilisation de l'équipe avec l'analytique](https://code.claude.com/docs/fr/analytics.md): Consultez les métriques d'utilisation de Claude Code, suivez l'adoption et mesurez la vélocité d'ingénierie dans le tableau de bord analytique.

#### Sécurité et données

- [Sécurité](https://code.claude.com/docs/fr/security.md): Découvrez les protections de sécurité de Claude Code et les meilleures pratiques pour une utilisation sûre.
- [Utilisation des données](https://code.claude.com/docs/fr/data-usage.md): Découvrez les politiques d'utilisation des données d'Anthropic pour Claude
- [Zéro conservation des données](https://code.claude.com/docs/fr/zero-data-retention.md): Découvrez la conservation zéro des données (ZDR) pour Claude Code, disponible pour les comptes qualifiés sur Claude for Enterprise, y compris la portée, les fonctionnalités désactivées et comment demander l'activation.
- [Configurer Claude Code (mode local) pour une organisation compatible HIPAA](https://code.claude.com/docs/fr/hipaa-setup.md): Préparez les ordinateurs des développeurs pour exécuter Claude Code (mode local) sous la configuration HIPAA. Couvre les versions, l'accès réseau, les paramètres gérés et les données locales.

#### Adoption

- [Kit de communication](https://code.claude.com/docs/fr/communications-kit.md): Annonces de lancement, messages de campagne progressive et réponses FAQ pour déployer Claude Code dans votre organisation d'ingénierie.
- [Kit du champion](https://code.claude.com/docs/fr/champion-kit.md): Un guide pratique pour les ingénieurs qui défendent Claude Code en interne : quoi partager, comment répondre aux questions et comment augmenter l'adoption dans votre équipe.

### Configuration

#### Paramètres

- [Fichiers de paramètres et précédence](https://code.claude.com/docs/fr/settings.md): Modifiez les paramètres Claude Code, choisissez la portée à laquelle appartient une clé, vérifiez la modification, et apprenez quelle valeur Claude Code utilise quand une clé est définie à plusieurs endroits.
- [Tous les paramètres](https://code.claude.com/docs/fr/settings-reference.md): Référence des clés settings.json de Claude Code : où chacune se place, son type et sa valeur par défaut, et un exemple prêt à coller, avec un index des clés.
- [Fichiers de paramètres d'exemple](https://code.claude.com/docs/fr/settings-example.md): Fichiers settings.json réalistes pour un développeur, une équipe et une organisation : copiez-en un, conservez les clés que vous voulez et modifiez les valeurs.

#### Permissions et sandboxing

- [Configurer les permissions](https://code.claude.com/docs/fr/permissions.md): Contrôlez ce à quoi Claude Code peut accéder et ce qu'il peut faire avec des règles de permission granulaires, des modes et des politiques gérées.
- [Choisir un mode de permission](https://code.claude.com/docs/fr/permission-modes.md): Contrôlez si Claude demande votre accord avant d'agir. Changez de mode de permission avec Shift+Tab dans la CLI, l'indicateur de mode dans VS Code ou le sélecteur de mode dans Desktop.
- [Frais des requêtes du classifieur du mode auto](https://code.claude.com/docs/fr/auto-mode-classifier-billing.md): Résolvez l'avis de Claude Code indiquant que cette session n'est pas éligible aux requêtes gratuites du classifieur du mode auto : ce qu'il signifie, pourquoi il apparaît et que faire.
- [Configurer l'outil Bash en sandbox](https://code.claude.com/docs/fr/sandboxing.md): Restreignez les fichiers et les hôtes réseau auxquels les commandes shell de Claude Code peuvent accéder grâce au sandbox intégré. Activez-le, définissez ses limites et corrigez ce qu'il empêche de fonctionner.
- [Choisir un environnement sandbox](https://code.claude.com/docs/fr/sandbox-environments.md): Comparez les options de sandbox Claude Code : l'outil Bash sandboxé intégré, le runtime sandbox, les dev containers, Docker et les machines virtuelles. Choisissez l'isolation appropriée pour votre modèle de menace.

#### Environnements

- [Configurer les environnements cloud](https://code.claude.com/docs/fr/cloud-environments.md): Configurez les environnements cloud pour les sessions Claude Code cloud : niveaux d'accès réseau, variables d'environnement, scripts de configuration et mise en cache d'environnement.

##### Environnements auto-hébergés

- [Environnements auto-hébergés](https://code.claude.com/docs/fr/self-hosted-environments.md): Exécutez les sessions cloud Claude Code sur l'infrastructure que vous contrôlez : configurez un environnement auto-hébergé, déployez des runners, et routez les sessions vers votre propre calcul.
- [Démarrage rapide des environnements auto-hébergés](https://code.claude.com/docs/fr/self-hosted-environments-quickstart.md): Configurez votre premier environnement auto-hébergé : installez Claude Code, créez l'environnement, démarrez un runner et routez une session vers celui-ci.
- [Déployer des environnements auto-hébergés en production](https://code.claude.com/docs/fr/self-hosted-environments-deploy.md): Exécuter des runners auto-hébergés en production : durcissement de la sécurité, contrôle de la sortie réseau, identifiants git, recettes Kubernetes et Compose, et dépannage.
- [Personnaliser les sessions dans les environnements auto-hébergés](https://code.claude.com/docs/fr/self-hosted-environments-configuration.md): Personnalisez les sessions d'environnement auto-hébergé avec des scripts wrapper pour les identifiants par session, les hooks de cycle de vie et le spawning de runners à la demande.
- [Tester les environnements auto-hébergés de bout en bout](https://code.claude.com/docs/fr/self-hosted-environments-testing.md): Vérifiez une image de runner auto-hébergée à partir de CI : envoyez une session avec la CLI, lisez les réponses de Claude via un hook Stop, et scriptez la boucle complète.
- [Référence des environnements auto-hébergés](https://code.claude.com/docs/fr/self-hosted-environments-reference.md): Référence pour le runner et l'orchestrateur auto-hébergés : flags CLI, variables d'environnement et métriques Prometheus.
- [Vérifier l'identité de session dans les environnements auto-hébergés](https://code.claude.com/docs/fr/self-hosted-environments-identity.md): Vérifiez le JWT CLAUDE_CODE_SESSION_ACCESS_TOKEN afin que les services de votre réseau puissent faire confiance aux demandes provenant de sessions dans votre environnement auto-hébergé.

#### Modèle et réponses

- [Configuration du modèle](https://code.claude.com/docs/fr/model-config.md): Configurez le modèle utilisé par Claude Code, les niveaux d'effort, le contexte étendu et la fenêtre d'auto-compaction
- [Accélérez les réponses avec le mode rapide](https://code.claude.com/docs/fr/fast-mode.md): Obtenez des réponses Opus et Fable plus rapides dans Claude Code en activant le mode rapide avec `/fast`.
- [Escalader les décisions difficiles avec l'outil advisor](https://code.claude.com/docs/fr/advisor.md): Associez votre modèle principal à un modèle advisor plus puissant que Claude consulte aux moments clés pendant une tâche.
- [Exécuter des appels d'outils depuis du code avec Code Mode](https://code.claude.com/docs/fr/code-mode.md): Essayez Code Mode, une fonctionnalité expérimentale dans laquelle Claude écrit du JavaScript qui effectue plusieurs appels d'outils en une seule étape.
- [Styles de sortie](https://code.claude.com/docs/fr/output-styles.md): Modifiez le rôle, le ton et le format de réponse de Claude Code avec un style de sortie intégré tel que Concis ou Explicatif, ou écrivez un style personnalisé.

#### Interface

- [Configurer votre terminal pour Claude Code](https://code.claude.com/docs/fr/terminal-config.md): Corrigez Shift+Enter pour les sauts de ligne, recevez une sonnerie du terminal lorsque Claude termine, configurez tmux, harmonisez le thème de couleurs et activez le mode Vim dans la CLI de Claude Code.
- [Rendu en plein écran](https://code.claude.com/docs/fr/fullscreen.md): Activez un mode de rendu plus fluide et sans scintillement avec support de la souris et une utilisation mémoire stable dans les longues conversations.
- [Utiliser Claude Code avec un lecteur d'écran](https://code.claude.com/docs/fr/accessibility.md): Configurez Claude Code pour les lecteurs d'écran tels que VoiceOver et NVDA, ainsi que les paramètres pour les loupes d'écran, le mouvement réduit et les thèmes adaptés aux daltoniens.
- [Dictée vocale](https://code.claude.com/docs/fr/voice-dictation.md): Parlez vos invites dans l'interface de ligne de commande Claude Code avec la dictée vocale en maintenant ou en appuyant.
- [Personnalisez votre barre de statut](https://code.claude.com/docs/fr/statusline.md): Configurez une barre de statut personnalisée pour surveiller l'utilisation de la fenêtre de contexte, les coûts et l'état git dans Claude Code
- [Personnaliser les raccourcis clavier](https://code.claude.com/docs/fr/keybindings.md): Personnalisez les raccourcis clavier dans Claude Code avec un fichier de configuration des liaisons de touches.

### Référence

#### Référence

- [Référence CLI](https://code.claude.com/docs/fr/cli-reference.md): Référence pour l'interface de ligne de commande Claude Code, incluant les commandes et les flags.
- [Commandes](https://code.claude.com/docs/fr/commands.md): Référence des commandes disponibles dans Claude Code, y compris les commandes intégrées et les skills fournis.
- [Variables d'environnement](https://code.claude.com/docs/fr/env-vars.md): Référence pour les variables d'environnement qui contrôlent le comportement de Claude Code.
- [Référence des outils](https://code.claude.com/docs/fr/tools-reference.md): Référence des outils que Claude Code peut utiliser, y compris les exigences en matière de permissions et le comportement propre à chaque outil.
- [Mode interactif](https://code.claude.com/docs/fr/interactive-mode.md): Référence des raccourcis clavier, modes d'entrée et fonctionnalités interactives dans les sessions Claude Code.
- [Checkpointing](https://code.claude.com/docs/fr/checkpointing.md): Suivez, rembobinez et résumez les modifications et la conversation de Claude pour gérer l'état de la session.
- [Référence des hooks](https://code.claude.com/docs/fr/hooks.md): Référence pour les événements de hook Claude Code, le schéma de configuration, les formats d'entrée/sortie JSON, les codes de sortie, les hooks asynchrones, les hooks HTTP, les hooks de prompt et les hooks d'outils MCP.
- [Référence des canaux](https://code.claude.com/docs/fr/channels-reference.md): Créez un serveur MCP qui envoie des webhooks, des alertes et des messages de chat dans une session Claude Code. Référence du contrat de canal : déclaration de capacité, événements de notification, outils de réponse, contrôle de l'expéditeur et relais de permission.

#### Glossaire

- [Glossaire](https://code.claude.com/docs/fr/glossary.md): Définitions de la terminologie Claude Code. Découvrez ce que signifient agentic loop, compaction, CLAUDE.md, hooks, subagents, MCP et autres concepts fondamentaux.

### SDK Agent

#### Agent SDK

- [Présentation du SDK Agent](https://code.claude.com/docs/fr/agent-sdk/overview.md): Créez des agents IA de production avec Claude Code en tant que bibliothèque
- [Démarrage rapide](https://code.claude.com/docs/fr/agent-sdk/quickstart.md): Commencez avec le SDK Agent Python ou TypeScript pour créer des agents IA qui fonctionnent de manière autonome
- [Migrer vers Claude Agent SDK](https://code.claude.com/docs/fr/agent-sdk/migration-guide.md): Guide pour migrer les SDK TypeScript et Python de Claude Code vers Claude Agent SDK
- [Dépanner le SDK Agent](https://code.claude.com/docs/fr/agent-sdk/troubleshooting.md): Corrigez les erreurs du SDK Agent : la CLI Claude Code ne démarre pas ou se termine, votre générateur de prompts lève une exception, un message d'outil est trop volumineux, ou la sortie structurée est manquante.

#### Créer des agents

- [Configurer votre agent](https://code.claude.com/docs/fr/agent-sdk/configuration.md): Configurez les sessions du SDK Agent : composez l'objet options, définissez le modèle, l'environnement et les limites, et trouvez la page de chaque option de fonctionnalité.
- [Exemples](https://code.claude.com/docs/fr/agent-sdk/examples.md): Trouvez un projet Agent SDK complet et exécutable ou une recette guidée du Claude Cookbook qui correspond à ce que vous souhaitez construire.

#### Concepts fondamentaux

- [Fonctionnement de la boucle d'agent](https://code.claude.com/docs/fr/agent-sdk/agent-loop.md): Comprenez le cycle de vie des messages, l'exécution des outils, la fenêtre de contexte et l'architecture qui alimentent vos agents SDK.
- [Utiliser les fonctionnalités de Claude Code dans le SDK](https://code.claude.com/docs/fr/agent-sdk/claude-code-features.md): Chargez les instructions de projet, les compétences, les hooks et autres fonctionnalités de Claude Code dans vos agents SDK.
- [Travailler avec les sessions](https://code.claude.com/docs/fr/agent-sdk/sessions.md): Comment les sessions conservent l'historique des conversations de l'agent, et quand utiliser continue, resume et fork pour revenir à une exécution antérieure.
- [Persister les sessions dans un stockage externe](https://code.claude.com/docs/fr/agent-sdk/session-storage.md): Miroir les transcriptions de session Agent SDK vers votre propre magasin d'objets, magasin clé-valeur ou base de données afin que d'autres hôtes puissent reprendre vos sessions.

#### Entrée et sortie

- [Envoyer des messages à un agent en cours d'exécution](https://code.claude.com/docs/fr/agent-sdk/streaming-vs-single-mode.md): Envoyez des messages de suivi et des images à une session de l'Agent SDK avec le streaming input, lisez chaque réponse et interrompez une réponse pour réorienter Claude.
- [Gérer les approbations et les entrées utilisateur](https://code.claude.com/docs/fr/agent-sdk/user-input.md): Présentez les demandes d'approbation et les questions de clarification de Claude aux utilisateurs, puis renvoyez leurs décisions au SDK.
- [Diffuser les réponses en temps réel](https://code.claude.com/docs/fr/agent-sdk/streaming-output.md): Recevez les réponses en temps réel du SDK Agent à mesure que le texte et les appels d'outils sont diffusés
- [Obtenir une sortie structurée des agents](https://code.claude.com/docs/fr/agent-sdk/structured-outputs.md): Retourner du JSON validé à partir de workflows d'agents en utilisant JSON Schema, Zod ou Pydantic. Obtenir des données structurées et type-safe après une utilisation multi-tour d'outils.

#### Étendre avec des outils

- [Donner à Claude des outils personnalisés](https://code.claude.com/docs/fr/agent-sdk/custom-tools.md): Définissez des outils personnalisés avec le serveur MCP en processus du SDK Agent pour que Claude puisse appeler vos fonctions, accéder à vos API et effectuer des opérations spécifiques au domaine.
- [Connecter à des outils externes avec MCP](https://code.claude.com/docs/fr/agent-sdk/mcp.md): Configurez les serveurs MCP pour étendre votre agent avec des outils externes. Couvre les types de transport, la recherche d'outils pour les grands ensembles d'outils, l'authentification et la gestion des erreurs.
- [Adapter à de nombreux outils avec la recherche d'outils](https://code.claude.com/docs/fr/agent-sdk/tool-search.md): Adaptez votre agent à des milliers d'outils en découvrant et chargeant uniquement ce qui est nécessaire, à la demande.
- [Sous-agents dans le SDK](https://code.claude.com/docs/fr/agent-sdk/subagents.md): Définissez et invoquez des sous-agents pour isoler le contexte, exécuter des tâches en parallèle et appliquer des instructions spécialisées dans vos applications Claude Agent SDK.

#### Personnaliser le comportement

- [Modification des invites système](https://code.claude.com/docs/fr/agent-sdk/modifying-system-prompts.md): Choisissez entre le préréglage `claude_code` et une invite système personnalisée, et personnalisez le comportement avec CLAUDE.md, les styles de sortie, append, ou une invite entièrement personnalisée.
- [Étendre les agents avec des skills](https://code.claude.com/docs/fr/agent-sdk/skills.md): Contrôlez les skills que Claude peut invoquer dans les sessions du Claude Agent SDK, distribuez les commandes par nom et créez des skills que vos sessions découvrent
- [Plugins dans le SDK](https://code.claude.com/docs/fr/agent-sdk/plugins.md): Chargez des plugins personnalisés pour étendre Claude Code avec des skills, des agents, des hooks et des serveurs MCP via le SDK Agent

#### Contrôle et observabilité

- [Configurer les permissions](https://code.claude.com/docs/fr/agent-sdk/permissions.md): Contrôlez comment votre agent utilise les outils avec les modes de permission, les hooks et les règles déclaratives d'autorisation/refus.
- [Intercepter et contrôler le comportement des agents avec des hooks](https://code.claude.com/docs/fr/agent-sdk/hooks.md): Interceptez et personnalisez le comportement des agents aux points d'exécution clés avec des hooks
- [Rembobiner les modifications de fichiers avec les points de contrôle](https://code.claude.com/docs/fr/agent-sdk/file-checkpointing.md): Suivre les modifications de fichiers pendant les sessions d'agent et restaurer les fichiers à n'importe quel état antérieur
- [Suivre les coûts et l'utilisation](https://code.claude.com/docs/fr/agent-sdk/cost-tracking.md): Découvrez comment suivre l'utilisation des tokens, estimer les coûts et configurer la mise en cache des invites avec le Claude Agent SDK.
- [Observabilité avec OpenTelemetry](https://code.claude.com/docs/fr/agent-sdk/observability.md): Exportez les traces, les métriques et les événements du SDK Agent vers votre backend d'observabilité en utilisant OpenTelemetry.
- [Suivre les tâches](https://code.claude.com/docs/fr/agent-sdk/todo-tracking.md): Suivre les tâches dans les sessions du SDK Agent et afficher la progression de Claude dans votre application à partir d'appels d'outils structurés

#### Déploiement

- [Héberger l'Agent SDK](https://code.claude.com/docs/fr/agent-sdk/hosting.md): Déployez l'Agent SDK en production : architecture de sous-processus, persistance des sessions, mise à l'échelle, observabilité et isolation multi-locataire pour Docker, Kubernetes et fournisseurs de sandbox.
- [Déployer des agents IA de manière sécurisée](https://code.claude.com/docs/fr/agent-sdk/secure-deployment.md): Un guide pour sécuriser les déploiements de Claude Code et du SDK Agent avec l'isolation, la gestion des identifiants et les contrôles réseau

#### Références du SDK

- [Référence du SDK Agent - TypeScript](https://code.claude.com/docs/fr/agent-sdk/typescript.md): Référence API complète du SDK Agent TypeScript, incluant toutes les fonctions, types et interfaces.
- [API de session TypeScript SDK V2 (supprimée)](https://code.claude.com/docs/fr/agent-sdk/typescript-v2-preview.md): Référence pour l'API de session supprimée V2 du SDK Agent TypeScript, avec des modèles send/stream basés sur les sessions pour les conversations multi-tours.
- [Référence du SDK Agent - Python](https://code.claude.com/docs/fr/agent-sdk/python.md): Référence API complète du SDK Agent Python, incluant toutes les fonctions, types et classes.

### Ressources

#### Ressources

- [Aspects juridiques et conformité](https://code.claude.com/docs/fr/legal-and-compliance.md): Accords juridiques, certifications de conformité et informations de sécurité pour Claude Code.
