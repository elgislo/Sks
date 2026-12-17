# Uppástungur: Leiðsögn (*v2 — uppfært eftir athugasemdum*)

> **Staða:** Engu breytt í kóða ennþá. Hér eru samþykkt atriði merkt með ✅, atriði á bið merkt með ⏸️, og **aðeins 2–3 atriði eftir til að velja/staðfesta (✏️)**.
>
> **Almennar reglur sem við fylgjum nú:**
> - **Aldrei nota `≥2` eða `>2`** í texta — alltaf skrifa **„minnst 2“** (í báðum erfiðleikastigum).
> - **Línuskil (Enter)** í lengri gluggum svo enginn texti verði að þungum blokkum.
> - **Engin `lífsstika` / `rauða stikan`** í texta.
> - **Má nota orðið „level“** í Nýliðaham.
> - **„Tenging við iðjuþjálfun“ (`otText`)** helst óbreytt.

---

## 1. Forsíða (`title`) — ✅ Nærri tilbúið
*(Bætt við línuskilum eftir sviðunum + engin `≥2` tákn.)*

> Skrifaðu nafnið þitt og stimplaðu þig inn á vakt! Þú hefur **7 daga** til að hjálpa skjólstæðingnum aftur af stað í daglegu lífi.
>
> Til að hann útskrifist þarftu að lyfta öllum **6 MOHOST-sviðunum** hans (`R → I → A → F` — eins og levelin í leiknum).
>
> Öll 6 þurfa að komast upp í **A eða F**, með **minnst 2 í F**, og **markmiðin** hans þurfa að hækka um **+2 stig**.

---

## 2. Læknabréf / Tilvísun (`referral`) — ✅ Ákveðið
- **Engin sjálfvirk leiðsögn á þessari síðu** (`maybeShowTutorial('referral')` fjarlægt).

---

## 3. Fyrsta viðtal (`init_dlg`) — ✏️ Yfirfara nýja tillögu
*(Tekið út „forðastu harkaleg svör“ — segir í staðinn að svörin hafi áhrif á traust og frammistöðu.)*

> Spurðu allra **3 spurninganna** og hlustaðu vel. Hvernig þú svarar hefur bein áhrif á **traustið** og **frammistöðu** skjólstæðingsins.
>
> Í Nýliðaham fyllast **6 MOHOST-sviðin** sjálfkrafa inn þegar vel gengur — en taktu eftir vísbendingum um **áhugamál** og **félagslegt umhverfi** til að velja sjálf(ur) á næsta skrefi.

---

## 4. Matsblað (`deduce`) — ✏️ Samræmt við Skref 1 (Valkostur B + MOHOST)

> Nú skráum við stöðu skjólstæðingsins og hvað skiptir hann máli.
>
> **6 MOHOST-sviðin** efst komu sjálfkrafa úr viðtalinu — þau eru levelin í leiknum (`R → I → A → F`) og stýra því hversu sterk spilin þín eru á borðinu.
>
> Veldu nú **2 áhugamál** og hvort hann hleður betur í **einveru eða hópi** — þau ákveða hvaða spil þú ferð með inn á fyrsta daginn!

---

## 5. Markmiðaval (`copm`) — ✅ Samþykkt
> Veldu **2 markmið** af listanum sem þú heldur að passi vel við hann — hann velur sjálfur annað þeirra.
>
> Það markmið fer beint í stokkinn þinn sem **sérstakt spil sem styrkist** (Stig I → II → III) því oftar sem þú spilar því!

---

## 6. Spilaborð (`table` — Spotlight)

### Skref 1 — MOHOST & MOHO-kort — ✏️ Samræmt við Matsblað (engin `≥2`, stutt línuskil)
- **Nýliði (PC):**
  > **1. MOHOST — Levelin í leiknum:** Hér eru 6 þrep skjólstæðingsins (**R → I → A → F**) sem stýra **styrk spilanna** þinna.
  >
  > Til útskriftar þurfa öll 6 að komast í **A eða F**, með **minnst 2 í F** (hámark 1 þrep á dag). Fyrir neðan eru bónuskort sem styrkja tengd spil.
