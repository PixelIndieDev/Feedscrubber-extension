# Feedscrubber privacy policy

Effective 2026-11-29.

Feedscrubber hides videos and songs from AI channels on YouTube and YouTube Music using a public blocklist located in the GitHub repository. The extension only uses that blocklist for its functioning. It does not send any searches, video, songs, channels, subscriptions, etc to the developer or any third-party. The information stays on your device and are removed from memory when no longer necessary.

## What the extension reads

It only reads data on www.youtube.com and music.youtube.com. On those two sites, it reads the data YouTube sends for the page (video IDs, channel IDs, channel names and the feedback options of each item) to decide what items to hide. It also reads the subscriptions of your YouTube account. That way channels you subscribed to are not blocked.

It does not run in private windows, so nothing from a private browsing session is read or stored.

## What it stores, and where

Data is only stored in your browser's extension storage (on your device).
The data that is stored is the following:
- the selected mode
- the downloaded blocklist
- per YouTube account, the subscribed channel IDs and a short hash of each channel name, under an account key that is a one-way hash of YouTube's internal account ID (the ID itself is not stored)
- a queue of pending feedback ('Not interested' and 'Do not recommend channel' requests)

## Network requests
### Blocklist
Downloaded from the public GitHub repository.

### YouTube (in your signed-in session)
This extension reads your subscriptions to make sure it doesn't block channels you have subscribed to. On YouTube Music, it removes blocked tracks from your play queue with YouTube's own "Remove from queue" request. If you turn on feedback in the extension's menu (off by default), then it also sends YouTube's own "Not interested" and "Don't recommend channel" feedback requests for any blocked items that have the options available. These requests only go to YouTube and contain only what YouTube's own buttons send (the video or channel and YouTube's feedback code for it), exactly as if you had used those menu options yourself.

## What it does not do

- It does not run analytics
- It does not have any ads
- It does not have any user tracking
- It does not have any accounts that need to be made in order for it to function
- It does not have any data sale or data sharing
- It does not contain any remote code

Nothing is sent to the developer or any third-party.

## Changes
2026-11-29 - initial
