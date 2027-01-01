# Changelog

## 1.5.0
- Added dark mode support
    - Dark mode is tied to the browser color theme
- Improved block handling in Youtube and Youtube Music
- Improved manual addition blocked error message clarity
- Improved automated feedback send handling
- The blocked channels menu now shows the manual additions limit
- Raised the manual additions limit from 1024 to 65536
- Fixed an issue where blocked channel would show up on Youtube Music as recommended albums

## 1.4.2
- Slightly improved automatic AI detection
- Added more supported languages
    - Added Português
    - Added Русский

## 1.4.1
- Improved the automatic AI detection
    - It now follows the strictness setting
    - Improved AI detection in different languages
    - Reduced false positives
- The popup menu now shows channels you blocked that are not on the list separately, like "Blocking 100400 + 3 of 100400 listed channels."
- Made the extension animations more subtle
- Fixed an issue where the text in the popup menu at the bottom briefly flashed brighter after switching back from the 'Blocked channels' menu
- Fixed a channel showing twice in 'Blocked channels' when it was both added manually and found automatically
- Fixed a double period at the end of the list status text in Korean

## 1.4.0
- Added automatic AI detection (on by default)
    - Hides very obvious AI videos, shorts and songs that are not on the blocklist yet, using only what YouTube shows: YouTube's own "Made with AI" label, or clear signs in the title and channel name, like "AI generated" or "#aiart" (videos about AI, like AI news and tutorials, are left alone in most cases)
    - Runs in your browser on your machine, without extra requests
    - The channels it finds are blocked with Feedscrubber (on by default) and listed with "Found automatically"
    - A channel you remove is never found automatically again
    - Both can be turned off in the extension's popup menu
    - In private windows, found channels are only hidden, nothing is stored
    - "Share my blocked channels with Feedscrubber" also shares the automatically found channels
- "Manual additions" is now called "Blocked channels", it lists manual additions and automatically found channels
- Changed the popup menu size
- Added some slight animations to the extension pages
- Improved the "Block this channel with Feedscrubber" menu item visual handling
- Fixed an issue where Firefox users had a scrollbar on the popup menu

## 1.3.0
- Added language support
    - The extension's menu uses your browser's language
    - The "Block this channel with Feedscrubber" option uses your YouTube/YouTube Music language
    - Supported languages: English, Nederlands, Deutsch, Français, Español, 日本語, 한국어 and 简体中文 (other languages are show in English)
- The store listing and privacy policy are now available in all supported languages
- In incognito mode, Feedscrubber still hides and skips AI content, but no longer stores anything from private windows (the "Block this channel with Feedscrubber" option is not shown, and no feedback is sent)
- Improved the "Block this channel with Feedscrubber" menu item visual handling
- Fixed an issue where the "Block this channel with Feedscrubber" item was missing from the three-dot menu on YouTube Music artist pages

## 1.2.2
- Improved the "Block this channel with Feedscrubber" menu item handling
- Fixed some issues where the "Block this channel with Feedscrubber" option would not appear in some three-dot menus

## 1.2.1
- Enabled support for running Feedscrubber in incognito
- Increased the maximum manual additions send in a single share request from 16 to 1024

## 1.2.0
- Added "Manual additions" functionality
    - "Block this channel with Feedscrubber" can be used in the three-dot menu of videos and shorts and in the YouTube Music's song menus (three dots and right-click)
    - Manual additions can automatically be shared with the automatic system by opting-in "Share my manual additions with Feedscrubber"

## 1.1.0
- Added mobile support
- Improved shorts skip handling
- The time is now formatted based on your browsers language.
- Removed unnecessary values in the blocklist

## 1.0.0
- Initial release