- **Nýliði (Sími):**
  > **1. MOHOST — Levelin í leiknum:** Smelltu hér til að sjá 6 þrep skjólstæðingsins (**R → I → A → F**) sem stýra **styrk spilanna**, ásamt bónuskortunum hans.
  >
  > Öll 6 þurfa að ná **A eða F**, með **minnst 2 í F**, til að útskrifast!
- **Iðjuþjálfi:** Sama og núverandi, nema `(≥2 í F)` lagað í **„með minnst 2 í F“**.

---

### Skref 2 — Áskorun dagsins — ✏️ Veldu orð & útgáfu (Total rewrite — engin „lífsstika“ / „rauða stika“)

Hvaða orð finnst þér best passa við þemað í leiknum?

- **Valkostur A („Hindrun dagsins“):**
  > **2. Áskorun dagsins:** Hver dagur hefur **hindrun** sem þú yfirstígur með spilunum á **4 lotum**.
  >
  > Efst sérðu hvaða þáttur reynir mest á í dag (**Manneskja**, **Umhverfi** eða **Iðja**) — bjargráð og aðlaganir sem passa við hann hjálpa mikið!

- **Valkostur B („Verkefni dagsins“):**
  > **2. Áskorun dagsins:** Þú hefur **4 lotur** til að leysa **verkefni dagsins** með spilunum þínum.
  >
  > Merkið efst (**Manneskja**, **Umhverfi** eða **Iðja**) sýnir hvar áskorunin liggur — bjargráð með sama merki létta daginn!

- **Valkostur C („Þröskuldur dagsins“):**
  > **2. Áskorun dagsins:** Hver dagur setur **þröskuld** sem þú brýtur niður á **4 lotum**.
  >
  > Merkið efst (**Manneskja**, **Umhverfi** eða **Iðja**) sýnir hvar áskorunin liggur — bjargráð og aðlaganir sem passa við það auðvelda verkið!

---

### Skref 3 — Trú á eigin áhrifamátt — ✅ Samþykkt (báðir hamir)
*(Eins og núverandi, nema án `(MOHO)` og án ikona — bara feitletrað.)*

> **3. Trú á eigin áhrifamátt:** Þegar trúin er **Lág** treystir skjólstæðingurinn sér ekki í þung **Aðalverk** einn og sér — paraðu þau við **Undirbúning** eða **Ró**.
>
> Árangur í Flæði lyftir trúnni (**Stöðug → Sterk trú**), en bakslag slær hana aftur niður.

---

### Skref 4 — Álagsmælirinn — ✅ Samþykkt (báðir hamir, `2×` lagað)
> **4. Álagsmælirinn (Gullna svæðið):** Reyndu að lenda á **50–99%**! Þar vaxa MOHOST-þrepin og markmiðin **tvöfalt hraðar**.
>
> En passaðu að fara **ekki í 100%** — þá verður ofálag og bakslag!

---

### Skref 5 — Spil, Blöndur & Venjur — ✅ Halda núverandi
*(Höldum núverandi texta óbreyttum — bætum bara við línuskili svo hann sé léttari aflestrar.)*

---

### Skref 6 — Bjargráð (stutt — eða sleppa Sjúkraskrá/Fræði svo þetta verði léttara?)
- **Tillaga (bara 1–2 stuttar línur um Bjargráð):**
  > **6. Bjargráð:** Hér eru **Bjargráðin** þín — þau má nota **1× á dag**, og þau sem glóa gullið passa beint við áskorun dagsins!
  >
  > *(Sjúkraskrá og Fræði eru alltaf aðgengileg efst í stikunni.)*

---

## 7. Dagsloka-uppgjör (`reward`) — ⏸️ Á bið
*(Bíðum með breytingar hér þar til þú ert búinn að uppfæra kerfið.)*

---

## 8. Kvöldsamtal (`fu_dlg`) — ✏️ Stutt yfirferð
> Stutt kvöldspjall um hvernig dagurinn leið!
>
> Á eftir sérðu **hvað bíður á morgun** — og ef eitthvað vantaði á matsblaðið geturðu bætt því við hér áður en þú undirbýrð morgundaginn.

---

## 9. Eflingartími (`workshop`) — ⏸️ Á bið
*(Bíðum með breytingar hér þar til þú ert búinn að uppfæra kerfið.)*
