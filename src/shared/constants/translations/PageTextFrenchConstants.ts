import { StrictnessMode } from "../../enums/StrictnessModeEnum";

export class PageTextFrenchConstants {
    static readonly LANGUAGE = "fr";
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "Envoyer des commentaires à YouTube";
    static readonly FEEDBACK_SWITCH_LABEL = "Envoyer des demandes « Pas intéressé » et « Ne pas recommander la chaîne » pour les vidéos IA que Feedscrubber masque";
    static readonly FEEDBACK_SWITCH_HINT = "Désactivé par défaut. Les demandes sont envoyées à YouTube depuis votre propre compte, lentement et en arrière-plan.";
    static readonly PAGE_MENU_BLOCK_CHANNEL = "Bloquer cette chaîne avec Feedscrubber";
    static readonly PAGE_MENU_BLOCKED = "Bloquée avec Feedscrubber";
    static readonly PAGE_MENU_NOT_ADDED = "Déjà ajoutée, ou votre liste d'ajouts manuels est pleine";

    static readonly MODE_LEGEND = "Mode";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "Strict", [StrictnessMode.BALANCED]: "Équilibré", [StrictnessMode.RELAXED]: "Souple" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "bloque le plus", [StrictnessMode.BALANCED]: "entre les deux", [StrictnessMode.RELAXED]: "confiance élevée uniquement" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName} : bloque les chaînes avec une confiance de ${minConfidence} % ou plus (${modeEffect})`;
    static readonly FLAVOR_FEEDBACK_ON = "Feedscrubber indique discrètement à YouTube que les vidéos IA qu'il masque ne vous intéressent pas.";
    static readonly FLAVOR_FEEDBACK_OFF = "Feedscrubber masque actuellement les vidéos IA. Activez les commentaires pour indiquer aussi à YouTube qu'elles ne vous intéressent pas.";
    static readonly LIST_NOT_SYNCED = "Pas encore synchronisée";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `${blockedCount} chaînes bloquées sur ${listedCount} chaînes de la liste. Vérifiée le ${checkedAt}${listDate === null ? "" : `, liste du ${listDate}`}.`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `Échec de la dernière synchronisation : ${error}`;
    static readonly FEEDBACK_OFF = "Commentaires : désactivés";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `Commentaires en pause jusqu'au ${pausedUntil} : ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `Commentaires : activés, ${waitingCount} en attente.`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `Commentaires : test à blanc, rien n'est envoyé, ${waitingCount} en attente.`;
    static readonly SYNC_BUTTON = "Synchroniser la liste";
    static readonly SYNC_RUNNING = "Synchronisation...";
    static readonly SYNC_UPDATED = "Liste mise à jour";
    static readonly SYNC_UNCHANGED = "Aucun changement";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `Vérifiée à l'instant, réessayez dans ${waitSec} s`;
    static readonly SYNC_FAILED = "Échec de la synchronisation";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `Ajouts manuels (${additionCount})`;
    static readonly MANUAL_TITLE = "Ajouts manuels";
    static readonly MANUAL_BACK = "Retour";
    static readonly MANUAL_HINT = "Ajoutez des chaînes avec « Bloquer cette chaîne avec Feedscrubber » dans le menu à trois points d'une vidéo, d'un Short ou d'un titre. Elles sont bloquées dans tous les modes. Les chaînes barrées sont désormais dans la liste de blocage. L'option de menu n'apparaît pas dans les fenêtres de navigation privée.";
    static readonly MANUAL_LIST_LEGEND = "Vos chaînes bloquées";
    static readonly MANUAL_SEARCH_LABEL = "Rechercher";
    static readonly MANUAL_SEARCH_PLACEHOLDER = "Nom ou ID de la chaîne";
    static readonly MANUAL_HIDE_LISTED = "Afficher uniquement les chaînes absentes de la liste de blocage";
    static readonly MANUAL_EMPTY = "Aucun ajout manuel pour l'instant.";
    static readonly MANUAL_NO_MATCH = "Aucun ajout manuel ne correspond.";
    static readonly MANUAL_UNNAMED = "Nom inconnu";
    static readonly MANUAL_LISTED = "Désormais dans la liste de blocage";
    static readonly MANUAL_REMOVE = "Supprimer";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `Supprimer ${channelName}`;
    static readonly SHARE_LEGEND = "Contribuer à la liste de blocage";
    static readonly SHARE_SWITCH_LABEL = "Partager mes ajouts manuels avec Feedscrubber";
    static readonly SHARE_SWITCH_HINT = "Désactivé par défaut. Environ une fois par jour, les ID des nouveaux ajouts absents de la liste de blocage sont envoyés au serveur de Feedscrubber pour être vérifiés. Rien d'autre n'est envoyé.";

    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber est installé";
    static readonly PLAYER_QUESTION_WORKING = "Cette extension fonctionne tant qu'elle est installée et activée. Si vous la désactivez ou la désinstallez, elle cesse de fonctionner.";
    static readonly PLAYER_QUESTION_FEEDBACK = "L'envoi des commentaires « Pas intéressé » et « Ne pas recommander la chaîne » à YouTube est désactivé tant que vous ne l'activez pas ci-dessous ou dans le menu de l'extension.";
    static readonly PRIVACY_POLICY_LINK = "Politique de confidentialité";
    static readonly PRIVACY_POLICY_FILE = "privacy/PRIVACY.fr.md";
    static readonly PLAYER_QUESTION_CLOSE = "Compris";
}
