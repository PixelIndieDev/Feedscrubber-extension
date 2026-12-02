# Feedscrubber (extension)

![Feedscrubber icon](/icons/icon-128.png)

Feedscrubber cleans AI-generated videos and music out of your YouTube and YouTube Music feeds.

It uses a curated, public blocklist of AI channels to visually removes videos, shorts and songs from your feed. For Youtube Music, it also skips the song if a song from a channel on the blocklist starts playing. If a AI song is added to the play queue feed, then it gets removed from the queue by the extension. The blocklist stores the channel ids, so a channel name change won't invalidate entries on the list.

You can enable the **optional** automatic feedback sending setting. This setting sends YouTube's own "Not interested" and "Don't recommend channel" feedback requests on hidden items that have those options available. This way the algorithm gets the message of you not wanting AI generated content, causing less and less AI generated content to show up in your feed, eventually (hopefully) removing the need to have this extension installed.

> [!IMPORTANT]
> This extension, with automatic feedback sending enabled, sends requests to Youtube on your behalve. You have to manually enable that functionality and if you have installed this extension, you are highly likely to want the automatic feedback sending. The requests are the same send by manually pressing "Not interested" and "Don't recommend channel", but Youtube could possibly see those requests as bot behavior when send by an extension, and possible act on those detections. I have personally not had any issues with this, but it is something to keep in your mind. 
>
> **Use this extention at your own risk**.

## Install the extension!
### Chrome 
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install%20FeedScrubber-4285F4?logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/feedscrubber/cdliekdkhlhoinjmigbhlhhnicfhkfcd)

### Firefox
Coming... (In verification)

## Options
This extension has the following options:
- Strictness mode (Strict, Balanced or Relaxed).
    - The strictness mode controls how certain AI detections should be before they are removed from your feed.
- Feedback sending checkbox.
    - This checkbox enables the optional automatic feedback sending.
- A sync list button.
    - The list updates automatically, but the button gives a manual refresh option.

![Feedscrubber popup](/readme_assets/feedscrubber_image_store.png)

## Why does this exist?
I got annoyed by the amount of AI music and video's and I kept needing to manually press "Not interested" and "Don't recommend channel" for each item. There already exist multiple AI slop blocker extensions, but I couldn't find an extension that also included the feedback requests feature, so that why this extension exists. I build it for personal use, but this extension might also be wanted by other users. It is a bit niche, but there probaly exist some users who are searching for this niche version of an AI slop blocker.

## Blocklist usage
You can access the blocklist data directly from:
> https://raw.githubusercontent.com/PixelIndieDev/Feedscrubber-extension/refs/heads/main/blockLists/blocklist.json

Each entry in the blocklist contains the following fields:
- `id`: The channel ID.
- `usrn` (optional): The username captured at the moment the ID was added.
- `conf`: The confidence level for the entry. For example, `95%` means there is a 95% chance the channel is AI-generated.

------------

*Feedscrubber is not affiliated with YouTube, Youtube Music or Google.*
