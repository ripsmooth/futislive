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
Ottelutietokeskukseen lisättiin Joukkuehistoria-välilehti. Se hakee `getMatch`-vastauksesta kilpailun, kategorian ja lohkon tunnisteet ja käyttää allekirjoitettua `getGroup`-kutsua parametrilla `matches=1`.
- Joukkueen valinta: ottelun koti- tai vierasjoukkue.
- Ottelulista: päivämäärä, vastustaja, tulos ja ottelun tila.
- Yhteenveto: ottelut, voitot, tasapelit, tappiot sekä tehdyt/päästetyt maalit.
- Historia rajautuu tässä vaiheessa nykyisen ottelun kilpailuun, sarjaan ja lohkoon.


### Sarjataulukko-grafiikka

`football-sarjataulukko.html` hakee ottelun tiedoista kilpailun, kategorian ja lohkon tunnisteet ja näyttää kyseisen lohkon sarjataulukon. Ottelun molemmat joukkueet korostetaan. Grafiikka päivittyy oletuksena 30 sekunnin välein ja toimii linkillä `?match_id=OTTELUTUNNUS&refresh=30&width=900&scale=1`.


## Sarjataulukko-grafiikka – GitHub Pages -toteutus

`football-sarjataulukko.html` hakee ottelun sarjan suoraan selaimessa ilman Verceliä tai muuta erillistä palvelinta.

Toteutus soveltaa Salibandy-TV:n GitHub Pages -yhteensopivuuskerroksen hakutapaa:
1. ottelun tiedot haetaan `getMatch`-rajapinnasta
2. sarjataulukkoa haetaan allekirjoitetulla `getGroup`-kutsulla
3. jos `getGroup` ei palauta joukkueita, kokeillaan `getGroups`- ja `getCategory`-rajapintoja
4. ottelun molemmat joukkueet korostetaan taulukossa.

Pyyntöjen SHA-256-hash muodostetaan selaimessa. API-avainta ei tallenneta palvelimeen eikä projektissa ole palvelinpuolen API-tiedostoja.

**Rajoitus:** GitHub Pages ei voi ohittaa TorneoPalin CORS-rajoituksia. Jos Palloliiton API ei salli pyyntöä GitHub Pages -sivun alkuperästä, selain näyttää rajapinnan/CORS-virheen eikä sitä voi kiertää lisäämättä erillistä välityspalvelua.

Grafiikan linkki:
`football-sarjataulukko.html?match_id=OTTELUTUNNUS&refresh=30&width=1100&scale=1.5`

Varmista käyttöönotossa, että `football-api.js` ja `football-sarjataulukko.html` julkaistaan samassa GitHub Pages -kansiossa.


### v1.1 – Korjaus `getStandings is not a function` -virheeseen

Sarjataulukon HTML sisältää nyt oman selainpuolen TorneoPal-apufunktion. Se ei enää edellytä, että ladattu `football-api.js` sisältää `getStandings`-metodin; se tarvitsee siitä vain aiemmin toimineen `getMatch`-metodin.

HTML lataa lisäksi API-aputiedoston versionumeroidulla URL:lla (`football-api.js?v=1.1-20261226`), jotta vanha selaimen välimuistiversio ei jää käyttöön.

Hash muodostetaan Salibandy-/Basket-koodin kanssa samalla tavalla: endpoint + siemen + järjestyksessä annetut varsinaiset kyselyparametrit. Aikaleimaa ei lisätä hashin sisään.


### v1.2 – Tulostaulun yläreuna-asettelu ja salibandyn sarjataulukon koko

`football-sarjataulukko.html` käyttää nyt Salibandy-TV:n tulostaulun sijoitteluperiaatetta:
- ankkurointi selainlähteen vasempaan yläkulmaan, ei näytön keskelle
- oletussijainti `offsetX=40`, `offsetY=45`
- sijainti on muutettavissa samoilla URL-parametreilla
- perusleveys `width=1100` ja oletusskaala `scale=1.5`, kuten Salibandy-TV:n sarjataulukossa
- selainlähteen koko sovitetaan automaattisesti käytettävissä olevaan tilaan, mutta grafiikka pysyy ylävasemmassa ankkurissa.

Esimerkkejä:
`football-sarjataulukko.html?match_id=4412568`
`football-sarjataulukko.html?match_id=4412568&offsetX=40&offsetY=45&width=1100&scale=1.5`


### v1.3 – Grafiikkaohjauksen linkkiasetukset

Grafiikkaohjaussivulla on nyt erilliset sarjataulukon asetteluasetukset. Sarjataulukon linkkiin välitetään `width`, `scale`, `offsetX` ja `offsetY` suoraan ohjaussivun asetuksista. Oletusarvot ovat 1100 px, 1.5, 40 px ja 45 px. Muiden grafiikoiden yhteiset leveys- ja skaalausasetukset säilyvät erillisinä.


### v1.4 – Sarjataulukon keskitys ja tulostaulun sijoitus

