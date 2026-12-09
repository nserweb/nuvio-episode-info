// Nuvio plugin: Afleveringsbeschrijving
// Toont de volledige beschrijving van een aflevering (via TMDB) als "stream"-items
// bovenaan de streamlijst, zodat je de hele tekst kunt lezen.
// Let op: deze items zijn geen echte video. Niet op tikken om af te spelen.
//
// Geschreven zonder async/await (Hermes-beperking): alleen Promise-ketens.

var TMDB_API_KEY = "68e094699525b18a70bab2f86b1fa706"; // publieke key uit tapframe/nuvio-providers
var TMDB_BASE = "https://api.themoviedb.org/3";
// Engels, behalve bij series waarvan de originele taal geen Engels is:
// dan eerst de originele taal (bijv. "nl", "ko", "es"), met Engels als terugval.
var DEFAULT_LANGUAGE = "en-US";
var CHUNK_SIZE = 160; // max tekens per item, zodat niets wordt afgekapt
var DUMMY_URL = "https://www.themoviedb.org/";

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
  var lang = langs[langIndex];
  var url = TMDB_BASE + "/tv/" + tmdbId + "/season/" + season + "/episode/" + episode +
    "?api_key=" + TMDB_API_KEY + "&language=" + lang;
  return fetchJson(url).then(function (data) {
    if (data && data.overview && data.overview.trim()) {
      return { name: data.name, overview: data.overview.trim(), airDate: data.air_date, runtime: data.runtime, lang: lang };
    }
    return fetchEpisode(tmdbId, season, episode, langs, langIndex + 1);
  }).catch(function () {
    return fetchEpisode(tmdbId, season, episode, langs, langIndex + 1);
  });
}

// Splits tekst op zinsgrenzen (of woorden) in stukken van max CHUNK_SIZE tekens.
function splitText(text, size) {
  var words = text.split(/\s+/);
  var chunks = [];
  var current = "";
  for (var i = 0; i < words.length; i++) {
    var candidate = current ? current + " " + words[i] : words[i];
    if (candidate.length > size && current) {
      chunks.push(current);
      current = words[i];
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

function pad(n) {
  return n < 10 ? "0" + n : String(n);
}

function getStreams(tmdbId, mediaType, season, episode) {
  if (mediaType !== "tv" || season == null || episode == null) {
    return Promise.resolve([]);
  }
  return getLanguages(tmdbId).then(function (langs) {
    return fetchEpisode(tmdbId, season, episode, langs, 0);
  }).then(function (info) {
    if (!info) return [];
    var code = "S" + pad(season) + "E" + pad(episode);
    var header = "📖 " + code + (info.name ? " · " + info.name : "");
    var meta = [];
    if (info.airDate) meta.push(info.airDate);
    if (info.runtime) meta.push(info.runtime + " min");

    var chunks = splitText(info.overview, CHUNK_SIZE);
    return chunks.map(function (chunk, idx) {
      var label = chunks.length > 1 ? " (" + (idx + 1) + "/" + chunks.length + ")" : "";
      return {
        name: "📖 Beschrijving" + label,
        title: (idx === 0 ? header + (meta.length ? "\n" + meta.join(" · ") : "") + "\n" : "") + chunk,
        url: DUMMY_URL,
        quality: "Info",
        type: "direct"
      };
    });
  }).catch(function (err) {
    console.log("[EpisodeInfo] fout: " + (err && err.message));
    return [];
  });
}

module.exports = { getStreams: getStreams };
