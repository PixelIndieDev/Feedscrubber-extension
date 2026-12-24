# Feedscrubber | Block AI Content on YouTube & Auto-Send "Not Interested" Feedback

![Version](https://img.shields.io/github/manifest-json/v/PixelIndieDev/Feedscrubber-extension?style=for-the-badge&filename=manifest.json&label=version)
![GitHub Repo stars](https://img.shields.io/github/stars/PixelIndieDev/Feedscrubber-extension?style=for-the-badge&color=FFD700)
![In Support](https://img.shields.io/badge/Status-In%20Support-brightgreen?style=for-the-badge)

<table>
  <tr>
    <td>
      <strong>Feedscrubber</strong> is a browser extension that hides AI-generated videos and music from known AI channels using a curated blocklist, plus very obvious AI content it detects on its own in your browser, automatically sending <em>"Not interested"</em> and <em>"Don't recommend channel"</em> signals to YouTube.
    </td>
    <td width="140" align="center">
      <img src="/icons/icon-128.png" alt="Feedscrubber icon" width="128" />
    </td>
  </tr>
</table>

## How Blocking Works
Feedscrubber hides or skips content from AI channels on its blocklist. On top of that, an automatic AI detection (on by default) hides very obvious AI videos, Shorts and songs that are not on the blocklist yet, using only what YouTube shows: YouTube's own "Made with AI" label, or clear signs in the title and channel name (for example "AI generated" or "#aiart" in the title, or "AI" in the channel name together with "#ai" or the name of an AI tool). Videos about AI as a subject, like AI news, tutorials and reviews, are left alone. AI videos whose title and channel name do not make it immediately obvious that they are AI get through the automatic detection, those are only hidden once their channel is on the blocklist. It runs in your browser and only acts on clear evidence, so it does not catch every AI video. Other channels are not hidden unless you block them yourself with "Block this channel with Feedscrubber" in the three-dot menu of a video, Short or song. If you come across an AI channel that is not yet blocked, you can submit it by blocking it with the 'Share my blocked channels with Feedscrubber' setting enabled.

> [!NOTE]
> Now available with translation support!
> 
> Supported languages: English, Nederlands, Deutsch, Français, Español, Português (Brasil), Русский, 日本語, 한국어 and 简体中文

## Key Features
* **Hide AI Videos and Shorts on YouTube:** Visually filters out videos and Shorts from blocklisted AI-generated channels.
* **Skip and Dequeue AI Music on YouTube Music:** Automatically skips tracks from blocklisted AI artists if they start playing and removes AI songs from your active play queue.
* **Persistent Channel ID Blocklist:** Tracks channels by their permanent YouTube Channel ID rather than handle or display name, so channel renames never bypass the filter.
* **Automatic AI Detection:** Hides very obvious AI content that is not on the blocklist yet, right in your browser, and blocks its channel with Feedscrubber.
* **Automatic Algorithm "Training" (optional):** Sends YouTube's built-in **"Not interested"** and **"Don't recommend channel"** feedback requests on all items it hides. Over time, this should train your YouTube algorithm to stop recommending AI content altogether.

> [!IMPORTANT]
> When automatic feedback sending is enabled, Feedscrubber sends requests to YouTube on your behalf. This feature is disabled by default and requires manual opt-in. While these are the same requests triggered when you click "Not interested" or "Don't recommend channel" manually, automated requests from a browser extension could potentially be flagged as bot behavior by YouTube. 
>
> **Use the automatic feedback feature at your own risk.**

## Installation (Chrome & Firefox)
### Chrome (and Chromium Browsers)
Install directly from the official Chrome Web Store listing:

[![Get it on Chrome Web Store](https://img.shields.io/badge/Chrome_Web_Store-Get_it-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/cdliekdkhlhoinjmigbhlhhnicfhkfcd)

### Firefox
Install directly from the official Firefox Add-ons listing:

[![Get it on Firefox Add-ons](https://img.shields.io/badge/Firefox_Add--ons-Get_it-FF7139?style=for-the-badge&logo=firefoxbrowser&logoColor=white)](https://addons.mozilla.org/firefox/addon/feedscrubber/)

## Extension Settings & Strictness Modes
This extension has the following settings:
- Strictness mode (Strict, Balanced or Relaxed).
    - The strictness mode controls how certain AI detections should be before they are removed from your feed.
- Feedback sending checkbox.
    - This checkbox enables the optional automatic feedback sending.
- Automatic AI detection checkbox (on by default).
    - Hides very obvious AI videos, Shorts and songs that are not on the blocklist yet. It runs in your browser and only uses what YouTube shows.
- Block the channels it finds checkbox (on by default).
    - Adds the channels the automatic AI detection finds to your blocked channels, so they stay blocked in every tab. In private windows they are only hidden, nothing is stored.
- Blocked channels (the "Blocked channels" button).
    - Lists the channels you blocked yourself with the "Block this channel with Feedscrubber" option in the three-dot menu of a video, Short or song (on YouTube Music also by right-clicking a song).
    - Search the list by channel name or ID, and remove a channel with its 'remove' button.
    - Channels that are on the blocklist by now are crossed out. The "Only show channels that are not on the blocklist" checkbox hides them.
    - The "Block this channel with Feedscrubber" option is not shown in private windows, and nothing from private windows is stored.
    - Channels found by the automatic AI detection are listed there too, marked "Found automatically". A channel you remove is never found automatically again.
- Share my blocked channels checkbox (off by default).
    - When enabled, the channel IDs of your blocked channels (added by you or found automatically) that are not on the blocklist yet are sent to Feedscrubber's server about once a day, to be checked by the automated detection. Only the channel IDs are sent. See the [privacy policy](PRIVACY.md) (translations in [privacy/](privacy/)).

![Feedscrubber Chrome extension settings popup showing strictness modes and automatic feedback toggle](/readme_assets/feedscrubber_image_store.png)

## Why does this exist?
I got annoyed by the amount of AI music and video's and I kept needing to manually press "Not interested" and "Don't recommend channel" for each item. There already exist multiple AI slop blocker extensions, but I couldn't find an extension that also included the feedback requests feature, so that why this extension exists. I build it for personal use, but this extension might also be wanted by other users. It is a bit niche, but there probaly exist some users who are searching for this niche version of an AI slop blocker.

## Public AI Channel Blocklist JSON
[![Channels on the blocklist](https://img.shields.io/badge/dynamic/json?url=https%3A%2F%2Fraw.githubusercontent.com%2FPixelIndieDev%2FFeedscrubber-extension%2Frefs%2Fheads%2Fmain%2FblockLists%2Fblocklist.json&query=%24.channels.length&label=Channels%20on%20the%20blocklist&style=for-the-badge&logo=youtube&logoColor=white&color=0176bf)](https://raw.githubusercontent.com/PixelIndieDev/Feedscrubber-extension/refs/heads/main/blockLists/blocklist.json)

You can access the blocklist data/dataset directly from:
> https://raw.githubusercontent.com/PixelIndieDev/Feedscrubber-extension/refs/heads/main/blockLists/blocklist.json

Each entry in the blocklist contains the following fields:
- `id`: The channel ID.
- `usrn` (optional): The username captured at the moment the ID was added.
- `conf`: The confidence level for the entry. For example, `95%` means there is a 95% chance the channel is AI-generated.

The blocklist is updated through manual additions, but primarily relies on automated detection. Manual additions and automatically found channels that users choose to share are checked by the same automated detection, they are never added to the list directly. This allows new AI channels to be added without waiting for user submissions, keeping the list continuously up to date. This blocklist is probably one of the most complete AI channel lists, but it will contain false positives.

### What qualifies as an AI channel?
- Uses mainly AI voiceovers
- Uses mainly AI visuals
- Uses mainly AI "person" as the "creator"
- Uses AI generated (video)scripts
- Uses mainly AI songs
- Uploads mainly AI songs
- Uses mainly AI automation
- Uploads mainly AI slop automation tutorials
    - AI educational videos do not count as AI slop automation tutorials.

### What does not qualify as an AI channel?
- Uses AI as a tool
    - Think of spellchecks, grammatical checks, suggestions, etc.
- Uploads AI educational videos
- Uses AI only a couple of times for small parts.
    - Think of a single image, etc.
- Uses AI for small specific tool creation for use as a way to get data for a specific video.
    - The tool should not be the main part of the video. The tool should only assist on the video creation. Think of tools like, a tool that looks at Youtube channels and finds patterns in the titles, and then the creator creating a video about what patterns channels have and why they have those patterns (without the AI telling why those patterns exist).
  
------------

*Feedscrubber is not affiliated with YouTube, Youtube Music or Google.*
