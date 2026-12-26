/* Palloliitto Taso / TorneoPal – suora selainrajapinta GitHub Pagesille.
   Ottelutiedot: getMatch hashilla.
   Sarjataulukko: getGroup (jos sallittu), muuten getGroups ja getCategory,
   samaan tapaan kuin Salibandy-TV:n GitHub Pages -yhteensopivuuskerroksessa. */
(() => {
  "use strict";

  const API_BASE = "https://spl.torneopal.net/taso/rest";
  const ACCEPT = "json/4h7dznqdxwtp3hsfdyf5r793uahfxy7x";
  const HASH_SEED = "ysnyp4h6e9egetkc3s3v";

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
    if (!match) {
      throw new Error("Ottelutunnusta ei löytynyt. Anna Tason ottelulinkki tai ottelutunnus.");
    }
    return match[1];
  }

  async function sha256(value) {
    if (!globalThis.crypto?.subtle) {
      throw new Error("Web Crypto ei ole käytettävissä. Avaa overlay HTTPS-yhteydellä (esim. GitHub Pages).");
    }
    const bytes = new TextEncoder().encode(value);
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), byte =>
      byte.toString(16).padStart(2, "0")
    ).join("");
  }

  async function parseResponse(response, endpoint) {
    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      if (text.trimStart().startsWith("<")) {
        throw new Error(endpoint + " palautti HTML-sivun JSON-datan sijasta (HTTP " + response.status + "). Tarkista CORS-/rajapintarajoitus.");
      }
      throw new Error(endpoint + " ei palauttanut JSON-dataa (HTTP " + response.status + ").");
    }
    if (!response.ok) {
      throw new Error(endpoint + " vastasi HTTP " + response.status + ".");
    }
    if (data?.call?.status && !["ok", "OK"].includes(data.call.status)) {
      throw new Error(endpoint + ": " + (data.call.error || data.call.status));
    }
    return data;
  }

  // Allekirjoitettu pyyntö. Järjestys vastaa Salibandy-TV:n GitHub Pages -kerrosta:
  // endpoint?seed&param=value...&timeStamp=...
  async function callSigned(endpoint, params = {}) {
    const url = new URL(API_BASE + "/" + endpoint);
    const hashParams = [];

    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      const stringValue = String(value);
      url.searchParams.set(key, stringValue);
      hashParams.push([key, stringValue]);
    }

    const timeStamp = String(Date.now());
    url.searchParams.set("timeStamp", timeStamp);
    hashParams.push(["timeStamp", timeStamp]);

    let hashInput = endpoint + "?" + HASH_SEED;
    for (const [key, value] of hashParams) {
      hashInput += "&" + key + "=" + value;
    }

    const hash = await sha256(hashInput);
    url.searchParams.set("hash", hash);

    let response;
    try {
      response = await fetch(url.toString(), {
        method: "GET",
        headers: { Accept: ACCEPT },
        mode: "cors",
        cache: "no-store"
      });
    } catch (error) {
      throw new Error(endpoint + "-haku estyi selaimen CORS-rajoitukseen tai verkkovirheeseen. GitHub Pages ei voi ohittaa tätä. " + (error?.message || ""));
    }

    return parseResponse(response, endpoint);
  }

  // Säilytetään jo aiemmin toimivaksi testattu getMatch-hashin muodostus.
  async function getMatch(matchId) {
    const id = extractMatchId(matchId);
    const hashInput = "getMatch?" + HASH_SEED + "&match_id=" + id;
    const hash = await sha256(hashInput);
    const url = new URL(API_BASE + "/getMatch");
    url.searchParams.set("match_id", id);
    url.searchParams.set("hash", hash);

    let response;
    try {
      response = await fetch(url.toString(), {
        method: "GET",
        headers: { Accept: ACCEPT },
        mode: "cors",
        cache: "no-store"
      });
    } catch (error) {
      throw new Error("getMatch-haku estyi selaimen CORS-rajoitukseen tai verkkovirheeseen. " + (error?.message || ""));
    }

    const data = await parseResponse(response, "getMatch");
    if (!data?.match) throw new Error("Rajapinnan vastauksesta puuttuu match-ottelutieto.");
    return data.match;
  }

  function findGroup(groups, groupId) {
    if (!Array.isArray(groups)) return null;
    return groups.find(group => String(group?.group_id ?? "") === String(groupId ?? "")) ||
      (groups.length === 1 ? groups[0] : null);
  }

  function teamRows(group) {
    if (!group || typeof group !== "object") return [];
    // live_standings sisältää usein maalitiedot; yhdistetään ne perustason teams-riveihin.
    const baseTeams = Array.isArray(group.teams) ? group.teams : [];
    const liveTeams = Array.isArray(group.live_standings) ? group.live_standings : [];
    if (!baseTeams.length) return liveTeams;
    if (!liveTeams.length) return baseTeams;
    const liveById = new Map(liveTeams.map(team => [String(team.team_id || ""), team]));
    return baseTeams.map(team => ({ ...team, ...(liveById.get(String(team.team_id || "")) || {}) }));
  }

  async function getGroup(competitionId, categoryId, groupId) {
    if (!competitionId || !categoryId || !groupId) {
      throw new Error("Sarjan, kategorian tai lohkon tunniste puuttuu.");
    }
    // Käytetään allekirjoitettua kutsua, ei getGroupin suojaamatonta suoraa GET:iä.
    return callSigned("getGroup", {
      competition_id: competitionId,
      category_id: categoryId,
      group_id: groupId,
      matches: 1
    });
  }

  async function getStandings(matchId) {
    const match = await getMatch(matchId);
    const { competition_id: competitionId, category_id: categoryId, group_id: groupId } = match;
    if (!competitionId || !categoryId || !groupId) {
      throw new Error("Otteluvastauksesta puuttuu sarjan, kategorian tai lohkon tunniste.");
    }

    const errors = [];
    let group = null;
    let teams = [];

    // Sama järjestys kuin Salibandy-TV:n staattisessa GitHub Pages -kerroksessa:
    // ensin getGroups ja sen jälkeen tarvittaessa getCategory.
    try {
      const groupsData = await callSigned("getGroups", {
        competition_id: competitionId,
        category_id: categoryId,
        group_id: groupId
      });
      const groups = groupsData?.groups || groupsData?.data?.groups || [];
      group = findGroup(groups, groupId);
      teams = teamRows(group);
    } catch (error) {
      errors.push(error?.message || String(error));
    }

    if (!teams.length) {
      try {
        const categoryData = await callSigned("getCategory", {
          competition_id: competitionId,
          category_id: categoryId
        });
        const category = categoryData?.category || categoryData?.data?.category || {};
        const groups = category?.groups || categoryData?.groups || [];
        const categoryGroup = findGroup(groups, groupId);
        if (categoryGroup) {
          group = categoryGroup;
          teams = teamRows(categoryGroup);
        } else if (String(category?.group_id ?? "") === String(groupId)) {
          group = category;
          teams = teamRows(category);
        }
      } catch (error) {
        errors.push(error?.message || String(error));
      }
    }

    // Viimeinen lisäyritys: varsinainen getGroup, jos kaksi ryhmälistan tapaa
    // eivät palauttaneet tämän ottelun lohkon joukkuerivejä.
    if (!teams.length) {
      try {
        const groupData = await getGroup(competitionId, categoryId, groupId);
        group = groupData?.group || groupData?.data?.group || null;
        teams = teamRows(group);
        if (!teams.length && Array.isArray(groupData?.teams)) teams = groupData.teams;
      } catch (error) {
        errors.push(error?.message || String(error));
      }
    }

    if (!teams.length) {
      throw new Error(
        "Tämän ottelun sarjataulukon joukkueita ei saatu haettua. " +
        (errors.length ? "Rajapintayritykset: " + errors.join(" | ") : "Taso ei palauttanut lohkon joukkueita.")
      );
    }

    return {
      match,
      group: {
        ...(group || {}),
        competition_id: competitionId,
        competition_name: match.competition_name || group?.competition_name || "",
        category_id: categoryId,
        category_name: match.category_name || group?.category_name || "",
        group_id: groupId,
        group_name: match.group_name || group?.group_name || ""
      },
      teams,
      source: "TorneoPal"
    };
  }

  window.PalloliittoAPI = Object.freeze({
    extractMatchId,
    getMatch,
    getGroup,
    getStandings,
    acceptHeader: ACCEPT
  });
})();
