/* Palloliitto Taso / TorneoPal - suora selainrajapinta */
(() => {
  "use strict";

  const API_BASE = "https://spl.torneopal.net/taso/rest";
  const ACCEPT = "json/4h7dznqdxwtp3hsfdyf5r793uahfxy7x";
  const HASH_SEED = "?ysnyp4h6e9egetkc3s3v";

  function extractMatchId(value) {
    const raw = String(value || "").trim();
    if (/^\d{1,12}$/.test(raw)) return raw;

    let url;
    try {
      url = new URL(raw, location.href);
    } catch {
      throw new Error("Ottelulinkki ei ole kelvollinen URL.");
    }
    const match = url.pathname.match(/\/match\/(\d{1,12})\/?/i);
    if (!match) throw new Error("Ottelutunnusta ei löytynyt. Anna Tason ottelulinkki tai ottelutunnus.");
    return match[1];
  }

  async function sha256(value) {
    if (!globalThis.crypto?.subtle) {
      throw new Error("Web Crypto ei ole käytettävissä. Avaa overlay HTTPS-yhteydellä (esim. GitHub Pages).");
    }
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  async function getGroup(competitionId, categoryId, groupId, apiBase = "") {
    if (!competitionId || !categoryId || !groupId) {
      throw new Error("Sarjan, kategorian tai lohkon tunniste puuttuu.");
    }

    // Tason getGroup vaatii API-avaimen. Kutsu tehdään palvelinpuolen välityspisteen kautta.
    const base = apiBase
      ? new URL(apiBase.endsWith("/") ? apiBase : apiBase + "/")
      : new URL(".", location.href);
    const url = new URL("api/palloliitto-standings", base);
    url.searchParams.set("competition_id", String(competitionId));
    url.searchParams.set("category_id", String(categoryId));
    url.searchParams.set("group_id", String(groupId));

    const response = await fetch(url.toString(), {
      method: "GET",
      mode: "cors",
      cache: "no-store"
    });
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      if (response.status === 404) {
        throw new Error("Sarjataulukon palvelinrajapintaa ei ole julkaistu. Tarvitaan palvelinpuolen API-välityspiste.");
      }
      throw new Error("Sarjataulukon välityspiste ei palauttanut JSON-dataa (HTTP " + response.status + ").");
    }
    if (!response.ok) {
      throw new Error(data?.error || "Sarjataulukon haku epäonnistui (HTTP " + response.status + ").");
    }
    if (data?.call?.status && data.call.status !== "ok") {
      throw new Error("Taso getGroup: " + (data.call.error || data.call.status));
    }
    return data;
  }

  async function getMatch(matchId) {
    const id = extractMatchId(matchId);
    const hashInput = "getMatch" + HASH_SEED + "&match_id=" + id;
    const hash = await sha256(hashInput);
    const url = new URL(API_BASE + "/getMatch");
    url.searchParams.set("match_id", id);
    url.searchParams.set("hash", hash);

    const response = await fetch(url.toString(), {
      method: "GET",
      headers: { Accept: ACCEPT },
      mode: "cors",
      cache: "no-store"
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Rajapinta ei palauttanut JSON-dataa (HTTP " + response.status + ").");
    }

    if (!response.ok) {
      throw new Error("Taso API vastasi HTTP " + response.status + ".");
    }
    if (data?.call?.status && data.call.status !== "ok") {
      throw new Error("Taso API: " + data.call.status);
    }
    if (!data?.match) throw new Error("Rajapinnan vastauksesta puuttuu match-ottelutieto.");
    return data.match;
  }

  window.PalloliittoAPI = Object.freeze({
    extractMatchId,
    getMatch,
    getGroup,
    acceptHeader: ACCEPT
  });
})();