- Sarjataulukko sijoitetaan selainlähteen keskelle sekä vaaka- että pystysuunnassa. Se skaalautuu automaattisesti käytettävissä olevaan tilaan.
- Sarjataulukon OBS-linkkiin välitetään kokoasetukset `width` ja `scale`; vanhoja `offsetX`- ja `offsetY`-parametreja ei enää käytetä.
- Tulostaulun oletussijainti on 30 px vasemmalta ja 30 px ylhäältä. Grafiikkaohjauksessa X- ja Y-arvot voi muuttaa, ja ne välitetään tulostaulun linkkiin parametreina `x` ja `y`.
- Muiden ottelugrafiikoiden linkitys ja yleiset leveys-/skaalausasetukset säilyvät ennallaan.

## Tulostaulun punaiset kortit (v1.5)

Tulostaulu näyttää punaisen kortin merkin kyseisen joukkueen puolella tuloslukeman vieressä. Jos joukkueella on useita ulosajoja, merkin yhteydessä näytetään lukumäärä. Tunnistus käyttää `getMatch`-vastauksen `bookings`- ja `events`-tietoja: suorat punaiset/ulosajot tunnistetaan tapahtumakoodin tai kuvauksen perusteella, ja saman pelaajan kaksi erillistä varoitusta tulkitaan yhdeksi ulosajoksi. Tavallinen yksittäinen varoitus ei näy tulostaulussa.


## v1.6 – Jatkuvasti etenevä pelikello

Tulostaulun pelikello ei enää odota seuraavaa API-vastausta ennen näytön päivittämistä. Se etenee selaimessa sekunti sekunnilta ja synkronoituu taustalla Tason `live_time_mmss`-, `live_time`- ja `live_timer_on`-tietojen perusteella.

- Kello käynnistyy, kun ottelu on live-tilassa ja Taso ilmoittaa pelikellon käyvän.
- Kello pysähtyy, kun `live_timer_on` on pois päältä (esimerkiksi puoliajalla tai muussa kellon pysäytyksessä).
- Ottelun päätyttyä näytetään `FT`.
- Pienet synkronointierot korjataan vähitellen, jotta lukema ei hypi API-haun yhteydessä. Suuri ero tai kellon käynnistys/pysäytys synkronoidaan suoraan Tason ilmoittamaan aikaan.
- Jos verkkoyhteys katkeaa hetkeksi, kello jatkaa viimeisestä tunnetusta ajasta; se korjataan, kun API-yhteys palautuu.

Tason hakuväli määräytyy edelleen tulostaulun `refresh`-parametrista (oletus 5 sekuntia, minimi 3 sekuntia). Näytön pelikello päivittyy paikallisesti 250 millisekunnin välein, joten sekuntilukema vaihtuu normaalisti kerran sekunnissa.


## v1.7 – Vaihtojen ilmoittaminen tulostaulun alla

Tulostaulun alle lisätään vaihtoilmoitus, kun Tason ottelutietoihin kirjataan uusi pelaajavaihto. Tiedot luetaan ensisijaisesti `substitution_events`-taulukosta ja lisäksi `events`-taulukon vaihto-/substitution-tapahtumista.

- Uudet vaihdot näkyvät tulostaulun alla enintään 15 sekuntia. Korkeintaan kolme tuoreinta vaihtoa näytetään samanaikaisesti.
- Ilmoituksessa näkyvät ottelun peliaika, joukkue sekä vaihtoon liittyvät pelaajat ja pelinumerot, jos Taso palauttaa ne.
- Jos rajapinta antaa erilliset sisään/ulos-kentät, ne näytetään merkinnöillä SISÄÄN ja ULOS. Jos rajapinta antaa vain yleiset kahden pelaajan tiedot, ne näytetään neutraalina vaihtoparina (↔), jotta pelaajien suuntaa ei arvata.
- Sivun ensimmäisen haun aikana jo olemassa olevia vaihtoja ei näytetä uutena ilmoituksena. Näin vanhat vaihdot eivät ilmesty ruutuun, kun grafiikka käynnistetään kesken ottelun.
- Tason otteluvastauksen dokumentaatio ilmoittaa `substitution_events`-kentän taulukoksi, mutta ei määrittele sen sisäisiä kenttiä. Siksi tunnistus huomioi sekä erilliset sisään/ulos-kentät että yleisen kahden pelaajan tapahtumamuodon.


## v1.8 – Tulostaulun esikatselutila

Tulostaulun ulkoasua voi testata ilman aktiivista ottelua lisäämällä osoitteeseen `preview=1`. Esikatselu ei tee Taso API -hakuja, vaan näyttää esimerkkituloksen, jatkuvasti etenevän pelikellon, yhden punaisen kortin sekä kolme esimerkkivaihtoa. Vaihtoilmoitukset pysyvät esikatselutilassa näkyvissä, jotta asettelua voi tarkastella rauhassa.

Esimerkki: `football-tulostaulu.html?preview=1&width=575&scale=1&x=30&y=30`

Poista `preview=1`, kun haluat palata normaaliin ottelunäkymään, ja käytä silloin `match_id`-parametria.
