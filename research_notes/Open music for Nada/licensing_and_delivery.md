# Licensing and delivery of openly licensed music in a free browser game (public GitHub repo + GitHub Pages), state as of November 2026

> Scope note for the report writer: this is general information for a hobby project, **not legal advice**. Copyright is territorial; a public GitHub Pages site is reachable worldwide, so both US and EU rules are relevant. Quotations below were extracted through a page-summarising fetch tool that truncates long sentences; where a quote is cut short it is a fragment of the cited page, not a paraphrase. Anything not directly supported by a fetched page is placed under "Inferences" or "Gaps".

## 1. What CC0, Public Domain Mark, CC BY 4.0, CC BY-SA 4.0, CC BY-NC and CC BY-ND permit and require (repo redistribution, editing/looping/trimming, mixing with code); exact CC BY attribution (TASL)

### Takeaway
CC0, PDM-marked material, CC BY and CC BY-SA all allow committing the audio to a public repo, serving it from a free game, and editing it (trim, loop, re-encode, layer); CC BY/BY-SA additionally require attribution (creator, copyright/licence notice, link to source, link to licence, indication of changes), and BY-SA requires adapted audio to stay BY-SA. BY-NC is usable only while the project is genuinely non-commercial; BY-ND allows unmodified redistribution and format-shifting but not sharing remixed/adapted versions, which makes it a poor fit for adaptive game music.

### Cited Findings

