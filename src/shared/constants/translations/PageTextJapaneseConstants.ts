import { StrictnessMode } from "../../enums/StrictnessModeEnum";

export class PageTextJapaneseConstants {
    static readonly LANGUAGE = "ja";
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "YouTube にフィードバックを送信";
    static readonly FEEDBACK_SWITCH_LABEL = "Feedscrubber が非表示にした AI 動画について、「興味なし」と「チャンネルをおすすめに表示しない」のリクエストを送信する";
    static readonly FEEDBACK_SWITCH_HINT = "初期設定ではオフです。リクエストはご自身のアカウントから YouTube に、バックグラウンドでゆっくり送信されます。";
    static readonly PAGE_MENU_BLOCK_CHANNEL = "Feedscrubber でこのチャンネルをブロック";
    static readonly PAGE_MENU_BLOCKED = "Feedscrubber でブロックしました";
    static readonly PAGE_MENU_NOT_ADDED = "すでに追加済みか、手動で追加できるチャンネル数の上限に達しています";

    static readonly MODE_LEGEND = "モード";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "厳格", [StrictnessMode.BALANCED]: "バランス", [StrictnessMode.RELAXED]: "緩め" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "最も多くブロック", [StrictnessMode.BALANCED]: "中間", [StrictnessMode.RELAXED]: "信頼度が高いもののみ" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}: 信頼度 ${minConfidence}% 以上のチャンネルをブロック（${modeEffect}）`;
    static readonly FLAVOR_FEEDBACK_ON = "Feedscrubber は、非表示にした AI 動画に興味がないことを YouTube にさりげなく伝えています。";
    static readonly FLAVOR_FEEDBACK_OFF = "Feedscrubber は現在 AI 動画を非表示にしています。フィードバックをオンにすると、興味がないことを YouTube にも伝えます。";
    static readonly LIST_NOT_SYNCED = "まだ同期されていません";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `リストにある ${listedCount} チャンネルのうち ${blockedCount} チャンネルをブロック中。確認日時: ${checkedAt}${listDate === null ? "" : `、リストの日付: ${listDate}`}。`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `前回の同期に失敗しました: ${error}`;
    static readonly FEEDBACK_OFF = "フィードバック: オフ";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `フィードバックは ${pausedUntil} まで一時停止中: ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `フィードバック: オン、${waitingCount} 件が待機中。`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `フィードバック: テスト実行（何も送信されません）、${waitingCount} 件が待機中。`;
    static readonly SYNC_BUTTON = "リストを同期";
    static readonly SYNC_RUNNING = "同期しています...";
    static readonly SYNC_UPDATED = "リストを更新しました";
    static readonly SYNC_UNCHANGED = "変更はありません";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `確認したばかりです。${waitSec} 秒後にもう一度お試しください`;
    static readonly SYNC_FAILED = "同期に失敗しました";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `手動で追加したチャンネル（${additionCount}）`;
    static readonly MANUAL_TITLE = "手動で追加したチャンネル";
    static readonly MANUAL_BACK = "戻る";
    static readonly MANUAL_HINT = "動画、ショート、曲のその他メニュー（︙）にある「Feedscrubber でこのチャンネルをブロック」でチャンネルを追加できます。追加したチャンネルはすべてのモードでブロックされます。取り消し線の付いたチャンネルは、現在ブロックリストに含まれています。このメニュー項目はシークレット ウィンドウには表示されません。";
    static readonly MANUAL_LIST_LEGEND = "ブロックしたチャンネル";
    static readonly MANUAL_SEARCH_LABEL = "検索";
    static readonly MANUAL_SEARCH_PLACEHOLDER = "チャンネル名または ID";
    static readonly MANUAL_HIDE_LISTED = "ブロックリストにないチャンネルのみ表示";
    static readonly MANUAL_EMPTY = "手動で追加したチャンネルはまだありません。";
    static readonly MANUAL_NO_MATCH = "一致するチャンネルはありません。";
    static readonly MANUAL_UNNAMED = "名前不明";
    static readonly MANUAL_LISTED = "現在ブロックリストに含まれています";
    static readonly MANUAL_REMOVE = "削除";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `${channelName} を削除`;
    static readonly SHARE_LEGEND = "ブロックリストの改善に協力";
    static readonly SHARE_SWITCH_LABEL = "手動で追加したチャンネルを Feedscrubber と共有する";
    static readonly SHARE_SWITCH_HINT = "初期設定ではオフです。1 日に 1 回程度、新しく追加したチャンネルのうちブロックリストにないものの ID が、確認のため Feedscrubber のサーバーに送信されます。それ以外は何も送信されません。";

    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber がインストールされました";
    static readonly PLAYER_QUESTION_WORKING = "この拡張機能は、インストールされて有効になっている間は動作し続けます。拡張機能を無効にするかアンインストールすると、動作が停止します。";
    static readonly PLAYER_QUESTION_FEEDBACK = "YouTube への「興味なし」と「チャンネルをおすすめに表示しない」のフィードバック送信は、下の設定または拡張機能のメニューでオンにするまでオフになっています。";
    static readonly PRIVACY_POLICY_LINK = "プライバシー ポリシー";
    static readonly PRIVACY_POLICY_FILE = "privacy/PRIVACY.ja.md";
    static readonly PLAYER_QUESTION_CLOSE = "OK";
}
