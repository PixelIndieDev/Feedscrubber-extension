# Feedscrubber | Block AI Content on YouTube & Auto-Send "Not Interested" Feedback

![Feedscrubber icon](/icons/icon-128.png)

Feedscrubber is a browser extension that cleans/removes AI-Generated videos and AI music from your feed and automatically sends "Not interested" and "Don't recommend channel" requests to Youtube.

## Key Features
* **Hide AI Videos and Shorts on YouTube:** Visually filters out videos and Shorts from known AI-generated channels.
* **Skip and Dequeue AI Music on YouTube Music:** Automatically skips tracks from blocked AI artists if they start playing and removes AI songs from your active play queue.
* **Persistent Channel ID Blocklist:** Tracks channels by their permanent YouTube Channel ID rather than handle or display name, so channel renames never bypass the filter.
* **Automatic Algorithm "Training" (optional):** Sends YouTube's built-in **"Not interested"** and **"Don't recommend channel"** feedback requests on all items it hides. Over time, this should train your YouTube algorithm to stop recommending AI content altogether.

> [!IMPORTANT]
> When automatic feedback sending is enabled, Feedscrubber sends requests to YouTube on your behalf. This feature is disabled by default and requires manual opt-in. While these are the same requests triggered when you click "Not interested" or "Don't recommend channel" manually, automated requests from a browser extension could potentially be flagged as bot behavior by YouTube. 
>
> **Use the automatic feedback feature at your own risk.**

## Installation (Chrome & Firefox)
### Chrome (and Chromium Browsers)
Install directly from the official Chrome Web Store listing:

[![Install Feedscrubber on the Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install%20FeedScrubber-4285F4?logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/feedscrubber/cdliekdkhlhoinjmigbhlhhnicfhkfcd)

### Firefox
*Coming soon (currently undergoing Firefox Add-ons verification).*

## Extension Settings & Strictness Modes
This extension has the following settings:
- Strictness mode (Strict, Balanced or Relaxed).
    - The strictness mode controls how certain AI detections should be before they are removed from your feed.
- Feedback sending checkbox.
    - This checkbox enables the optional automatic feedback sending.

![Feedscrubber Chrome extension settings popup showing strictness modes and automatic feedback toggle](/readme_assets/feedscrubber_image_store.png)

## Why does this exist?
I got annoyed by the amount of AI music and video's and I kept needing to manually press "Not interested" and "Don't recommend channel" for each item. There already exist multiple AI slop blocker extensions, but I couldn't find an extension that also included the feedback requests feature, so that why this extension exists. I build it for personal use, but this extension might also be wanted by other users. It is a bit niche, but there probaly exist some users who are searching for this niche version of an AI slop blocker.

## Public AI Channel Blocklist JSON
You can access the blocklist data directly from:
> https://raw.githubusercontent.com/PixelIndieDev/Feedscrubber-extension/refs/heads/main/blockLists/blocklist.json

Each entry in the blocklist contains the following fields:
- `id`: The channel ID.
- `usrn` (optional): The username captured at the moment the ID was added.
- `conf`: The confidence level for the entry. For example, `95%` means there is a 95% chance the channel is AI-generated.

------------

*Feedscrubber is not affiliated with YouTube, Youtube Music or Google.*
