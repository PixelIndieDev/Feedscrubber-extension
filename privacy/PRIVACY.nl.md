# Privacybeleid van Feedscrubber

Dit is een vertaling van het Engelse privacybeleid ([PRIVACY.md](../PRIVACY.md)). Als de twee van elkaar verschillen, geldt de Engelse versie.

Van kracht vanaf 2026-12-18.

Feedscrubber verbergt video's en nummers van AI-kanalen op YouTube en YouTube Music met een openbare blokkeerlijst in de GitHub-repository. De extensie gebruikt die blokkeerlijst alleen voor haar eigen werking. Ze stuurt geen zoekopdrachten, video's, nummers, abonnementen enz. naar de ontwikkelaar of naar derden. De enige uitzondering is het optionele delen van je handmatige toevoegingen (standaard uit, zie hieronder). De gegevens blijven op je apparaat en worden uit het geheugen verwijderd wanneer ze niet meer nodig zijn.

## Wat de extensie leest

Ze leest alleen gegevens op www.youtube.com, m.youtube.com en music.youtube.com. Op die sites leest ze de gegevens die YouTube voor de pagina stuurt (video-ID's, kanaal-ID's, kanaalnamen en de feedbackopties van elk item) om te bepalen welke items verborgen worden. Ze leest ook de abonnementen van je YouTube-account, zodat kanalen waarop je bent geabonneerd niet worden geblokkeerd.

Als de automatische AI-herkenning aan staat (standaard), leest ze ook de titel van elke video, Short en elk nummer en, voor de video die je opent, het eigen AI-label van YouTube ("Hoe dit is gemaakt"). Op je apparaat controleert ze die op het AI-label van YouTube of op duidelijke tekenen, zoals "AI gegenereerd" of "#aiart" in de titel, of "AI" in de kanaalnaam samen met "#ai" of de naam van een AI-tool. Hiervan wordt niets verstuurd. Een gevonden kanaal wordt meteen verborgen en, als "De gevonden kanalen blokkeren met Feedscrubber" aan staat (standaard), opgeslagen zoals een handmatige toevoeging. Je kunt beide uitzetten in het menu van de extensie.

Ze werkt alleen in privévensters (incognito) als je dat toestaat in de extensie-instellingen van je browser. In een privévenster verbergt ze dezelfde video's en nummers en slaat ze die over, maar niets uit dat venster wordt opgeslagen: er wordt geen feedback in de wachtrij gezet of verstuurd, de abonnementen die ze daar leest blijven alleen in het geheugen tot het tabblad wordt gesloten, en de optie "Dit kanaal blokkeren met Feedscrubber" wordt niet getoond. Ze leest alleen de gegevens die al zijn opgeslagen (modus, blokkeerlijst, handmatige toevoegingen en abonnementen). De automatische AI-herkenning verbergt daar ook wat ze vindt, maar die kanalen worden alleen voor dat tabblad in het geheugen bewaard en nooit opgeslagen of gedeeld.

## Wat ze opslaat, en waar

Gegevens worden alleen opgeslagen in de extensieopslag van je browser (op je apparaat).
Dit zijn de opgeslagen gegevens:
- de gekozen modus
- de gedownloade blokkeerlijst
- per YouTube-account de kanaal-ID's van je abonnementen en een korte hash van elke kanaalnaam, onder een accountsleutel die een eenrichtingshash is van de interne account-ID van YouTube (de ID zelf wordt niet opgeslagen)
- een wachtrij met feedback die nog verstuurd moet worden (verzoeken 'Niet geïnteresseerd' en 'Kanaal niet aanbevelen')
- je handmatige toevoegingen: de kanaal-ID en de kanaalnaam (of @gebruikersnaam) van elk kanaal dat je hebt geblokkeerd met "Dit kanaal blokkeren met Feedscrubber" in het menu van YouTube of YouTube Music, wanneer je het hebt toegevoegd, of het nu op de blokkeerlijst staat en wanneer het is gedeeld (als je delen hebt aangezet)
- als je delen hebt aangezet, het tijdstip waarop het delen voor het laatst is geprobeerd
- de instellingen in het menu van de extensie (feedback, automatische AI-herkenning, het blokkeren van wat die vindt, delen)
- kanalen die de automatische AI-herkenning vond, als "De gevonden kanalen blokkeren met Feedscrubber" aan staat: de kanaal-ID en naam, wanneer het gevonden is, of het nu op de blokkeerlijst staat en wanneer het gedeeld is (als je delen hebt aangezet)
- de kanaal-ID's van kanalen die je uit je geblokkeerde kanalen hebt verwijderd en wanneer, zodat de automatische AI-herkenning ze nooit meer toevoegt

