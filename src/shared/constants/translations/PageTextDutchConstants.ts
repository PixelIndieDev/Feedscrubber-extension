import { StrictnessMode } from "../../enums/StrictnessModeEnum";

export class PageTextDutchConstants {
    static readonly LANGUAGE = "nl";
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "Feedback naar YouTube sturen";
    static readonly FEEDBACK_SWITCH_LABEL = "Verzoeken \"Niet geïnteresseerd\" en \"Kanaal niet aanbevelen\" sturen voor de AI-video's die Feedscrubber verbergt";
    static readonly FEEDBACK_SWITCH_HINT = "Standaard uit. Verzoeken gaan via je eigen account naar YouTube, langzaam en op de achtergrond.";
    static readonly PAGE_MENU_BLOCK_CHANNEL = "Dit kanaal blokkeren met Feedscrubber";
    static readonly PAGE_MENU_BLOCKED = "Geblokkeerd met Feedscrubber";
    static readonly PAGE_MENU_NOT_ADDED = "Al toegevoegd, of je handmatige toevoegingen zijn vol";

    static readonly MODE_LEGEND = "Modus";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "Streng", [StrictnessMode.BALANCED]: "Evenwichtig", [StrictnessMode.RELAXED]: "Soepel" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "blokkeert het meest", [StrictnessMode.BALANCED]: "daartussenin", [StrictnessMode.RELAXED]: "alleen hoge zekerheid" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}: blokkeert kanalen met een zekerheid van ${minConfidence}% en hoger (${modeEffect})`;
    static readonly FLAVOR_FEEDBACK_ON = "Feedscrubber laat YouTube nu stilletjes weten dat je geen interesse hebt in de AI-video's die het verbergt.";
    static readonly FLAVOR_FEEDBACK_OFF = "Feedscrubber verbergt nu AI-video's. Zet feedback aan om YouTube ook te laten weten dat je er geen interesse in hebt.";
    static readonly LIST_NOT_SYNCED = "Nog niet gesynchroniseerd";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `${blockedCount} van ${listedCount} kanalen op de lijst geblokkeerd. Gecontroleerd op ${checkedAt}${listDate === null ? "" : `, lijst van ${listDate}`}.`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `Laatste synchronisatie mislukt: ${error}`;
    static readonly FEEDBACK_OFF = "Feedback: uit";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `Feedback gepauzeerd tot ${pausedUntil}: ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `Feedback: aan, ${waitingCount} in de wachtrij.`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `Feedback: proefdraaien, er wordt niets verstuurd, ${waitingCount} in de wachtrij.`;
    static readonly SYNC_BUTTON = "Lijst synchroniseren";
    static readonly SYNC_RUNNING = "Synchroniseren...";
    static readonly SYNC_UPDATED = "Lijst bijgewerkt";
    static readonly SYNC_UNCHANGED = "Geen wijzigingen";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `Net gecontroleerd, probeer het over ${waitSec} s opnieuw`;
    static readonly SYNC_FAILED = "Synchronisatie mislukt";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `Handmatige toevoegingen (${additionCount})`;
    static readonly MANUAL_TITLE = "Handmatige toevoegingen";
    static readonly MANUAL_BACK = "Terug";
    static readonly MANUAL_HINT = "Voeg kanalen toe met \"Dit kanaal blokkeren met Feedscrubber\" in het menu met de drie puntjes van een video, Short of nummer. Ze worden in elke modus geblokkeerd. Doorgestreepte kanalen staan nu op de blokkeerlijst. In privévensters wordt die menuoptie niet getoond.";
    static readonly MANUAL_LIST_LEGEND = "Jouw geblokkeerde kanalen";
    static readonly MANUAL_SEARCH_LABEL = "Zoeken";
    static readonly MANUAL_SEARCH_PLACEHOLDER = "Kanaalnaam of ID";
    static readonly MANUAL_HIDE_LISTED = "Alleen kanalen tonen die niet op de blokkeerlijst staan";
    static readonly MANUAL_EMPTY = "Nog geen handmatige toevoegingen.";
    static readonly MANUAL_NO_MATCH = "Geen handmatige toevoegingen gevonden.";
    static readonly MANUAL_UNNAMED = "Onbekende naam";
    static readonly MANUAL_LISTED = "Staat nu op de blokkeerlijst";
    static readonly MANUAL_REMOVE = "Verwijderen";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `${channelName} verwijderen`;
    static readonly SHARE_LEGEND = "Help mee aan de blokkeerlijst";
    static readonly SHARE_SWITCH_LABEL = "Mijn handmatige toevoegingen delen met Feedscrubber";
    static readonly SHARE_SWITCH_HINT = "Standaard uit. Ongeveer één keer per dag worden de ID's van nieuwe toevoegingen die niet op de blokkeerlijst staan naar de server van Feedscrubber gestuurd om te worden gecontroleerd. Verder wordt er niets verstuurd.";

    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber is geïnstalleerd";
    static readonly PLAYER_QUESTION_WORKING = "Deze extensie blijft werken zolang ze geïnstalleerd/ingeschakeld is. Als je de extensie uitschakelt/verwijdert, stopt ze met werken.";
    static readonly PLAYER_QUESTION_FEEDBACK = "Het sturen van de feedback \"Niet geïnteresseerd\" en \"Kanaal niet aanbevelen\" naar YouTube staat uit totdat je het hieronder of in het menu van de extensie aanzet.";
    static readonly PRIVACY_POLICY_LINK = "Privacybeleid";
    static readonly PRIVACY_POLICY_FILE = "privacy/PRIVACY.nl.md";
    static readonly PLAYER_QUESTION_CLOSE = "Begrepen";
}
