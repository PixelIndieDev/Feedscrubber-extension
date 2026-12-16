import { StrictnessMode } from "../../enums/StrictnessModeEnum";

export class PageTextKoreanConstants {
    static readonly LANGUAGE = "ko";
    static readonly EXTENSION_NAME = "Feedscrubber";
    static readonly FEEDBACK_LEGEND = "YouTube에 피드백 보내기";
    static readonly FEEDBACK_SWITCH_LABEL = "Feedscrubber가 숨긴 AI 동영상에 대해 '관심 없음' 및 '채널 추천 안함' 요청 보내기";
    static readonly FEEDBACK_SWITCH_HINT = "기본적으로 꺼져 있습니다. 요청은 내 계정을 통해 백그라운드에서 천천히 YouTube로 전송됩니다.";
    static readonly PAGE_MENU_BLOCK_CHANNEL = "Feedscrubber로 이 채널 차단";
    static readonly PAGE_MENU_BLOCKED = "Feedscrubber로 차단됨";
    static readonly PAGE_MENU_NOT_ADDED = "이미 추가되었거나 직접 추가할 수 있는 채널 수가 한도에 도달했습니다";

    static readonly MODE_LEGEND = "모드";
    static readonly MODE_NAMES: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "엄격", [StrictnessMode.BALANCED]: "균형", [StrictnessMode.RELAXED]: "완화" };
    static readonly MODE_EFFECTS: Readonly<Record<StrictnessMode, string>> = { [StrictnessMode.STRICT]: "가장 많이 차단", [StrictnessMode.BALANCED]: "중간", [StrictnessMode.RELAXED]: "신뢰도가 높은 채널만" };
    static readonly MODE_OPTION = (modeName: string, minConfidence: number, modeEffect: string): string => `${modeName}: 신뢰도 ${minConfidence}% 이상인 채널 차단(${modeEffect})`;
    static readonly FLAVOR_FEEDBACK_ON = "Feedscrubber가 숨긴 AI 동영상에 관심이 없다는 사실을 YouTube에 조용히 알리고 있습니다.";
    static readonly FLAVOR_FEEDBACK_OFF = "현재 Feedscrubber가 AI 동영상을 숨기고 있습니다. 피드백을 켜면 관심이 없다는 사실을 YouTube에도 알립니다.";
    static readonly LIST_NOT_SYNCED = "아직 동기화되지 않음";
    static readonly LIST_STATUS = (blockedCount: number, listedCount: number, checkedAt: string, listDate: string | null): string => `목록에 있는 채널 ${listedCount}개 중 ${blockedCount}개 차단 중. 확인 시간: ${checkedAt}${listDate === null ? "" : `, 목록 날짜: ${listDate}`}.`;
    static readonly LIST_SYNC_FAILED = (error: string): string => `마지막 동기화 실패: ${error}`;
    static readonly FEEDBACK_OFF = "피드백: 꺼짐";
    static readonly FEEDBACK_PAUSED = (pausedUntil: string, reason: string | null): string => `피드백이 ${pausedUntil}까지 일시중지됨: ${reason}`;
    static readonly FEEDBACK_ON = (waitingCount: number): string => `피드백: 켜짐, ${waitingCount}개 대기 중.`;
    static readonly FEEDBACK_DRY_RUN = (waitingCount: number): string => `피드백: 테스트 실행, 아무것도 보내지 않음, ${waitingCount}개 대기 중.`;
    static readonly SYNC_BUTTON = "목록 동기화";
    static readonly SYNC_RUNNING = "동기화 중...";
    static readonly SYNC_UPDATED = "목록이 업데이트됨";
    static readonly SYNC_UNCHANGED = "변경사항 없음";
    static readonly SYNC_TOO_SOON = (waitSec: number): string => `방금 확인했습니다. ${waitSec}초 후에 다시 시도하세요`;
    static readonly SYNC_FAILED = "동기화 실패";
    static readonly MANUAL_TOGGLE = (additionCount: number): string => `직접 추가한 채널(${additionCount})`;
    static readonly MANUAL_TITLE = "직접 추가한 채널";
    static readonly MANUAL_BACK = "뒤로";
    static readonly MANUAL_HINT = "동영상, Shorts 또는 노래의 점 3개 메뉴에서 'Feedscrubber로 이 채널 차단'을 선택해 채널을 추가하세요. 추가한 채널은 모든 모드에서 차단됩니다. 취소선이 그어진 채널은 현재 차단 목록에 있습니다. 이 메뉴 옵션은 시크릿 창에는 표시되지 않습니다.";
    static readonly MANUAL_LIST_LEGEND = "차단한 채널";
    static readonly MANUAL_SEARCH_LABEL = "검색";
    static readonly MANUAL_SEARCH_PLACEHOLDER = "채널 이름 또는 ID";
    static readonly MANUAL_HIDE_LISTED = "차단 목록에 없는 채널만 표시";
    static readonly MANUAL_EMPTY = "직접 추가한 채널이 아직 없습니다.";
    static readonly MANUAL_NO_MATCH = "일치하는 채널이 없습니다.";
    static readonly MANUAL_UNNAMED = "알 수 없는 이름";
    static readonly MANUAL_LISTED = "현재 차단 목록에 있음";
    static readonly MANUAL_REMOVE = "삭제";
    static readonly MANUAL_REMOVE_LABEL = (channelName: string): string => `${channelName} 삭제`;
    static readonly SHARE_LEGEND = "차단 목록 개선에 참여하기";
    static readonly SHARE_SWITCH_LABEL = "직접 추가한 채널을 Feedscrubber와 공유";
    static readonly SHARE_SWITCH_HINT = "기본적으로 꺼져 있습니다. 하루에 한 번 정도, 새로 추가한 채널 중 차단 목록에 없는 채널의 ID가 확인을 위해 Feedscrubber 서버로 전송됩니다. 그 밖의 정보는 전송되지 않습니다.";

    static readonly PLAYER_QUESTION_TITLE = "Feedscrubber가 설치되었습니다";
    static readonly PLAYER_QUESTION_WORKING = "이 확장 프로그램은 설치되어 사용 설정되어 있는 동안 계속 작동합니다. 확장 프로그램을 사용 중지하거나 삭제하면 작동이 중지됩니다.";
    static readonly PLAYER_QUESTION_FEEDBACK = "'관심 없음' 및 '채널 추천 안함' 피드백을 YouTube에 보내는 기능은 아래나 확장 프로그램 메뉴에서 켜기 전까지 꺼져 있습니다.";
    static readonly PRIVACY_POLICY_LINK = "개인정보처리방침";
    static readonly PRIVACY_POLICY_FILE = "privacy/PRIVACY.ko.md";
    static readonly PLAYER_QUESTION_CLOSE = "확인";
}
