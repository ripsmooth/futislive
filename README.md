# Palloliitto-jalkapallografiikat – ensimmäinen versio

## Sisältö
- `football-api.js`: suora selainhaku Palloliiton Taso / TorneoPal `getMatch`-rajapintaan.
- `football-tulostaulu.html`: ensimmäinen OBS-selainlähteeseen tarkoitettu tulostaulu.
- `football-linkkigeneraattori.html`: ottelulinkin tarkistus ja tulostaulun URL-generaattori.

## Käyttö
Julkaise molemmat tiedostot samaan GitHub Pages -kansioon. Lisää OBS Browser Source -osoitteeksi esimerkiksi:

`https://KÄYTTÄJÄ.github.io/REPO/football-tulostaulu.html?match_id=4412568`

Parametrit:
- `match_id`: ottelutunnus tai Tason ottelulinkki
- `refresh`: päivitysväli sekunteina (oletus 5, sallittu 3–60)
- `scale`: skaalaus (oletus 1)
- `width`: tulostaulun leveys pikseleinä (oletus 575)
- `x`, `y`: sijainti selaimen lähteen sisällä pikseleinä

Esimerkki:
`football-tulostaulu.html?match_id=4412568&refresh=5&scale=1&width=575`

## Huomioita
- Hash muodostetaan selaimessa Web Crypto APIlla.
- API:n Accept-otsake ja hash-siemen perustuvat käyttäjän Palloliiton selaimesta tarkistamiin tietoihin.
- Tämä versio käyttää `getMatch`-vastausta. Live-tuloksen ja kellon tarkempi logiikka voidaan täsmentää testien perusteella.
- GitHub Pages edellyttää HTTPS-yhteyttä Web Crypto APIa varten.


## Linkkigeneraattori
Avaa GitHub Pagesissa:
`https://KÄYTTÄJÄ.github.io/REPO/football-linkkigeneraattori.html`

Liitä Tason ottelulinkki ja paina **Hae ottelun tiedot**. Generaattori näyttää ottelun joukkueet ja muodostaa tulostaulun URL-osoitteen. Kopioi OBS-selainlähteen URL.


## Uudet grafiikat
- `football-kokoonpanot.html`: näyttää molempien joukkueiden pelaajat ja pelinumerot.
- `football-maalintekijat.html`: näyttää otteluun kirjatut maalit.
- `football-ottelutapahtumat.html`: näyttää viimeisimmät tapahtumat (maalit, varoitukset jne.).

Linkkigeneraattorissa voi nyt valita neljästä grafiikasta. Kaikki käyttävät samaa `football-api.js`-rajapintaa.


## Grafiikkaohjaussivu (uusi)
Avaa:
`https://KÄYTTÄJÄ.github.io/REPO/football-grafiikkaohjaus.html`

Ohjaussivulla voit:
1. liittää Tason ottelulinkin ja hakea ottelun tiedot,
2. määrittää yhteiset päivitysvälin, leveyden ja skaalauksen,
3. muodostaa kaikkien neljän grafiikan OBS-linkit kerralla tai yksitellen,
4. kopioida linkit tai avata ne esikatseluun.

Huomio: tämä ensimmäinen ohjaussivu muodostaa ja hallitsee grafiikkalinkkejä. Se ei vielä ohjaa OBS:n lähteiden näkyvyyttä etänä. Varsinainen OBS-etäohjaus voidaan lisätä myöhemmin erillisen integraation avulla.


## Ottelutietokeskus (uusi)
Avaa `football-ottelutietokeskus.html` GitHub Pages -osoitteestasi.
Voit hakea ottelun Tason ottelulinkillä tai ottelutunnuksella. Sivulla on välilehdet:
- Yhteenveto
- Kokoonpanot
- Tapahtumat
- Pelaajatilastot
- Tuomarit ja paikka

Ottelutietokeskus käyttää samaa `football-api.js`-tiedostoa ja suoraa `getMatch`-rajapintaa. Tietoja näytetään vain siltä osin kuin ne sisältyvät rajapinnan vastaukseen.


## Joukkueen otteluhistoria (v0.6)
Ottelutietokeskukseen lisättiin Joukkuehistoria-välilehti. Se hakee `getMatch`-vastauksesta kilpailun, kategorian ja lohkon tunnisteet ja käyttää `getGroup`-rajapintaa parametrilla `matches=1`.
- Joukkueen valinta: ottelun koti- tai vierasjoukkue.
- Ottelulista: päivämäärä, vastustaja, tulos ja ottelun tila.
- Yhteenveto: ottelut, voitot, tasapelit, tappiot sekä tehdyt/päästetyt maalit.
- Historia rajautuu tässä vaiheessa nykyisen ottelun kilpailuun, sarjaan ja lohkoon.


### Sarjataulukko-grafiikka

`football-sarjataulukko.html` hakee ottelun tiedoista kilpailun, kategorian ja lohkon tunnisteet ja näyttää kyseisen lohkon sarjataulukon. Ottelun molemmat joukkueet korostetaan. Grafiikka päivittyy oletuksena 30 sekunnin välein ja toimii linkillä `?match_id=OTTELUTUNNUS&refresh=30&width=900&scale=1`.


## v0.8 – Sarjataulukon ulkoasu ja rajapinnan korjaus

Sarjataulukko käyttää nyt samaa grafiikkakieltä kuin käyttäjän salibandypaketin `salibandy-sarjataulukko.html`:
- läpinäkyvä OBS-tausta, keskitetty skaalautuva grafiikka
- tumma `#101820` / `#1b2a35` pohja, keltainen `#e8c547` korostus
- keltainen sarakeotsikkorivi, vahvat isot kirjainmuodot ja suorakulmaiset paneelit
- ottelun joukkueet korostetaan taulukossa.

### Taso API -avaimen vaatimus

Tason virallisen API-ohjeen mukaan `getGroup` vaatii `api_key`-avaimen. Avainta ei saa upottaa selainkoodiin. Siksi uusi `api/palloliitto-standings.js` on palvelinpuolen välityspiste:
- määritä palvelun ympäristömuuttuja `TASO_API_KEY`
- tarvittaessa määritä `TASO_API_BASE` (oletus `https://spl.torneopal.net/taso/rest`)
- GitHub Pages palvelee edelleen staattiset grafiikat, mutta sarjataulukon tietohaku tarvitsee erikseen julkaistun palvelinpuolen API:n
- eri verkkotunnuksella toimivalle API:lle anna grafiikkalinkkiin `api_base=https://OMA-API-OSOITE/` ja salli grafiikkasivun alkuperä CORS-asetuksissa (`CORS_ORIGIN`).

**Huom:** v0.8:n HTML- ja JavaScript-rakenne on tarkistettu, mutta oikeaa Taso `api_key`-avainta ei ole tässä testissä käytettävissä. Siksi sarjataulukon live-dataa ei ole voitu varmistaa päästä päähän.
