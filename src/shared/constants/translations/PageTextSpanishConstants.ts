import { StrictnessMode } from "../../enums/StrictnessModeEnum";

export class PageTextSpanishConstants {
    static readonly LANGUAGE = "es";
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "Enviar comentarios a YouTube";
    static readonly FEEDBACK_SWITCH_LABEL = "Enviar solicitudes «No me interesa» y «No recomendar el canal» para los videos de IA que oculta Feedscrubber";
    static readonly FEEDBACK_SWITCH_HINT = "Desactivado de forma predeterminada. Las solicitudes se envían a YouTube desde tu propia cuenta, poco a poco y en segundo plano.";
    static readonly PAGE_MENU_BLOCK_CHANNEL = "Bloquear este canal con Feedscrubber";
    static readonly PAGE_MENU_BLOCKED = "Bloqueado con Feedscrubber";
    static readonly PAGE_MENU_NOT_ADDED = "Ya estaba añadido o tu lista de canales añadidos manualmente está llena";

    static readonly MODE_LEGEND = "Modo";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "Estricto", [StrictnessMode.BALANCED]: "Equilibrado", [StrictnessMode.RELAXED]: "Flexible" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "bloquea más", [StrictnessMode.BALANCED]: "intermedio", [StrictnessMode.RELAXED]: "solo confianza alta" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}: bloquea canales con una confianza del ${minConfidence} % o más (${modeEffect})`;
    static readonly FLAVOR_FEEDBACK_ON = "Feedscrubber le indica discretamente a YouTube que no te interesan los videos de IA que oculta.";
    static readonly FLAVOR_FEEDBACK_OFF = "Feedscrubber oculta ahora los videos de IA. Activa los comentarios para indicarle también a YouTube que no te interesan.";
    static readonly LIST_NOT_SYNCED = "Aún no sincronizada";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `Bloqueando ${blockedCount} de ${listedCount} canales de la lista. Comprobada el ${checkedAt}${listDate === null ? "" : `, lista del ${listDate}`}.`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `Error en la última sincronización: ${error}`;
    static readonly FEEDBACK_OFF = "Comentarios: desactivados";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `Comentarios en pausa hasta el ${pausedUntil}: ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `Comentarios: activados, ${waitingCount} en espera.`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `Comentarios: prueba, no se envía nada, ${waitingCount} en espera.`;
    static readonly SYNC_BUTTON = "Sincronizar lista";
    static readonly SYNC_RUNNING = "Sincronizando...";
    static readonly SYNC_UPDATED = "Lista actualizada";
    static readonly SYNC_UNCHANGED = "Sin cambios";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `Comprobada hace un momento, inténtalo de nuevo en ${waitSec} s`;
    static readonly SYNC_FAILED = "Error de sincronización";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `Añadidos manualmente (${additionCount})`;
    static readonly MANUAL_TITLE = "Añadidos manualmente";
    static readonly MANUAL_BACK = "Atrás";
    static readonly MANUAL_HINT = "Añade canales con «Bloquear este canal con Feedscrubber» en el menú de tres puntos de un video, Short o canción. Se bloquean en todos los modos. Los tachados ya están en la lista de bloqueo. La opción del menú no aparece en las ventanas privadas.";
    static readonly MANUAL_LIST_LEGEND = "Tus canales bloqueados";
    static readonly MANUAL_SEARCH_LABEL = "Buscar";
    static readonly MANUAL_SEARCH_PLACEHOLDER = "Nombre o ID del canal";
    static readonly MANUAL_HIDE_LISTED = "Mostrar solo los canales que no están en la lista de bloqueo";
    static readonly MANUAL_EMPTY = "Aún no hay canales añadidos manualmente.";
    static readonly MANUAL_NO_MATCH = "Ningún canal añadido manualmente coincide.";
    static readonly MANUAL_UNNAMED = "Nombre desconocido";
    static readonly MANUAL_LISTED = "Ya está en la lista de bloqueo";
    static readonly MANUAL_REMOVE = "Quitar";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `Quitar ${channelName}`;
    static readonly SHARE_LEGEND = "Ayuda a mejorar la lista de bloqueo";
    static readonly SHARE_SWITCH_LABEL = "Compartir mis canales añadidos manualmente con Feedscrubber";
    static readonly SHARE_SWITCH_HINT = "Desactivado de forma predeterminada. Aproximadamente una vez al día, los ID de los nuevos canales añadidos que no están en la lista de bloqueo se envían al servidor de Feedscrubber para comprobarlos. No se envía nada más.";

    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber está instalado";
    static readonly PLAYER_QUESTION_WORKING = "Esta extensión seguirá funcionando mientras esté instalada y activada. Si desactivas o desinstalas la extensión, dejará de funcionar.";
    static readonly PLAYER_QUESTION_FEEDBACK = "El envío de los comentarios «No me interesa» y «No recomendar el canal» a YouTube está desactivado hasta que lo actives abajo o en el menú de la extensión.";
    static readonly PRIVACY_POLICY_LINK = "Política de privacidad";
    static readonly PRIVACY_POLICY_FILE = "privacy/PRIVACY.es.md";
    static readonly PLAYER_QUESTION_CLOSE = "Entendido";
}
