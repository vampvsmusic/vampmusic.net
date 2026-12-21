// =====================================================================
//  VAMP SETTINGS: edit these lines for each new tournament.
//  Keep the quotes and commas exactly as they are.
// =====================================================================
window.VAMP = {
  // Shown next to the countdown. Eastern time.
  closesText: "SAT 12/19 · 11:59PM ET",

  // Exact closing moment in UTC (11:59pm ET = 04:59 UTC the next day).
  // After this time the submit button switches to "entries closed".
  closesAtUTC: "2026-12-20T04:59:00Z",

  // Google Form link for entries (must start with https://docs.google.com/forms/ or https://forms.gle/)
  formLink: "https://docs.google.com/forms/d/e/1FAIpQLSc2Bn8ubNr7Oq63W_P1ZzYWgLbgFm3xFMVwJb5cLaEJ_WkCPA/viewform",

  // Beat: upload the mp3 to this repo, then put its file name here
  // Paths are from the site root so the archived page in /missions/tournament-1/ still finds them.
  beatFile: "/beat.mp3",
  // Smaller 128k copy the PLAY button streams (fast on phones). Download still uses beatFile.
  beatPreviewFile: "/preview.mp3",
  beatDownloadName: "VAMP_VS_MUSIC_TOURNAMENT_1_3.mp3",
  beatInfo: "VAMP_VS_MUSIC_TOURNAMENT_1_3.mp3 · 2:36 · 320k · 6.3 MB"
};
