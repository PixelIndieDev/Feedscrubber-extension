# Politique de confidentialité de Feedscrubber

Ceci est une traduction de la politique de confidentialité en anglais ([PRIVACY.md](../PRIVACY.md)). En cas de différence entre les deux, la version anglaise s'applique.

En vigueur à partir du 2026-12-18.

Feedscrubber masque les vidéos et les titres des chaînes IA sur YouTube et YouTube Music à l'aide d'une liste de blocage publique hébergée dans le dépôt GitHub. L'extension utilise cette liste de blocage uniquement pour son propre fonctionnement. Elle n'envoie aucune recherche, vidéo, titre, abonnement, etc. au développeur ni à des tiers. La seule exception est le partage facultatif de vos ajouts manuels (désactivé par défaut, voir ci-dessous). Les informations restent sur votre appareil et sont supprimées de la mémoire lorsqu'elles ne sont plus nécessaires.

## Ce que l'extension lit

Elle lit uniquement des données sur www.youtube.com, m.youtube.com et music.youtube.com. Sur ces sites, elle lit les données que YouTube envoie pour la page (ID de vidéos, ID de chaînes, noms de chaînes et options de commentaires de chaque élément) afin de décider quels éléments masquer. Elle lit aussi les abonnements de votre compte YouTube, afin que les chaînes auxquelles vous êtes abonné ne soient pas bloquées.

Lorsque la détection automatique de l'IA est activée (par défaut), elle lit aussi le titre de chaque vidéo, Short et titre et, pour la vidéo que vous ouvrez, le propre label IA de YouTube. Sur votre appareil, elle y cherche le label IA de YouTube ou des signes clairs, comme « généré par IA » ou « #aiart » dans le titre, ou « IA » dans le nom de la chaîne avec « #ai » ou le nom d'un outil d'IA. Rien de tout cela n'est envoyé. Une chaîne trouvée est masquée aussitôt et, si « Bloquer les chaînes trouvées avec Feedscrubber » est activé (par défaut), enregistrée comme un ajout manuel. Vous pouvez désactiver les deux dans le menu de l'extension.

Elle ne fonctionne dans les fenêtres privées (navigation privée) que si vous l'autorisez dans les paramètres des extensions de votre navigateur. Dans une fenêtre privée, elle masque et passe les mêmes vidéos et titres, mais rien de cette fenêtre n'est enregistré : aucun commentaire n'y est mis en file d'attente ni envoyé, les abonnements qu'elle y lit restent uniquement en mémoire jusqu'à la fermeture de l'onglet, et l'option « Bloquer cette chaîne avec Feedscrubber » n'est pas affichée. Elle lit uniquement les données déjà enregistrées (mode, liste de blocage, ajouts manuels et abonnements). La détection automatique de l'IA y masque aussi ce qu'elle trouve, mais ces chaînes sont seulement gardées en mémoire pour cet onglet et ne sont jamais enregistrées ni partagées.

## Ce qu'elle enregistre, et où

Les données sont enregistrées uniquement dans le stockage des extensions de votre navigateur (sur votre appareil).
Les données enregistrées sont les suivantes :
- le mode choisi
- la liste de blocage téléchargée
- pour chaque compte YouTube, les ID des chaînes auxquelles vous êtes abonné et un court hachage de chaque nom de chaîne, sous une clé de compte qui est un hachage à sens unique de l'ID de compte interne de YouTube (l'ID lui-même n'est pas enregistré)
- une file d'attente de commentaires à envoyer (demandes « Pas intéressé » et « Ne pas recommander la chaîne »)
- vos ajouts manuels : l'ID et le nom de la chaîne (ou son @nom d'utilisateur) de chaque chaîne que vous avez bloquée avec « Bloquer cette chaîne avec Feedscrubber » dans le menu de YouTube ou de YouTube Music, la date de l'ajout, si elle figure désormais dans la liste de blocage et la date à laquelle elle a été partagée (si vous avez activé le partage)
- si vous avez activé le partage, la date de la dernière tentative de partage
- les réglages du menu de l'extension (commentaires, détection automatique de l'IA, blocage de ce qu'elle trouve, partage)
- les chaînes trouvées par la détection automatique de l'IA, si « Bloquer les chaînes trouvées avec Feedscrubber » est activé : l'ID et le nom de la chaîne, quand elle a été trouvée, si elle est désormais dans la liste de blocage et quand elle a été partagée (si vous avez activé le partage)
- les ID des chaînes que vous avez retirées de vos chaînes bloquées et quand, pour que la détection automatique de l'IA ne les ajoute plus jamais