**Licence summaries (CC's own wording)**
- CC BY: reusers may "distribute, remix, adapt, and build upon the material in any medium or format", with credit to the creator; commercial use allowed — [CC, About CC Licenses](https://creativecommons.org/share-your-work/cclicenses/)
- CC BY-SA: same as BY, plus "you must license the modified material under the same or a compatible license"; SA element: "Adaptations must be shared under the same terms." — [CC, About CC Licenses](https://creativecommons.org/share-your-work/cclicenses/)
- CC BY-NC: "distribute, remix, adapt, and build upon the material in any medium or format for noncommercial purposes only"; "Noncommercial means not primarily intended for or directed towards commercial advantage or monetary compensation." — [CC, About CC Licenses](https://creativecommons.org/share-your-work/cclicenses/)
- CC BY-ND: "copy and distribute the material in any medium or format in unadapted form only"; ND element: "No derivatives or adaptations of your work are permitted." Commercial use allowed — [CC, About CC Licenses](https://creativecommons.org/share-your-work/cclicenses/)
- The NC definition "does not turn on the type of user" (it turns on the use) — [CC FAQ, "Does my use violate the NonCommercial clause of the licenses?"](https://creativecommons.org/faq/)

**CC0 and Public Domain Mark**
- CC0 "is a universal legal tool that allows creators and rightsholders to waive all copyright and related rights"; it allows "Unrestricted copying, modification, and redistribution", "Free use of their work for any purpose", and "No attribution required (unless the user chooses to give it)" — [CC, CC0](https://creativecommons.org/public-domain/cc0/)
- "CC0 is not a license; it is a public domain dedication." — [CC FAQ](https://creativecommons.org/faq/)
- "The PDM is a label, not a legal tool." "CC0 changes the legal status of the work, so can only be used by the rightsholder." — [CC, CC0](https://creativecommons.org/public-domain/cc0/)
- "If a work is already in the worldwide public domain, you should mark it with CC's Public Domain Mark." — [CC FAQ](https://creativecommons.org/faq/)
- CC0 caveat on the page: "no legal tool can guarantee complete relinquishment of all copyright and database rights in every jurisdiction"; and one should "Only apply CC0 to your own work, unless you have the legal authority to apply it to another person's work." — [CC, CC0](https://creativecommons.org/public-domain/cc0/)
- A work "may be considered 'in the public domain' of one jurisdiction, but not in another." — [CC FAQ, "What is the public domain?"](https://creativecommons.org/faq/)
- Adaptations of public-domain material "may be built upon and licensed by the creator under any license terms desired." — [CC FAQ, adapter's licence chart](https://creativecommons.org/faq/)

**Exact attribution requirement, CC BY 4.0 legal code Section 3(a)**
- "If You Share the Licensed Material (including in modified form), You must: retain the following if it is supplied by the Licensor with the Licensed Material": (i) "identification of the creator(s) of the Licensed Material and any others designated to receive attribution"; (ii) "a copyright notice"; (iii) "a notice that refers to this Public License"; (iv) "a notice that refers to the disclaimer of warranties"; (v) "a URI or hyperlink to the Licensed Material to the extent reasonably practicable" — [CC BY 4.0 legal code, s.3(a)(1)(A)](https://creativecommons.org/licenses/by/4.0/legalcode.en)
- "indicate if You modified the Licensed Material and retain an indication of any previous modifications" — [CC BY 4.0 legal code, s.3(a)(1)(B)](https://creativecommons.org/licenses/by/4.0/legalcode.en)
- "indicate the Licensed Material is licensed under this Public License, and include the text of, or the URI or hyperlink to, this Public License." — [CC BY 4.0 legal code, s.3(a)(1)(C)](https://creativecommons.org/licenses/by/4.0/legalcode.en)
- "You may satisfy the conditions in Section 3(a)(1) in any reasonable manner based on the medium, means, and context" — [CC BY 4.0 legal code, s.3(a)(2)](https://creativecommons.org/licenses/by/4.0/legalcode.en)
- If the licensor requests it, the reuser must remove the s.3(a)(1)(A) information (to the extent reasonably practicable) — [CC BY 4.0 legal code, s.3(a)(3)](https://creativecommons.org/licenses/by/4.0/legalcode.en)

**TASL (CC's recommended practice)**
- Title: "If a title was provided for the work, include it as a part of the attribution." Title is "a requirement of all CC licenses version 3.0 or earlier" and "optional for the 4.0 suites." — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)
- Author: include the author's name; follow the licensor's request for a pseudonym, another entity, or no attribution — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)
- Source: include "a URL or hyperlink where the work resides." — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)
- License: "You must specify which CC license was applied to the work you are reusing." (name it and link to the deed) — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)
- FAQ confirms: "For versions prior to 4.0, you must also provide the title of the work."; also retain "a copyright notice, a link to the license (or to the deed), a license notice"; and attribution may be satisfied "by providing a link" to a page carrying the information — [CC FAQ, "How do I properly attribute material offered under a Creative Commons license?"](https://creativecommons.org/faq/)
- Modifications: "You must also indicate if you have modified the work—for example, if you have taken an excerpt, or cropped a photo." "It is not necessary to note trivial alterations, such as correcting a typo or changing a font size." — [CC FAQ](https://creativecommons.org/faq/)
- For audio/video, attribution can be given "within the audio/video, and in the description text"; for music used without adaptation, "We recommend providing attribution information in writing."; for offline/audio/video media, "consider publishing a web page with attribution information." — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)

**Editing, format-shifting, adaptations**
- "The Licensor authorizes You to exercise the Licensed Rights in all media and formats" (and to make technical modifications necessary to do so) — [CC BY 4.0 legal code, s.2(a)(4)](https://creativecommons.org/licenses/by/4.0/legalcode.en)
- Format changes: "licensees are granted permission to use the material as the license allows, whatever the media or format" and "This is true even in our NoDerivatives licenses."; such changes "are not considered adaptations even if applicable law would suggest otherwise." — [CC FAQ](https://creativecommons.org/faq/)
- "Adapted Material is always produced where the Licensed Material is synched in timed relation with a moving image." — [CC BY 4.0 legal code, s.1](https://creativecommons.org/licenses/by/4.0/legalcode.en); FAQ: "synching music in timed relation with a moving image is always considered an adaptation" — [CC FAQ, "When is my use considered an adaptation?"](https://creativecommons.org/faq/)
- ND: "The NoDerivatives licenses do not permit remixing except for private use"; "Incorporating an unaltered excerpt from an ND-licensed work into a larger work only creates an adaptation if" [the larger work is itself an adaptation]; "if a portion of a song was used as part of a new song, that may rise to the level of creating an adaptation" — [CC FAQ](https://creativecommons.org/faq/)
- CC's attribution guide treats a "simple crop/excerpt that keeps the original message undistorted" as not an adaptation (the change should still be noted) — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)

**Mixing with game code under another licence; collections**
- "We recommend against using Creative Commons licenses for software."; but "CC licenses may be used for software documentation, as well as for separate artistic elements such as game art or music." — [CC FAQ, "Can I apply a Creative Commons license to software?"](https://creativecommons.org/faq/)
- Collections: "You may choose a license for the collection, however this does not change the license applicable to the original material." — [CC FAQ](https://creativecommons.org/faq/)
- "CC licenses do not require the collection or the compilation itself to be made available under an SA license" — [CC FAQ, SA and databases](https://creativecommons.org/faq/)
- BY-SA 4.0 is "one-way compatible" with GPLv3, a mechanism "designed for situations in which content is integrated into software code." — [CC FAQ](https://creativecommons.org/faq/)
- No downstream restrictions: "You may not offer or impose any additional or different terms or conditions on" the licensed material "if doing so restricts exercise of the Licensed Rights by any recipient" — [CC BY 4.0 legal code, s.2(a)(5)(B)](https://creativecommons.org/licenses/by/4.0/legalcode.en)

**Scope, irrevocability, termination**
- 4.0 licences "also cover certain other rights similar to copyright, including performance, broadcast, and sound recording rights." — [CC FAQ](https://creativecommons.org/faq/)
- "Moral rights, such as the right of integrity, are not licensed under this Public License"; "Patent and trademark rights are not licensed under this Public License." — [CC BY 4.0 legal code, s.2(b)](https://creativecommons.org/licenses/by/4.0/legalcode.en)
- "CC licenses are not revocable." Licensees "may continue using it according to the license terms for the duration of applicable copyright and similar rights." — [CC FAQ](https://creativecommons.org/faq/)
- On breach, "Your rights under this Public License terminate automatically"; reinstated "automatically as of the date the violation is cured, provided it is cured within 30 days" (4.0 only: "Under the 3.0 and earlier licenses, there is no automatic reinstatement.") — [CC BY 4.0 legal code, s.6](https://creativecommons.org/licenses/by/4.0/legalcode.en); [CC FAQ](https://creativecommons.org/faq/)

### Inferences
- Practical matrix for a free game in a public repo (derived from the citations above):

| Tool | Commit to public repo / serve on Pages | Trim, loop, crossfade, layer, re-encode | Conditions | Fit for adaptive game music |
|---|---|---|---|---|
| CC0 | Yes | Yes | None (credit is courtesy) | Best |
| Public Domain Mark | Yes, if the PD claim is right for the *recording* too | Yes | None, but PDM is only a label — verify | Good, with verification |
| CC BY 4.0 | Yes | Yes | Attribution per s.3(a); note changes | Very good |
| CC BY-SA 4.0 | Yes | Yes | Attribution + edited audio files remain BY-SA | Good; keep audio licence separate from code licence |
| CC BY-NC 4.0 | Yes while non-commercial | Yes | Attribution + no use "primarily intended for" commercial advantage | Risky if ads, paid builds, sponsorship or donations-for-access ever appear |
| CC BY-ND 4.0 | Yes, unmodified | Format-shift yes; sharing remixes/adaptations no | Attribution | Poor: looping edits, stems, layering and (if the game counts as a "moving image") synchronisation are arguably adaptations |

- Trimming/looping/layering: under BY and BY-SA this is permitted regardless of whether it counts as an adaptation; the only consequences are (a) "indicate if you modified" and (b) under SA, the edited file stays BY-SA. Under ND the question matters and is unsettled for games — CC's legal code speaks of synching with "a moving image" (written with film/video in mind); whether interactive game visuals qualify was not found addressed by CC. Conservative reading: avoid ND for music played over gameplay.
- A game repo that ships BY-SA audio as separate files alongside MIT/GPL code is, on CC's "collection" reasoning, a collection: the code licence need not become BY-SA. The repo's top-level LICENSE should therefore state it covers code only and point to per-asset licences. This is an inference from the FAQ's collection/database answers, not a statement CC makes about games specifically.
- CC's own statement that CC licences suit "separate artistic elements such as game art or music" supports the code-licence + asset-licence split.
- Because CC licences are irrevocable but a PD/CC claim by an uploader can simply be wrong, the main real-world risk is provenance (the uploader not owning the recording), not the licence text. Keep a dated record of the source page for each track.
- Version matters: for CC BY 3.0 and earlier, title is mandatory and there is no 30-day cure; always record the exact licence version.

### Gaps
- The CC0 legal code's fallback licence and its express non-waiver of patent/trademark and third-party (e.g. publicity) rights were not confirmed from a fetched page (the CC0 landing page fetched does not state them); check the CC0 1.0 legal code directly.
- No CC statement was found on whether a video game counts as "a moving image" for the sync rule, or on whether seamless-loop editing of an ND track is an adaptation.
- GitHub's own Terms of Service / Pages usage limits (file size, repo size, bandwidth, DMCA takedown process) were not researched in this pass.
- BY-NC-SA and BY-NC-ND were only covered at the summary level.

## 2. Composition vs sound recording (US and EU): why a centuries-old chant can be public domain while a recent recording is not; terms of protection for sound recordings

### Takeaway
A musical work and a recording of it are separate objects of protection: the chant melody can be long out of copyright while a modern recording carries its own rights (US sound-recording copyright; EU performers' and phonogram producers' related rights), so only recordings that are themselves expired or explicitly released (CC0/CC BY etc.) are safe. US: pre-1972 recordings are protected under a federal scheme for 95 years from publication plus a transition period (pre-1923 recordings became free at end of 2021; all remaining pre-1972 recordings by 15 Feb 2067); EU: 50 years from fixation, extended to 70 years from first lawful publication/communication.

### Cited Findings

**United States**
- "Sound recordings and musical compositions are considered two separate works for copyright purposes. Even though a sound recording is a derivative work of the underlying musical composition, a copyright in a sound recording is not the same as, or a substitute for, copyright in the underlying musical composition." — [US Copyright Office, Circular 56A](https://www.copyright.gov/circs/circ56a.pdf)
- Composition = "Music (melody, rhythm, and/or harmony expressed in a system of musical notation) and accompanying words (lyrics)", authors "Composers, Lyricists, Songwriters"; sound recording = "Fixation of a series of sounds (e.g., a particular performance)", authors "Performers, Producers, Sound Engineers" — [US Copyright Office, Circular 56A](https://www.copyright.gov/circs/circ56a.pdf)
- "the composition 'Respect' and a recording of Aretha Franklin singing 'Respect' are two distinct works." — [US Copyright Office, Circular 56A](https://www.copyright.gov/circs/circ56a.pdf)
- Sound-recording owners have the reproduction, derivative-work and distribution rights; public performance "Only by means of a digital audio transmission" — [US Copyright Office, Circular 56A](https://www.copyright.gov/circs/circ56a.pdf)
- General US terms: works created on or after 1 Jan 1978 last "for the author's life plus an additional 70 years"; for works made for hire and anonymous/pseudonymous works "95 years from first publication or 120 years from creation, whichever is shorter" — [US Copyright Office, Circular 15A](https://www.copyright.gov/circs/circ15a.pdf)
- Pre-1978 published works: maximum total term 95 years; "all works published in the United States before January 1, 1931, are in the public domain" (statement as printed in the current circular) — [US Copyright Office, Circular 15A](https://www.copyright.gov/circs/circ15a.pdf)
- Pre-1972 sound recordings (Music Modernization Act, Title II): protected for "95 years after the year of first publication of the recording" plus a transition period: "For recordings first published before 1923, the additional time period ends on December 31, 2021."; "For recordings first published between 1923-1946, the additional time period is 5 years after the general 95-year term."; "For recordings first published between 1947-1956, the additional time period is 15 years after the general 95-year term."; for "all remaining recordings first fixed prior to February 15, 1972, the additional transition period shall end on February 15, 2067." — [US Copyright Office, Pre-1972 Sound Recordings](https://www.copyright.gov/music-modernization/pre1972-soundrecordings/)

**European Union**
- Authors: protection "shall run for the life of the author and for 70 years after his death" — [Directive 2006/116/EC, Art. 1(1)](https://www.legislation.gov.uk/eudr/2006/116/body)
- "The term of protection of a musical composition with words shall expire 70 years after the death of the last" [surviving of lyricist/composer] — [Directive 2006/116/EC, Art. 1(7), as amended](https://www.legislation.gov.uk/eudr/2006/116/body)
- "The rights of performers shall expire 50 years after the date of the performance."; "The rights of producers of phonograms shall expire 50 years after the fixation is made." — extended, for performances fixed in a phonogram and for phonograms lawfully published or communicated to the public within that period, to 70 years from the first such publication/communication — [Directive 2006/116/EC, Art. 3(1)-(2), as amended](https://www.legislation.gov.uk/eudr/2006/116/body); [Directive 2011/77/EU](https://eur-lex.europa.eu/eli/dir/2011/77/oj/eng)
- Directive 2011/77/EU raised the term for performers and phonogram producers from 50 to 70 years; Member States had to transpose by 1 November 2013; it applies to recordings still protected on that date and to later ones — [Directive 2011/77/EU](https://eur-lex.europa.eu/eli/dir/2011/77/oj/eng); [European Parliament OEIL summary](https://oeil.europarl.europa.eu/oeil/en/document-summary?id=1170444)
- Terms "shall be calculated from the first day of January of the year following the event" — [Directive 2006/116/EC, Art. 8](https://www.legislation.gov.uk/eudr/2006/116/body)
- CC's explanation of neighbouring rights: "if someone writes a song, someone else may perform the song, and another may produce the recording of the song." — [CC FAQ, "What are neighboring rights?"](https://creativecommons.org/faq/)

### Inferences
- Layered-rights checklist for any chant recording: (1) melody/composition — medieval, public domain; (2) text — Latin liturgical text ancient, but modern translations are separately protected (see section 3); (3) the edition/arrangement sung from — may carry rights if it adds original material (harmonisation, organ accompaniment, new arrangement); (4) the performance and (5) the phonogram/sound recording — almost always the binding constraint for anything recorded in the last ~70-100 years.
- US arithmetic from the Copyright Office formula (not printed as calendar dates on the page): recordings first published 1923-1946 are protected 100 years, so recordings published in 1925 entered the US public domain on 1 Jan 2026 and 1926 recordings follow on 1 Jan 2027; recordings published 1947-1956 are protected 110 years (1947 → end of 2057). In practice, as of late 2026 only recordings published through 1925 are public domain in the US by expiry.
- US recordings fixed on or after 15 Feb 1972 are ordinary federal copyright works, so the Circular 15A terms apply (life + 70, or 95/120 for works made for hire) — none have expired by 2026.
- EU arithmetic: because of the 2013 cut-off, recordings published in 1962 or earlier (50-year term already expired before 1 Nov 2013) are generally out of related-rights protection in the EU; recordings published from 1963 onward get 70 years (1963 → protected until end of 2033). This is the commonly drawn consequence of the transposition rule; national transitional rules may differ.
- Consequently "the chant is public domain" never by itself clears a recording. Safe sources are (a) recordings expressly released under CC0/CC BY/BY-SA by the performers/producer, (b) one's own recording or synthesis of a public-domain melody, or (c) recordings old enough to be expired in both US and EU (roughly pre-1926 publication in 2026) — which will be low fidelity.
- A PDM label on a modern recording of an old chant is frequently a mislabel (uploader reasoning from the composition's age). Treat PDM on recent recordings as unverified unless the uploader is the performer/producer and effectively dedicating their own rights.

### Gaps
- The verbatim amended text of Art. 3 (including the "use it or lose it" clause) could not be retrieved from EUR-Lex (page rendered empty to the fetch tool); the wording above comes from the legislation.gov.uk copy and search-result summaries.
- UK post-Brexit, and other non-EU jurisdictions (Canada, etc.), were not researched.
- Circular 15A's statement about the post-1972 status of sound recordings specifically was not located on the two pages read; the application of general terms to post-1972 recordings is stated here as inference.
- No authoritative source was fetched for the precise EU public-domain cut-off year for older recordings (the 1962/1963 boundary is inferred).

## 3. What liturgical-text and chant-edition rights add (Solesmes editions, modern translations)

### Takeaway
The medieval melodies and Latin texts are public domain, but modern layers can carry rights: 20th-century editions (Solesmes restorations and rhythmic signs — a contested claim), EU-optional rights in critical/scientific editions (up to 30 years) and in first publications of previously unpublished works (25 years), and modern vernacular translations of liturgical texts (e.g. ICEL), which are actively copyrighted and generally not cleared for online posting. For a game, a recording sung in Latin from an old (pre-1930s) edition has the fewest extra layers.

### Cited Findings
- EU: Member States *may* protect "critical and scientific publications of works which have come into the public domain"; "The maximum term of protection of such rights shall be 30 years from the time" of first lawful publication — [Directive 2006/116/EC, Art. 5](https://www.legislation.gov.uk/eudr/2006/116/body)
- EU: whoever first lawfully publishes a previously unpublished work after copyright expiry gets protection equivalent to the author's economic rights: "The term of protection of such rights shall be 25 years from the time when the work was first lawfully published" — [Directive 2006/116/EC, Art. 4](https://www.legislation.gov.uk/eudr/2006/116/body)
- The Gregorio project (open-source chant engraving; community guidance, not a legal authority) states that Solesmes scores published in books dated before 1945 are an example of scores now in the public domain, that ancient melodies are public domain but that modifying/adapting them can create new rights for the adapter in France, and that Solesmes "tolerates" reproduction for local Mass booklets that are not spread widely — [Gregorio Project, Legal issues with Gregorian chant](https://gregorio-project.github.io/legalissues.html)
- The same page notes that in some countries (like France) an author cannot renounce their rights, so a public-domain dedication in the Anglo-American sense is not possible there — [Gregorio Project, Legal issues](https://gregorio-project.github.io/legalissues.html)
- Solesmes rhythmic signs: a claim attributed to Solesmes' licensee reads "While the pitches of Latin chant belong to the tradition, the interpretation with various rhythmic marks by the monks of Solesmes or by others is under their copyright."; a 2006 report says the US Copyright Office found no renewal for the Liber Usualis and Graduale Romanum, "which thereby places the books in the public domain", while noting this "does not affect any new material in books published by Solesmes" — [New Liturgical Movement, "Free at last" (2006)](https://newliturgicalmovement.org/2006/10/free-at-last.html?m=0) (blog; secondary, non-authoritative)
- Counter-view: the Solesmes rhythmic signs "cannot be copyrighted because American law doesn't allow people to copyright generic shapes like commas and horizontal lines" — [Corpus Christi Watershed](https://www.ccwatershed.org/2020/01/07/jmo-copy-inviolable-st-jean-de-lalande-library-of-rare-books) (advocacy blog; non-authoritative; exact post attribution from search snippet, not independently fetched)
- Modern English liturgical translations: "All ICEL translations, original texts, and musical settings are copyrighted and remain the property of ICEL. Permission must be sought from ICEL for the reproduction, whatever the means" — [ICEL Publication Policies](https://icelweb.org/PubPolicy.PDF) (via search snippet; document may be dated)
- USCCB guidance (US-specific, approved June 2025 per its page title) is reported as stating that permission is typically not granted to post liturgical texts online, with exceptions for livestreams/digital worship aids — [USCCB, Guidelines for the Publication of Liturgical Books](https://www.usccb.org/committees/divine-worship/policies/guidelines-for-the-publication-of-liturgical-books) (via search snippet; not fetched in full)

### Inferences
- A sound recording embeds whatever edition and text was sung. If the choir sang from a modern critical/restored edition or a copyrighted harmonisation/accompaniment, the recording's CC licence from the performers cannot clear rights they do not own. Unaccompanied Latin chant from the Vatican Edition (1908 Graduale / 1912 Antiphonale) or pre-1945 Solesmes books carries the least risk; the melodic content of those editions is by now past life+70/publication-based terms in most cases, but this was not confirmed from a primary legal source.
- The Solesmes rhythmic-sign dispute concerns printed notation. An audio recording does not reproduce the printed signs, so the dispute is at most marginally relevant to shipping audio; it becomes relevant only if the game displays score images/gabc transcriptions.
- Sung vernacular texts (English Mass ordinary, modern psalm translations such as Grail/NAB) add a live copyright layer administered by ICEL / bishops' conferences / publishers, with royalty and permission regimes aimed at publishers; a hobby game should avoid recordings of these unless the recording's licensor demonstrably had the text rights. Latin texts of the Vulgate/Missal tradition avoid this layer.
- Display of on-screen lyrics/translations in the game is a separate reproduction of the text: use the Latin, or a public-domain translation (e.g. Douay-Rheims, pre-1931), or one's own translation.
- Newly composed "chant-style" works (20th/21st-century compositions, neo-Gregorian propers, modern hymn tunes) are ordinary copyrighted compositions — age of style is not age of work.

### Gaps
- No primary legal source (statute, court decision, Copyright Office ruling) was found on the copyright status of Solesmes rhythmic signs or of the Solesmes melodic restorations; everything located is community/blog commentary and conflicts on the point. Report as contested.
- Which EU Member States have actually implemented the optional Art. 5 critical-edition right (e.g. Germany's 25-year scientific-edition right, Italy's 20-year right) was not verified from primary sources.
- Status of the 1974 Graduale Romanum, Graduale Triplex (1979), Graduale Novum (2011) and other recent restorations was not researched; assume protected editorial matter may exist.
- ICEL's current (2026) policy on recordings and web use was not fetched directly; the USCCB copyright-permissions page URL tried returned 404.

## 4. Audio formats and bitrates for web game music in 2026 (Opus/WebM, Ogg Vorbis, MP3, AAC; Safari/iOS), file sizes per minute, and autoplay constraints

### Takeaway
MP3 and AAC-in-MP4 play everywhere; Opus is the most efficient codec and is now reported as supported in Safari/iOS 18.4+ (including Ogg containers), but Safari's Ogg/Opus support is recent and has had bugs, so ship Opus (or Vorbis) with an MP3 or AAC fallback. Music cannot start until the user interacts: every major browser blocks audible playback and leaves an AudioContext suspended until a user gesture, so start/resume audio inside a click/tap/key handler ("Click to begin").

### Cited Findings

**Codecs (MDN audio codec guide)**
- Bit-rate ranges: AAC arbitrary up to 512 kbps; MP3 (MPEG-1) 32-320 kbps; Opus 6-510 kbps; Vorbis about 45-500 kbps — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- MDN's recommended minimum for good-quality stereo: AAC 96 kbps at 48 kHz; Opus 96 kbps at 48 kHz; MP3 128 kbps at 48 kHz; Vorbis 192 kbps at 48 kHz ("typically accomplished by setting the quality level to 6 to 8") — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- Containers: Opus in Ogg, WebM, MPEG-TS, MP4; Vorbis in Ogg, WebM; AAC in MP4, ADTS, 3GP — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- "Opus is a good all-around audio codec for use in your web applications, and can be used for any audio tasks you have in mind." Opus latency 5-66.5 ms vs "at least 100 ms" for MP3 and Vorbis — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- "Generally, Vorbis is more efficient in terms of size and bit rate than MP3 at similar quality levels." — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- "AAC in an MP4 container is supported by all major browsers, which makes this a great choice."; "MP3 (MPEG-1 Audio Layer III) is supported by all major browsers."; "AAC is likely your best choice if you can only support one audio format." — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- Licensing: MP3 "Patent-free in the EU as of 2012; patent-free in the United States as of April 16, 2017; now free to use."; AAC: "For streaming or distributing AAC-encoded content: no license required; developers of codecs are required to obtain a patent license"; Opus, Vorbis, FLAC: fully open — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)
- Multiple formats via `<source>` avoid most compatibility exceptions — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs)

**Safari / iOS support (sources conflict — report as such)**
- MDN's codec guide still says: "Safari supports Opus in the `<audio>` element only when packaged in a CAF file, and only on macOS High Sierra (10.13) or iOS 11", and lists Vorbis in Safari as "No" — [MDN, Web audio codec guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs); contradicted by the newer data below.
- caniuse (Opus): Safari on iOS full support from 18.4 onward, partial 11-18.3; desktop Safari listed as partial from 11 through current (including 18.4+); global usage 97.39% (93.32% full + 4.07% partial) — [caniuse.com/opus](https://caniuse.com/opus)
- caniuse (Ogg Vorbis): Safari 18.4+ and iOS Safari 18.4+ listed as supported — [caniuse.com/vorbis](https://caniuse.com/vorbis) (from search-result summary of the page)
- Independent testing reported Safari 18.4's Ogg Opus support as still incomplete/buggy — [Frequal, "Ogg Opus still not working in Safari 18.4"](https://frequal.com/java/OggOpusStillNotWorkingInSafari18_4.html); a WebKit bug filed against Safari 18.5 (May 2025) reports incorrect media time for 48 kHz Opus in Ogg while the same stream in WebM plays correctly — [WebKit bug 293310](https://bugs.webkit.org/show_bug.cgi?id=293310); a later comment (Oct 2025) on an older bug says Ogg playback appears fixed in iOS 26 — [WebKit bug 176650](https://bugs.webkit.org/show_bug.cgi?id=176650) (all three via search summary, not fetched in full)
- Older bug history: Safari 16 could not play WebM Opus from a blob URL — [WebKit bug 245428](https://bugs.webkit.org/show_bug.cgi?id=245428)

**Autoplay**
- Media is allowed to autoplay only if at least one holds: "The audio is muted or its volume is set to 0"; "The user has interacted with the site (by clicking, tapping, pressing keys, etc.)"; the site has been allowlisted (automatically via engagement, or manually); or the `autoplay` Permissions Policy grants it to an iframe — [MDN, Autoplay guide for media and Web Audio APIs](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- Web Audio: starting a source node "outside the context of handling a user input event is subject to autoplay rules." — [MDN, Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- "`play()` returns a `Promise` which is resolved once the media successfully begins to play, and is rejected when playback fails to begin (such as if autoplay is denied)"; a `NotAllowedError` means autoplay was denied and "we should present a user interface to let the user manually start playback." — [MDN, Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- `navigator.getAutoplayPolicy("mediaelement")` returns `allowed` / `allowed-muted` / `disallowed` (MDN shows it as a feature-detect; availability varies) — [MDN, Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- Chrome: "Muted autoplay is always allowed."; autoplay with sound is allowed if the user has interacted with the domain, the Media Engagement Index threshold is crossed (desktop only), or the site is installed/added to home screen. Since Chrome 71 the policy applies to Web Audio: an `AudioContext` created before a user gesture starts "suspended" and must be `resume()`d after a gesture — [Chrome for Developers, Autoplay policy in Chrome](https://developer.chrome.com/blog/autoplay)
- Safari: by default blocks "media elements with sound from auto-playing by default on most websites"; "Websites should assume any use of <video> or <audio> requires a user gesture click to play."; "Auto-play restrictions are granted on a per-element basis."; users can set per-site policy, including disabling all autoplay — [WebKit blog, Auto-Play Policy Changes for macOS](https://webkit.org/blog/7734/auto-play-policy-changes-for-macos/)
- Firefox: preference `media.autoplay.block-webaudio` — audio contexts only play once there has been sticky activation — [MDN, Autoplay guide](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay)
- MDN best practice: "Create or resume context from inside a user gesture."; a context created outside one has state `suspended` "and it will need to be started after user interaction." — [MDN, Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- "If your website or application contains sound, you should allow the user control over it" (mute/volume controls) — [MDN, Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)

### Inferences
- File size per minute is arithmetic (kbps x 60 / 8 = kB): 64 kbps ≈ 0.48 MB/min; 96 kbps ≈ 0.72 MB/min; 128 kbps ≈ 0.96 MB/min; 160 kbps ≈ 1.2 MB/min; 192 kbps ≈ 1.44 MB/min; 256 kbps ≈ 1.92 MB/min. So a 3-minute stereo loop is roughly 2.2 MB as Opus at MDN's 96 kbps minimum, 2.9 MB as MP3 at 128 kbps, or 4.3 MB as Vorbis at 192 kbps.
- Monophonic chant and sparse ambient material compress well; Opus at 64-96 kbps (or mono at 48-64 kbps for solo voice) is likely transparent enough for background game music, but this is a listening-test judgement, not a sourced figure.
- Recommended delivery for 2026: primary `music.opus`/`.ogg` (Opus) or `.webm` (Opus) at ~96 kbps, fallback `music.mp3` at 128-160 kbps VBR or `music.m4a` (AAC-LC) at 96-128 kbps. Select at runtime with `canPlayType('audio/ogg; codecs="opus"')` or `<source>` ordering. Given the documented Safari Ogg/Opus teething problems (and older iOS versions < 18.4 still in use), serving MP3/AAC to Safari or simply shipping MP3/AAC only is the low-risk choice for a small hobby project; the size penalty versus Opus is ~30-50% at these bitrates.
- For seamless loops, MP3 is the worst choice because encoder delay/padding adds silence at both ends; Ogg Vorbis/Opus and (with gapless metadata handled by the decoder) AAC loop more cleanly, and decoding into an AudioBuffer with explicit `loopStart`/`loopEnd` sidesteps residual padding. This is well-known practice but was not confirmed from a primary source in this pass.
- Autoplay design pattern: show a title/"tap to begin" screen; in that handler create or `resume()` the AudioContext and start music; also handle `play()` rejection; provide a persistent mute toggle and remember it (localStorage). On iOS, also expect audio to be suspended when the tab is backgrounded (handle `visibilitychange`/`statechange`).
- MDN's codec guide is stale on Safari (still describes the CAF-only Opus situation); prefer caniuse and WebKit release notes for Safari facts.

### Gaps
- The Safari 18.4 release notes (the primary source for "Ogg Opus/Vorbis added") were not fetched; the claim rests on caniuse and a proposed MDN compatibility note seen in search results. Why caniuse marks desktop Safari "partial" but iOS "full" for Opus was not explained on the page fetched.
- No primary-source listening-test data (e.g. Xiph/HydrogenAudio) on transparent bitrates was collected; MDN's minimums are the only sourced figures.
- MP3 gapless/encoder-padding behaviour in browsers and iOS silent-switch / background-audio behaviour were not sourced.
- GitHub Pages limits (per-file, site size, monthly bandwidth) were not fetched; verify on docs.github.com before committing large audio. Git LFS interaction with Pages was not researched.

## 5. Adaptive game music in the Web Audio API: crossfading layers by state, seamless looping, HTMLAudioElement streaming vs decoded AudioBuffers, memory cost

### Takeaway
Two loading models exist: streaming through an `<audio>` element (optionally routed into the graph via `MediaElementAudioSourceNode`) — low memory, starts quickly, but imprecise timing/looping — versus fetching and `decodeAudioData()` into an `AudioBuffer` — sample-accurate scheduling and looping via `AudioBufferSourceNode`, but the whole track sits in RAM as 32-bit float PCM (about 21-23 MB per stereo minute). Adaptive music is built from one GainNode per layer with scheduled `AudioParam` ramps for crossfades; synchronised stems need buffers started at the same context time.

### Cited Findings
- "Both are legitimate ways of working, however, it's more common to use the former [media element] when you are working with full-length tracks, and the latter [buffer] when working with shorter, more sample-like tracks." — [MDN, Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- "Media elements have streaming support out of the box. The audio will start playing when the browser determines it can load the rest of the file before playing finishes." — [MDN, Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- "You will, however, have more control if you use a buffer node. You have to request the file and wait for it to load... but then you have access to the data directly, which means more precision, and more precise manipulation." — [MDN, Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- AudioBuffer memory format: "non-interleaved IEEE754 32-bit linear PCM with a nominal range between -1 and +1, that is, a 32-bit floating point buffer"; "If the AudioBuffer has multiple channels, they are stored in separate buffers." — [MDN, AudioBuffer](https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer)
- "Objects of these types are designed to hold small audio snippets, typically less than 45 s. For longer sounds, objects implementing the MediaElementAudioSourceNode are more suitable." — [MDN, AudioBuffer](https://developer.mozilla.org/en-US/docs/Web/API/AudioBuffer)
- `decodeAudioData`: "The decoded AudioBuffer is resampled to the AudioContext's sampling rate"; "This method only works on complete file data, not fragments of audio file data."; returns a Promise fulfilling with the decoded data — [MDN, BaseAudioContext.decodeAudioData()](https://developer.mozilla.org/en-US/docs/Web/API/BaseAudioContext/decodeAudioData)
- "An AudioBufferSourceNode can only be played once; after each call to start(), you have to create a new node if you want to play the same sound again. Fortunately, these nodes are very inexpensive to create, and the actual AudioBuffers can be reused for multiple plays of the sound." — [MDN, AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode)
- Looping: `loop` — "indicating if the audio asset must be replayed when the end of the AudioBuffer is reached"; `loopStart` — "the time, in seconds, at which playback of the AudioBuffer must begin when loop is true"; `loopEnd` — "the time, in seconds, at which playback of the AudioBuffer stops and loops back to the time indicated by loopStart" (default 0) — [MDN, AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode)
- The buffer source is "especially useful for playing back audio which has particularly stringent timing accuracy requirements, such as for sounds that must match a specific rhythm and can be kept in memory rather than being played from disk or the network."; for accurately timed audio that must be streamed, "use an AudioWorkletNode to implement its playback." — [MDN, AudioBufferSourceNode](https://developer.mozilla.org/en-US/docs/Web/API/AudioBufferSourceNode)
- Parameter automation: `gainNode.gain.value = 0.5` sets directly; `gainNode.gain.setValueAtTime(1, audioCtx.currentTime + 2)` schedules; scheduled methods "will take precedence over" direct property setting; "if your website or application requires timing and scheduling, it's best to stick with the AudioParam methods for setting values." — [MDN, Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)
- Libraries MDN names: howler.js ("a good choice", cross-browser, "a useful subset of functionality"), tone.js ("advanced scheduling capabilities, synths, and effects"), and `standardized-audio-context` for cross-browser consistency — [MDN, Web Audio API best practices](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API/Best_practices)

### Inferences
- Memory cost of decoded audio (arithmetic from the 32-bit float format): bytes = sampleRate x channels x 4 x seconds. Stereo at 48 kHz ≈ 23.0 MB/min; stereo at 44.1 kHz ≈ 21.2 MB/min; mono halves these. A 3-minute stereo track ≈ 64-69 MB; four synchronised 3-minute stereo stems ≈ 255-275 MB — too much for low-end mobile (iOS Safari tabs are killed under memory pressure). Because `decodeAudioData` resamples to the context rate, a 44.1 kHz file on a 48 kHz context costs the 48 kHz figure. The compressed file size (≈0.7-1.4 MB/min) is not the RAM cost.
- Mitigations: keep loops short (30-90 s) and layer them; use mono for chant/drone stems (pan in the graph); decode lazily per scene and drop references so buffers can be garbage-collected; or stream long linear pieces through `<audio>` and reserve buffers for short loops/stingers.
- Standard adaptive patterns (design synthesis; consistent with the cited API behaviour):
  1. *Vertical layering (stems)*: decode N stems of identical length; create one `AudioBufferSourceNode` + `GainNode` per stem; `start(t0)` all at the same `audioCtx.currentTime + small offset` with `loop = true`; change game state by ramping gains (`setValueAtTime(current, now)` then `linearRampToValueAtTime(target, now + fade)`, or `setTargetAtTime` for exponential approach). Layers stay phase-locked because they share the context clock.
  2. *Horizontal crossfade between tracks*: two "decks", each with its own GainNode; fade one out while fading the other in over 1-4 s. For perceptually constant loudness with uncorrelated material use equal-power curves (gain = cos/sin of position, e.g. via `setValueCurveAtTime`); linear crossfades dip about 3 dB at the midpoint.
  3. *Seamless looping*: use `AudioBufferSourceNode.loop = true` with `loopStart`/`loopEnd` set to exact sample-aligned points (supports an intro section followed by a looping body in one buffer). `<audio loop>` typically produces an audible gap at the wrap point, especially with MP3 padding, so it suits ambient beds where a gap or a tail-crossfade is acceptable; a gapless alternative with media elements is two overlapping elements crossfaded near the end.
  4. *Hybrid*: `<audio>` element (`preload="none"`/`"metadata"`) → `createMediaElementSource()` → GainNode for long streamed pieces, so they still share the master gain/mute and can be crossfaded, while short loops and SFX use buffers.
  5. *Master bus*: route everything through one master GainNode (mute/volume, fade on pause/visibility change), optionally a DynamicsCompressorNode.
- Chant is rhythmically free, so beat-synchronised transitions matter less than for metric music; long equal-power crossfades (2-5 s) between unsynchronised layers (drone bed, chant phrase, bells) are musically natural and allow the cheaper streaming approach.
- Media elements routed through `createMediaElementSource` require same-origin or CORS-enabled audio; files served from the same GitHub Pages origin satisfy this.
- `fetch()` + `decodeAudioData` needs the whole file before any sound, so first-interaction latency = download + decode; show a loading state or start a streamed element first and swap to buffers once decoded.

### Gaps
- No primary source was fetched for: equal-power crossfade maths, `<audio loop>` gap behaviour, iOS Safari per-tab memory ceilings, or decode time per minute on mobile; these are stated as inferences from general practice.
- Newer streaming-decode options (WebCodecs `AudioDecoder`, AudioWorklet ring-buffer players) and their 2026 Safari support were not researched.
- The `MediaElementAudioSourceNode` MDN page itself (CORS note) was not fetched.

## 6. How a CREDITS file for third-party audio should be structured

### Takeaway
There is no single mandated format, but CC's legal code and attribution guidance dictate the fields: for every track list Title, Author/creator (as they asked to be credited), Source URL, Licence name + version + URL, any copyright notice supplied, and a statement of changes; publish it both in the repo and somewhere a player can reach it (an in-game Credits screen or a linked web page).

### Cited Findings
- Required retained elements under CC BY 4.0: creator identification "and any others designated to receive attribution", "a copyright notice", a notice referring to the licence, a notice referring to the warranty disclaimer, "a URI or hyperlink to the Licensed Material to the extent reasonably practicable", an indication of modification, and the licence text or link — [CC BY 4.0 legal code, s.3(a)(1)](https://creativecommons.org/licenses/by/4.0/legalcode.en)
- These may be satisfied "in any reasonable manner based on the medium, means, and context" — [CC BY 4.0 legal code, s.3(a)(2)](https://creativecommons.org/licenses/by/4.0/legalcode.en); the FAQ adds that attribution may be satisfied "by providing a link" to a resource containing the required information — [CC FAQ](https://creativecommons.org/faq/)
- TASL: Title, Author, Source (URL where the work resides), Licence (named and linked) — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)
- For audio/video and offline media, "consider publishing a web page with attribution information"; for music, "We recommend providing attribution information in writing." — [CC Wiki, Recommended practices for attribution](https://wiki.creativecommons.org/wiki/Recommended_practices_for_attribution)
- "You must also indicate if you have modified the work—for example, if you have taken an excerpt" — [CC FAQ](https://creativecommons.org/faq/)
- CC0: "No attribution required (unless the user chooses to give it)" — [CC, CC0](https://creativecommons.org/public-domain/cc0/)
- A collection's licence "does not change the license applicable to the original material" — so per-asset licences must be stated separately from the repo licence — [CC FAQ](https://creativecommons.org/faq/)

### Inferences
- Suggested layout (synthesis from the sourced requirements):
  - `LICENSE` — code licence, with a sentence that it covers source code only and that audio in `assets/audio/` is licensed per `CREDITS.md`.
  - `CREDITS.md` (or `assets/audio/CREDITS.md`) — one entry per shipped file.
  - `LICENSES/` — optional copies of licence texts (CC-BY-4.0.txt, CC-BY-SA-4.0.txt, CC0-1.0.txt); a URL to the licence is sufficient under s.3(a)(1)(C), local copies are belt-and-braces.
  - In-game "Credits" screen/link rendering the same data, since players of the Pages build never see the repo.
- Suggested per-track entry:

  ```
  ### <Title of track / chant>
  - File(s): assets/audio/<name>.opus, <name>.mp3
  - Performer / creator: <name exactly as requested>  (c) notice if supplied: "<...>"
  - Underlying work: <e.g. Gregorian chant, anonymous, 10th c. — public domain>; text: Latin (public domain)
  - Source: <URL of the page the file was downloaded from>  (retrieved YYYY-MM-DD)
  - Licence: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
  - Changes: trimmed to 0:00-1:42, loop points added, normalised, re-encoded to Opus 96 kbps / MP3 160 kbps
  - Notes: <e.g. licensor's requested attribution wording; edited file remains CC BY-SA 4.0>
  ```

- Record separately the composition layer and the recording layer (section 2), and the retrieval date plus an archived copy/screenshot of the source page showing the licence — evidence of the grant if the uploader later changes or removes it (CC licences are irrevocable, but proof is the reuser's problem).
- Credit CC0/public-domain items too: not required, but it documents provenance and makes later audits possible. Mark PDM items with the basis for the PD claim (e.g. "recording published 1924; US PD since 2025").
- For BY-SA tracks, state explicitly that the modified audio files in the repo are offered under BY-SA 4.0. For BY-NC tracks (if any), flag them so they can be removed before any commercialisation.
- Keep a machine-readable twin (e.g. `credits.json`) to drive the in-game credits screen from the same data, avoiding drift between repo and game.

### Gaps
- No authoritative standard for a "CREDITS" file exists in the sources consulted; the REUSE specification (SPDX-based per-file licensing, `LICENSES/` directory convention) is a likely relevant convention but was not fetched or verified in this pass.
- Whether a link to the repo's CREDITS.md from the game page alone is "reasonable" attribution in every jurisdiction is a judgement call; CC's guidance supports link-based attribution but an in-game credits screen is the safer practice.
