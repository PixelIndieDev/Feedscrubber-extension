import { StrictnessMode } from "../../enums/StrictnessModeEnum";

export class PageTextGermanConstants {
    static readonly LANGUAGE = "de";
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "Feedback an YouTube senden";
    static readonly FEEDBACK_SWITCH_LABEL = "Anfragen \"Kein Interesse\" und \"Kanal nicht empfehlen\" für die KI-Videos senden, die Feedscrubber ausblendet";
    static readonly FEEDBACK_SWITCH_HINT = "Standardmäßig aus. Die Anfragen gehen über dein eigenes Konto an YouTube, langsam und im Hintergrund.";
    static readonly PAGE_MENU_BLOCK_CHANNEL = "Diesen Kanal mit Feedscrubber blockieren";
    static readonly PAGE_MENU_BLOCKED = "Mit Feedscrubber blockiert";
    static readonly PAGE_MENU_NOT_ADDED = "Bereits hinzugefügt oder deine manuellen Ergänzungen sind voll";

    static readonly MODE_LEGEND = "Modus";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "Streng", [StrictnessMode.BALANCED]: "Ausgewogen", [StrictnessMode.RELAXED]: "Entspannt" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "blockiert am meisten", [StrictnessMode.BALANCED]: "dazwischen", [StrictnessMode.RELAXED]: "nur hohe Sicherheit" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}: blockiert Kanäle ab ${minConfidence}% Sicherheit (${modeEffect})`;
    static readonly FLAVOR_FEEDBACK_ON = "Feedscrubber teilt YouTube gerade still und leise mit, dass du kein Interesse an den KI-Videos hast, die es ausblendet.";
    static readonly FLAVOR_FEEDBACK_OFF = "Feedscrubber blendet gerade KI-Videos aus. Schalte Feedback ein, um YouTube auch mitzuteilen, dass du kein Interesse daran hast.";
    static readonly LIST_NOT_SYNCED = "Noch nicht synchronisiert";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `${blockedCount} von ${listedCount} gelisteten Kanälen werden blockiert. Geprüft am ${checkedAt}${listDate === null ? "" : `, Liste vom ${listDate}`}.`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `Letzte Synchronisierung fehlgeschlagen: ${error}`;
    static readonly FEEDBACK_OFF = "Feedback: aus";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `Feedback pausiert bis ${pausedUntil}: ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `Feedback: an, ${waitingCount} in der Warteschlange.`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `Feedback: Probelauf, es wird nichts gesendet, ${waitingCount} in der Warteschlange.`;
    static readonly SYNC_BUTTON = "Liste synchronisieren";
    static readonly SYNC_RUNNING = "Wird synchronisiert...";
    static readonly SYNC_UPDATED = "Liste aktualisiert";
    static readonly SYNC_UNCHANGED = "Keine Änderungen";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `Gerade erst geprüft, versuche es in ${waitSec} s erneut`;
    static readonly SYNC_FAILED = "Synchronisierung fehlgeschlagen";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `Manuelle Ergänzungen (${additionCount})`;
    static readonly MANUAL_TITLE = "Manuelle Ergänzungen";
    static readonly MANUAL_BACK = "Zurück";
    static readonly MANUAL_HINT = "Füge Kanäle mit \"Diesen Kanal mit Feedscrubber blockieren\" im Drei-Punkte-Menü eines Videos, Shorts oder Songs hinzu. Sie werden in jedem Modus blockiert. Durchgestrichene Kanäle stehen jetzt auf der Sperrliste. In privaten Fenstern wird die Menüoption nicht angezeigt.";
    static readonly MANUAL_LIST_LEGEND = "Deine blockierten Kanäle";
    static readonly MANUAL_SEARCH_LABEL = "Suchen";
    static readonly MANUAL_SEARCH_PLACEHOLDER = "Kanalname oder ID";
    static readonly MANUAL_HIDE_LISTED = "Nur Kanäle anzeigen, die nicht auf der Sperrliste stehen";
    static readonly MANUAL_EMPTY = "Noch keine manuellen Ergänzungen.";
    static readonly MANUAL_NO_MATCH = "Keine passenden manuellen Ergänzungen.";
    static readonly MANUAL_UNNAMED = "Unbekannter Name";
    static readonly MANUAL_LISTED = "Steht jetzt auf der Sperrliste";
    static readonly MANUAL_REMOVE = "Entfernen";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `${channelName} entfernen`;
    static readonly SHARE_LEGEND = "Hilf bei der Sperrliste mit";
    static readonly SHARE_SWITCH_LABEL = "Meine manuellen Ergänzungen mit Feedscrubber teilen";
    static readonly SHARE_SWITCH_HINT = "Standardmäßig aus. Etwa einmal am Tag werden die IDs neuer Ergänzungen, die nicht auf der Sperrliste stehen, zur Prüfung an den Server von Feedscrubber gesendet. Sonst wird nichts gesendet.";

    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber ist installiert";
    static readonly PLAYER_QUESTION_WORKING = "Diese Erweiterung funktioniert, solange sie installiert/aktiviert ist. Wenn du die Erweiterung deaktivierst/deinstallierst, funktioniert sie nicht mehr.";
    static readonly PLAYER_QUESTION_FEEDBACK = "Das Senden von \"Kein Interesse\" und \"Kanal nicht empfehlen\" an YouTube ist aus, bis du es unten oder im Menü der Erweiterung einschaltest.";
    static readonly PRIVACY_POLICY_LINK = "Datenschutzerklärung";
    static readonly PRIVACY_POLICY_FILE = "privacy/PRIVACY.de.md";
    static readonly PLAYER_QUESTION_CLOSE = "Verstanden";
}
