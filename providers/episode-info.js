// Nuvio plugin: Synopsis
// Shows the full episode synopsis (from TMDB) as a single card in the streams list.
// The card is not a real video; tapping it will not play anything.
//
// Nuvio renders a plugin result as: bold `name`, then a subline built from
// `quality • size • language` (no line limit). `title` is ignored when `name`
// is set. So: episode title -> `name`, synopsis -> `quality`.
//
// Promise chains only (no async/await) because of Hermes limitations.

var TMDB_API_KEY = "68e094699525b18a70bab2f86b1fa706"; // public key from tapframe/nuvio-providers
var TMDB_BASE = "https://api.themoviedb.org/3";
// English, unless the show's original language is not English:
// then the original language first (e.g. "nl", "ko", "de"), falling back to English.
var DEFAULT_LANGUAGE = "en-US";
var PLACEHOLDER_URL = "https://www.themoviedb.org/";

function fetchJson(url) {
  return fetch(url, { headers: { Accept: "application/json" } }).then(function (res) {
    if (!res.ok) throw new Error("TMDB HTTP " + res.status);
    return res.json();
  });
}

function getLanguages(tmdbId) {
  var url = TMDB_BASE + "/tv/" + tmdbId + "?api_key=" + TMDB_API_KEY;
  return fetchJson(url).then(function (show) {
    var orig = show && show.original_language;
    if (orig && orig !== "en") return [orig, DEFAULT_LANGUAGE];
    return [DEFAULT_LANGUAGE];
  }).catch(function () {
    return [DEFAULT_LANGUAGE];
  });
}

function fetchEpisode(tmdbId, season, episode, langs, langIndex) {
  if (langIndex >= langs.length) return Promise.resolve(null);
  var url = TMDB_BASE + "/tv/" + tmdbId + "/season/" + season + "/episode/" + episode +
    "?api_key=" + TMDB_API_KEY + "&language=" + langs[langIndex];
  return fetchJson(url).then(function (data) {
    if (data && data.overview && data.overview.trim()) {
      return { name: data.name, overview: data.overview.trim(), runtime: data.runtime };
    }
    return fetchEpisode(tmdbId, season, episode, langs, langIndex + 1);
  }).catch(function () {
    return fetchEpisode(tmdbId, season, episode, langs, langIndex + 1);
  });
}

function getStreams(tmdbId, mediaType, season, episode) {
  if (mediaType !== "tv" || season == null || episode == null) {
    return Promise.resolve([]);
  }
  return getLanguages(tmdbId).then(function (langs) {
    return fetchEpisode(tmdbId, season, episode, langs, 0);
  }).then(function (info) {
    if (!info) return [];
    var heading = "S" + season + " E" + episode + (info.name ? "  ·  " + info.name : "");
    if (info.runtime) heading += "  ·  " + info.runtime + " min";
    return [{
      name: heading,
      title: info.overview,
      url: PLACEHOLDER_URL,
      quality: info.overview,
      type: "direct"
    }];
  }).catch(function (err) {
    console.log("[Synopsis] error: " + (err && err.message));
    return [];
  });
}

module.exports = { getStreams: getStreams };
