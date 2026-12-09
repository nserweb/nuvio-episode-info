# Episode Info for Nuvio

A Nuvio (iOS) plugin that shows the full synopsis of an episode in the streams list, in a **Synopsis** section. Text comes from TMDB: English by default. Shows with another original language (German, Korean, Dutch…) get their synopsis in that language, with English as a fallback.

## Install

1. In Nuvio, open **Settings → Plugins → Add repository** and paste:
   `https://raw.githubusercontent.com/nserweb/nuvio-episode-info/refs/heads/main/manifest.json`
2. Refresh and enable **Synopsis**.
3. Open an episode's streams: the **Synopsis** section shows the episode title and the full description.

## Notes

- The synopsis card is not a video; tapping it won't play anything.
- After an update, refresh the repository in Settings → Plugins (Nuvio otherwise refreshes every 6 hours).
- Change `DEFAULT_LANGUAGE` at the top of `providers/episode-info.js` to use another default language.