## Netwerkverzoeken
### Blokkeerlijst
Gedownload uit de openbare GitHub-repository.

### YouTube (in je ingelogde sessie)
Deze extensie leest je abonnementen om ervoor te zorgen dat ze geen kanalen blokkeert waarop je bent geabonneerd. Op YouTube Music verwijdert ze geblokkeerde nummers uit je wachtrij met het eigen verzoek van YouTube om een nummer uit de wachtrij te verwijderen. Als je feedback aanzet in het menu van de extensie (standaard uit), stuurt ze ook de eigen feedbackverzoeken van YouTube "Niet geïnteresseerd" en "Kanaal niet aanbevelen" voor geblokkeerde items die deze opties hebben. Deze verzoeken gaan alleen naar YouTube en bevatten alleen wat de eigen knoppen van YouTube versturen (de video of het kanaal en de feedbackcode van YouTube daarvoor), precies alsof je die menuopties zelf had gebruikt.

### Handmatige toevoegingen delen (optioneel, standaard uit)
Als je "Mijn geblokkeerde kanalen delen met Feedscrubber" aanzet in het menu van de extensie, stuurt de extensie de kanaal-ID's van je nieuwe handmatige toevoegingen die niet op de door de extensie gedownloade blokkeerlijst staan naar de server van Feedscrubber (een Cloudflare Worker): direct nadat je de schakelaar aanzet en daarna ongeveer één keer per dag, hoogstens één keer per 22 uur en hoogstens 1024 per verzoek. Elke kanaal-ID wordt verstuurd totdat de server bevestigt dat hij die heeft ontvangen, en daarna nooit meer. Verder wordt er niets verstuurd: geen kanaalnamen, geen account, geen abonnementen, geen browsegeschiedenis en geen cookies. Je browser voegt het adres van de extensie toe aan het verzoek (in Firefox bevat dat een willekeurige ID van je installatie). De server gebruikt dat alleen om te controleren of het verzoek van de extensie komt en slaat het niet op. In Firefox vraagt de schakelaar eerst de gegevenstoestemming van Firefox voor websiteactiviteit ("website activity"), die je op elk moment kunt intrekken in de instellingen van de add-on. Kanalen die de automatische AI-herkenning vond en die met "De gevonden kanalen blokkeren met Feedscrubber" zijn opgeslagen, worden op dezelfde manier gedeeld.

Zoals elke webserver ziet de server je IP-adres terwijl hij het verzoek beantwoordt. Hij slaat het niet op. Om spam te beperken bewaart hij alleen een eenrichtingshash van de dag en je IP-adres samen, met het aantal verzoeken van vandaag. Die hash is niet naar jou te herleiden, verandert elke dag en wordt na 2 dagen verwijderd. Alleen de kanaal-ID's worden opgeslagen, zonder aantallen of datums. Eén keer per dag voegt de server de nieuwe kanaal-ID's (alleen de ID's) toe aan een bestand in een privé GitHub-repository die alleen de ontwikkelaar kan lezen, en verwijdert ze daarna van de server. De kanaalcontrole van de ontwikkelaar bekijkt die kanalen daarna net als elk ander kanaal. Een gedeeld kanaal wordt alleen aan de openbare blokkeerlijst toegevoegd als uit die controle blijkt dat het een AI-kanaal is.

Als je de schakelaar uitzet, stopt het delen meteen. Kanaal-ID's die al gedeeld zijn, kunnen niet worden teruggenomen.

## Wat ze niet doet

- Ze gebruikt geen analysediensten
- Ze bevat geen advertenties
- Ze volgt gebruikers niet
- Je hoeft geen account aan te maken om haar te laten werken
- Ze verkoopt of deelt geen gegevens (de enige gegevens die je apparaat kunnen verlaten, zijn de kanaal-ID's van het hierboven beschreven optionele delen van handmatige toevoegingen)
- Ze bevat geen code die van buitenaf wordt geladen (remote code)

Afgezien van het optionele delen van handmatige toevoegingen wordt er niets naar de ontwikkelaar of naar derden gestuurd.

## Wijzigingen
2026-11-29 - eerste versie
2026-12-10 - handmatige toevoegingen en het optionele delen ervan
2026-12-16 - privévensters (er wordt niets uit opgeslagen), vertalingen van dit beleid
2026-12-18 - automatische AI-herkenning op je apparaat, de kanalen die ze vindt worden opgeslagen en kunnen worden gedeeld zoals handmatige toevoegingen
