import { StrictnessMode } from "../../enums/StrictnessModeEnum";

export class PageTextChineseConstants {
    static readonly LANGUAGE = "zh";
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "向 YouTube 发送反馈";
    static readonly FEEDBACK_SWITCH_LABEL = "针对 Feedscrubber 隐藏的 AI 视频发送“不感兴趣”和“不推荐此频道”请求";
    static readonly FEEDBACK_SWITCH_HINT = "默认关闭。请求会通过你自己的帐号在后台缓慢地发送给 YouTube。";
    static readonly PAGE_MENU_BLOCK_CHANNEL = "使用 Feedscrubber 屏蔽此频道";
    static readonly PAGE_MENU_BLOCKED = "已使用 Feedscrubber 屏蔽";
    static readonly PAGE_MENU_NOT_ADDED = "已经添加过，或手动添加的频道数量已达上限";

    static readonly MODE_LEGEND = "模式";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "严格", [StrictnessMode.BALANCED]: "平衡", [StrictnessMode.RELAXED]: "宽松" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "屏蔽最多", [StrictnessMode.BALANCED]: "介于两者之间", [StrictnessMode.RELAXED]: "仅限高置信度" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}：屏蔽置信度为 ${minConfidence}% 及以上的频道（${modeEffect}）`;
    static readonly FLAVOR_FEEDBACK_ON = "Feedscrubber 正在悄悄告诉 YouTube，你对它隐藏的 AI 视频不感兴趣。";
    static readonly FLAVOR_FEEDBACK_OFF = "Feedscrubber 目前会隐藏 AI 视频。开启反馈后，它还会告诉 YouTube 你对这些视频不感兴趣。";
    static readonly LIST_NOT_SYNCED = "尚未同步";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `正在屏蔽列表中 ${listedCount} 个频道里的 ${blockedCount} 个。检查时间：${checkedAt}${listDate === null ? "" : `，列表日期：${listDate}`}。`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `上次同步失败：${error}`;
    static readonly FEEDBACK_OFF = "反馈：已关闭";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `反馈已暂停至 ${pausedUntil}：${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `反馈：已开启，${waitingCount} 个等待中。`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `反馈：试运行，不会发送任何内容，${waitingCount} 个等待中。`;
    static readonly SYNC_BUTTON = "同步列表";
    static readonly SYNC_RUNNING = "正在同步...";
    static readonly SYNC_UPDATED = "列表已更新";
    static readonly SYNC_UNCHANGED = "没有变化";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `刚刚检查过，请在 ${waitSec} 秒后重试`;
    static readonly SYNC_FAILED = "同步失败";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `手动添加的频道（${additionCount}）`;
    static readonly MANUAL_TITLE = "手动添加的频道";
    static readonly MANUAL_BACK = "返回";
    static readonly MANUAL_HINT = "在视频、Shorts 或歌曲的三点菜单中选择“使用 Feedscrubber 屏蔽此频道”即可添加频道。添加的频道在所有模式下都会被屏蔽。带删除线的频道现在已在屏蔽列表中。该菜单选项不会在无痕窗口中显示。";
    static readonly MANUAL_LIST_LEGEND = "你屏蔽的频道";
    static readonly MANUAL_SEARCH_LABEL = "搜索";
    static readonly MANUAL_SEARCH_PLACEHOLDER = "频道名称或 ID";
    static readonly MANUAL_HIDE_LISTED = "仅显示不在屏蔽列表中的频道";
    static readonly MANUAL_EMPTY = "还没有手动添加的频道。";
    static readonly MANUAL_NO_MATCH = "没有匹配的频道。";
    static readonly MANUAL_UNNAMED = "名称未知";
    static readonly MANUAL_LISTED = "现已在屏蔽列表中";
    static readonly MANUAL_REMOVE = "移除";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `移除 ${channelName}`;
    static readonly SHARE_LEGEND = "帮助完善屏蔽列表";
    static readonly SHARE_SWITCH_LABEL = "与 Feedscrubber 分享我手动添加的频道";
    static readonly SHARE_SWITCH_HINT = "默认关闭。大约每天一次，新添加且不在屏蔽列表中的频道的 ID 会被发送到 Feedscrubber 的服务器进行检查。不会发送其他任何内容。";

    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber 已安装";
    static readonly PLAYER_QUESTION_WORKING = "只要此扩展程序处于已安装并已启用的状态，它就会持续运行。停用或卸载此扩展程序后，它将停止运行。";
    static readonly PLAYER_QUESTION_FEEDBACK = "向 YouTube 发送“不感兴趣”和“不推荐此频道”反馈的功能目前处于关闭状态，你可以在下方或扩展程序菜单中开启。";
    static readonly PRIVACY_POLICY_LINK = "隐私政策";
    static readonly PRIVACY_POLICY_FILE = "privacy/PRIVACY.zh_CN.md";
    static readonly PLAYER_QUESTION_CLOSE = "知道了";
}
