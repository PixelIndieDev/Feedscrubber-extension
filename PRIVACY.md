# Feedscrubber privacy policy

Effective 2026-12-18.

Feedscrubber hides videos and songs from AI channels on YouTube and YouTube Music using a public blocklist located in the GitHub repository. The extension only uses that blocklist for its functioning. It does not send any searches, videos, songs, subscriptions, etc to the developer or any third-party. The only exception is the optional sharing of your manual additions (off by default, see below). The information stays on your device and is removed from memory when no longer necessary.

## What the extension reads

It only reads data on www.youtube.com, m.youtube.com and music.youtube.com. On those sites, it reads the data YouTube sends for the page (video IDs, channel IDs, channel names and the feedback options of each item) to decide what items to hide. It also reads the subscriptions of your YouTube account. That way channels you subscribed to are not blocked.

When the automatic AI detection is on (default), it also reads the title of each video, Short and song and, for the video you open, YouTube's own "How this content was made" AI label. On your device, it checks them for YouTube's AI label or clear signs, like "AI generated" or "#aiart" in the title, or "AI" in the channel name together with "#ai" or the name of an AI tool. Nothing of this is sent anywhere. A found channel is hidden right away and, if "Block the channels it finds with Feedscrubber" is on (default), stored like a manual addition. You can turn both off in the extension's menu.

It only runs in private (incognito) windows if you allow that in your browser's extension settings. In a private window it hides and skips the same videos and songs, but nothing from that window is stored: no feedback is queued or sent from it, the subscriptions it reads there are only kept in memory until the tab is closed, and the "Block this channel with Feedscrubber" option is not shown. It only reads the data that is already stored (mode, blocklist, manual additions and subscriptions). The automatic AI detection also hides what it finds there, but those channels are only kept in memory for that tab and are never stored or shared.

## What it stores, and where

Data is only stored in your browser's extension storage (on your device).
The data that is stored is the following:
- the selected mode
- the downloaded blocklist
- per YouTube account, the subscribed channel IDs and a short hash of each channel name, under an account key that is a one-way hash of YouTube's internal account ID (the ID itself is not stored)
- a queue of pending feedback ('Not interested' and 'Do not recommend channel' requests)
- your manual additions: the channel ID and the channel name (or @username) of each channel you blocked with "Block this channel with Feedscrubber" in YouTube's or YouTube Music's menu, when you added it, whether it is on the blocklist now and when it was shared (if you turned sharing on)
- if you turned sharing on, the time sharing was last tried
- the settings of the extension's menu (feedback, automatic AI detection, blocking what it finds, sharing)
- channels found by the automatic AI detection, if "Block the channels it finds with Feedscrubber" is on: the channel ID and name, when it was found, whether it is on the blocklist now and when it was shared (if you turned sharing on)
- the channel IDs of channels you removed from your blocked channels and when, so the automatic AI detection never adds them again

## Network requests
### Blocklist
Downloaded from the public GitHub repository.

### YouTube (in your signed-in session)
This extension reads your subscriptions to make sure it doesn't block channels you have subscribed to. On YouTube Music, it removes blocked tracks from your play queue with YouTube's own "Remove from queue" request. If you turn on feedback in the extension's menu (off by default), then it also sends YouTube's own "Not interested" and "Don't recommend channel" feedback requests for any blocked items that have the options available. These requests only go to YouTube and contain only what YouTube's own buttons send (the video or channel and YouTube's feedback code for it), exactly as if you had used those menu options yourself.

### Sharing manual additions (optional, off by default)
If you turn on "Share my blocked channels with Feedscrubber" in the extension's menu, the extension sends the channel IDs of your new manual additions that are not on the blocklist the extension has downloaded to Feedscrubber's server (a Cloudflare Worker), right after you turn the switch on and then about once a day, at most once every 22 hours and at most 1024 per request. Each channel ID is sent until the server confirms it received it, then never again. Nothing else is sent: no channel names, no account, no subscriptions, no browsing history and no cookies. Your browser adds the extension's address to the request (on Firefox it contains a random ID of your install). The server only uses it to check that the request comes from the extension and does not store it. On Firefox, the switch asks for Firefox's "website activity" data permission first, and you can withdraw it in the add-on's settings at any time. Channels found by the automatic AI detection and stored with "Block the channels it finds with Feedscrubber" are shared in the same way.

Like every web server, the server sees your IP address while it answers the request. It does not store it. To limit spam it only stores a one-way hash of the day and your IP address together with a count of today's requests, which cannot be traced back to you, changes every day and is deleted after 2 days. Only the channel IDs are stored, without counts or dates. Once a day the server adds the new channel IDs (only the IDs) to a file in a private GitHub repository that only the developer can read, and then deletes them from the server. The developer's channel checker then looks at those channels like any other channel. A shared channel is only added to the public blocklist when that check finds it is an AI channel.

Turning the switch off stops the sharing right away. Channel IDs that were already shared cannot be taken back.

## What it does not do

- It does not run analytics
- It does not have any ads
- It does not have any user tracking
- It does not have any accounts that need to be made in order for it to function
- It does not have any data sale or data sharing (the only data that can leave your device is the optional sharing of manual addition channel IDs described above)
- It does not contain any remote code

Apart from the optional sharing of manual additions, nothing is sent to the developer or any third-party.

## Changes
2026-11-29 - initial
2026-12-10 - manual additions and their optional sharing
2026-12-16 - private windows (nothing from them is stored), translations of this policy
2026-12-18 - automatic AI detection on your device, the channels it finds are stored and can be shared like manual additions
