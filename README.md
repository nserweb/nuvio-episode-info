# Nuvio-plugin: Afleveringsbeschrijving

Zet de volledige beschrijving van een aflevering bovenaan de streamlijst in Nuvio (iOS). De tekst komt van TMDB, in het Engels. Bij series met een andere originele taal (bijv. Duits, Koreaans, Nederlands) krijg je de beschrijving in die taal, met Engels als terugval.

## Installeren

1. Zet deze map in een **openbare** GitHub-repo, met `manifest.json` in de root en `providers/episode-info.js`.
2. Open in Nuvio **Instellingen → Plugins → Repository toevoegen** en plak:
   `https://raw.githubusercontent.com/nserweb/nuvio-episode-info/refs/heads/main/manifest.json`
3. Ververs de lijst en zet **📖 Afleveringsbeschrijving** aan.
4. Open een aflevering en ga naar de streams. Je ziet dan een item met "📖 S01E01 · titel" en daaronder de volledige beschrijving.

## Let op

- Het beschrijvingsitem is geen video. Tik er niet op om af te spelen.
- Aanpassen kan bovenin `providers/episode-info.js`: `DEFAULT_LANGUAGE` (standaardtaal).