## Requêtes réseau
### Liste de blocage
Téléchargée depuis le dépôt GitHub public.

### YouTube (dans votre session connectée)
Cette extension lit vos abonnements pour s'assurer de ne pas bloquer les chaînes auxquelles vous êtes abonné. Sur YouTube Music, elle retire les titres bloqués de votre file d'attente avec la requête de YouTube lui-même servant à retirer un titre de la file d'attente. Si vous activez les commentaires dans le menu de l'extension (désactivés par défaut), elle envoie aussi les requêtes de commentaires de YouTube « Pas intéressé » et « Ne pas recommander la chaîne » pour les éléments bloqués qui proposent ces options. Ces requêtes sont envoyées uniquement à YouTube et ne contiennent que ce qu'envoient les propres boutons de YouTube (la vidéo ou la chaîne et le code de commentaire de YouTube correspondant), exactement comme si vous aviez utilisé ces options de menu vous-même.

### Partage des ajouts manuels (facultatif, désactivé par défaut)
Si vous activez « Partager mes chaînes bloquées avec Feedscrubber » dans le menu de l'extension, l'extension envoie au serveur de Feedscrubber (un Cloudflare Worker) les ID des chaînes de vos nouveaux ajouts manuels qui ne figurent pas dans la liste de blocage téléchargée par l'extension : juste après l'activation de l'option, puis environ une fois par jour, au plus une fois toutes les 22 heures et au plus 1024 par requête. Chaque ID de chaîne est envoyé jusqu'à ce que le serveur confirme l'avoir reçu, puis plus jamais. Rien d'autre n'est envoyé : aucun nom de chaîne, aucun compte, aucun abonnement, aucun historique de navigation et aucun cookie. Votre navigateur ajoute l'adresse de l'extension à la requête (sur Firefox, elle contient un ID aléatoire de votre installation). Le serveur l'utilise uniquement pour vérifier que la requête provient de l'extension et ne l'enregistre pas. Sur Firefox, l'option demande d'abord l'autorisation de données de Firefox pour l'activité sur les sites web (« website activity »), que vous pouvez retirer à tout moment dans les paramètres du module. Les chaînes trouvées par la détection automatique de l'IA et enregistrées avec « Bloquer les chaînes trouvées avec Feedscrubber » sont partagées de la même manière.

Comme tout serveur web, le serveur voit votre adresse IP pendant qu'il répond à la requête. Il ne l'enregistre pas. Pour limiter le spam, il enregistre uniquement un hachage à sens unique du jour et de votre adresse IP combinés, avec le nombre de requêtes du jour. Ce hachage ne permet pas de remonter jusqu'à vous, change chaque jour et est supprimé au bout de 2 jours. Seuls les ID de chaînes sont enregistrés, sans compteurs ni dates. Une fois par jour, le serveur ajoute les nouveaux ID de chaînes (uniquement les ID) à un fichier d'un dépôt GitHub privé que seul le développeur peut lire, puis les supprime du serveur. L'outil de vérification des chaînes du développeur examine ensuite ces chaînes comme n'importe quelle autre chaîne. Une chaîne partagée n'est ajoutée à la liste de blocage publique que si cette vérification conclut qu'il s'agit d'une chaîne IA.

Désactiver l'option arrête immédiatement le partage. Les ID de chaînes déjà partagés ne peuvent pas être repris.

## Ce qu'elle ne fait pas

- Elle n'utilise aucun outil d'analyse
- Elle ne contient aucune publicité
- Elle ne suit pas les utilisateurs
- Elle ne nécessite la création d'aucun compte pour fonctionner
- Elle ne vend ni ne partage aucune donnée (les seules données qui peuvent quitter votre appareil sont les ID de chaînes du partage facultatif des ajouts manuels décrit ci-dessus)
- Elle ne contient aucun code distant

En dehors du partage facultatif des ajouts manuels, rien n'est envoyé au développeur ni à des tiers.

## Modifications
2026-11-29 - version initiale
2026-12-10 - ajouts manuels et leur partage facultatif
2026-12-16 - fenêtres privées (rien n'en est enregistré), traductions de cette politique
2026-12-18 - détection automatique de l'IA sur votre appareil, les chaînes trouvées sont enregistrées et peuvent être partagées comme les ajouts manuels
