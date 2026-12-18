# Datenschutzerklärung von Feedscrubber

Dies ist eine Übersetzung der englischen Datenschutzerklärung ([PRIVACY.md](../PRIVACY.md)). Wenn beide voneinander abweichen, gilt die englische Fassung.

Gültig ab 2026-12-18.

Feedscrubber blendet Videos und Songs von KI-Kanälen auf YouTube und YouTube Music mithilfe einer öffentlichen Sperrliste aus, die im GitHub-Repository liegt. Die Erweiterung nutzt diese Sperrliste nur für ihre eigene Funktion. Sie sendet keine Suchanfragen, Videos, Songs, Abos usw. an den Entwickler oder an Dritte. Die einzige Ausnahme ist das optionale Teilen deiner manuellen Ergänzungen (standardmäßig aus, siehe unten). Die Daten bleiben auf deinem Gerät und werden aus dem Speicher entfernt, sobald sie nicht mehr benötigt werden.

## Was die Erweiterung liest

Sie liest nur Daten auf www.youtube.com, m.youtube.com und music.youtube.com. Auf diesen Websites liest sie die Daten, die YouTube für die Seite sendet (Video-IDs, Kanal-IDs, Kanalnamen und die Feedback-Optionen jedes Elements), um zu entscheiden, welche Elemente ausgeblendet werden. Sie liest auch die Abos deines YouTube-Kontos, damit Kanäle, die du abonniert hast, nicht blockiert werden.

Wenn die automatische KI-Erkennung an ist (Standard), liest sie außerdem den Titel jedes Videos, Shorts und Songs und, für das Video, das du öffnest, YouTubes eigenes KI-Label. Auf deinem Gerät prüft sie diese auf YouTubes KI-Label oder auf klare Zeichen, etwa „KI generiert“ oder „#aiart“ im Titel, oder „KI“ im Kanalnamen zusammen mit „#ai“ oder dem Namen eines KI-Tools. Davon wird nichts gesendet. Ein gefundener Kanal wird sofort ausgeblendet und, wenn „Gefundene Kanäle mit Feedscrubber blockieren“ an ist (Standard), wie eine manuelle Ergänzung gespeichert. Du kannst beides im Menü der Erweiterung ausschalten.

In privaten Fenstern (Inkognito) läuft sie nur, wenn du das in den Erweiterungseinstellungen deines Browsers erlaubst. In einem privaten Fenster blendet sie dieselben Videos und Songs aus und überspringt sie, aber aus diesem Fenster wird nichts gespeichert: Es wird kein Feedback in die Warteschlange gestellt oder gesendet, die Abos, die sie dort liest, bleiben nur im Arbeitsspeicher, bis der Tab geschlossen wird, und die Option „Diesen Kanal mit Feedscrubber blockieren“ wird nicht angezeigt. Sie liest nur die Daten, die bereits gespeichert sind (Modus, Sperrliste, manuelle Ergänzungen und Abos). Die automatische KI-Erkennung blendet dort auch aus, was sie findet, aber diese Kanäle werden nur für diesen Tab im Speicher gehalten und nie gespeichert oder geteilt.

## Was sie speichert und wo

Daten werden nur im Erweiterungsspeicher deines Browsers (auf deinem Gerät) gespeichert.
Gespeichert werden folgende Daten:
- der gewählte Modus
- die heruntergeladene Sperrliste
- pro YouTube-Konto die Kanal-IDs deiner Abos und ein kurzer Hash jedes Kanalnamens, unter einem Kontoschlüssel, der ein Einweg-Hash der internen Konto-ID von YouTube ist (die ID selbst wird nicht gespeichert)
- eine Warteschlange mit noch zu sendendem Feedback (Anfragen „Kein Interesse“ und „Kanal nicht empfehlen“)
- deine manuellen Ergänzungen: die Kanal-ID und der Kanalname (oder @Nutzername) jedes Kanals, den du mit „Diesen Kanal mit Feedscrubber blockieren“ im Menü von YouTube oder YouTube Music blockiert hast, wann du ihn hinzugefügt hast, ob er inzwischen auf der Sperrliste steht und wann er geteilt wurde (falls du das Teilen eingeschaltet hast)
- falls du das Teilen eingeschaltet hast, der Zeitpunkt des letzten Teilungsversuchs
- die Einstellungen im Menü der Erweiterung (Feedback, automatische KI-Erkennung, Blockieren des Gefundenen, Teilen)
- Kanäle, die die automatische KI-Erkennung gefunden hat, wenn „Gefundene Kanäle mit Feedscrubber blockieren“ an ist: die Kanal-ID und der Name, wann er gefunden wurde, ob er jetzt auf der Sperrliste steht und wann er geteilt wurde (wenn du das Teilen eingeschaltet hast)
- die Kanal-IDs der Kanäle, die du aus deinen blockierten Kanälen entfernt hast, und wann, damit die automatische KI-Erkennung sie nie wieder hinzufügt

## Netzwerkanfragen
### Sperrliste
Wird aus dem öffentlichen GitHub-Repository heruntergeladen.

### YouTube (in deiner angemeldeten Sitzung)
Diese Erweiterung liest deine Abos, damit sie keine Kanäle blockiert, die du abonniert hast. Auf YouTube Music entfernt sie blockierte Titel mit YouTubes eigener Anfrage zum Entfernen aus der Warteschlange aus deiner Warteschlange. Wenn du im Menü der Erweiterung Feedback einschaltest (standardmäßig aus), sendet sie außerdem YouTubes eigene Feedback-Anfragen „Kein Interesse“ und „Kanal nicht empfehlen“ für blockierte Elemente, bei denen diese Optionen verfügbar sind. Diese Anfragen gehen nur an YouTube und enthalten nur das, was YouTubes eigene Schaltflächen senden (das Video oder den Kanal und YouTubes Feedback-Code dafür), genau so, als hättest du diese Menüoptionen selbst verwendet.

### Manuelle Ergänzungen teilen (optional, standardmäßig aus)
Wenn du im Menü der Erweiterung „Meine blockierten Kanäle mit Feedscrubber teilen“ einschaltest, sendet die Erweiterung die Kanal-IDs deiner neuen manuellen Ergänzungen, die nicht auf der von der Erweiterung heruntergeladenen Sperrliste stehen, an den Server von Feedscrubber (einen Cloudflare Worker): direkt nach dem Einschalten und danach etwa einmal am Tag, höchstens einmal alle 22 Stunden und höchstens 1024 pro Anfrage. Jede Kanal-ID wird gesendet, bis der Server den Empfang bestätigt, danach nie wieder. Sonst wird nichts gesendet: keine Kanalnamen, kein Konto, keine Abos, kein Browserverlauf und keine Cookies. Dein Browser fügt der Anfrage die Adresse der Erweiterung hinzu (in Firefox enthält sie eine zufällige ID deiner Installation). Der Server nutzt sie nur, um zu prüfen, ob die Anfrage von der Erweiterung kommt, und speichert sie nicht. In Firefox fragt der Schalter zuerst nach Firefox' Datenberechtigung für Website-Aktivitäten („website activity“), die du jederzeit in den Einstellungen des Add-ons widerrufen kannst. Kanäle, die die automatische KI-Erkennung gefunden hat und die mit „Gefundene Kanäle mit Feedscrubber blockieren“ gespeichert wurden, werden auf dieselbe Weise geteilt.

Wie jeder Webserver sieht der Server deine IP-Adresse, während er die Anfrage beantwortet. Er speichert sie nicht. Um Spam zu begrenzen, speichert er nur einen Einweg-Hash aus dem Tag und deiner IP-Adresse zusammen mit der Anzahl der heutigen Anfragen. Dieser Hash lässt sich nicht auf dich zurückführen, ändert sich jeden Tag und wird nach 2 Tagen gelöscht. Gespeichert werden nur die Kanal-IDs, ohne Anzahlen oder Daten. Einmal am Tag fügt der Server die neuen Kanal-IDs (nur die IDs) einer Datei in einem privaten GitHub-Repository hinzu, das nur der Entwickler lesen kann, und löscht sie danach vom Server. Die Kanalprüfung des Entwicklers sieht sich diese Kanäle dann wie jeden anderen Kanal an. Ein geteilter Kanal wird nur dann in die öffentliche Sperrliste aufgenommen, wenn diese Prüfung ergibt, dass es ein KI-Kanal ist.

Wenn du den Schalter ausschaltest, endet das Teilen sofort. Bereits geteilte Kanal-IDs können nicht zurückgenommen werden.

## Was sie nicht tut

- Sie nutzt keine Analysedienste
- Sie enthält keine Werbung
- Sie verfolgt keine Nutzer
- Sie benötigt kein Konto, um zu funktionieren
- Sie verkauft oder teilt keine Daten (die einzigen Daten, die dein Gerät verlassen können, sind die Kanal-IDs beim oben beschriebenen optionalen Teilen manueller Ergänzungen)
- Sie enthält keinen nachgeladenen Code (Remote Code)

Abgesehen vom optionalen Teilen manueller Ergänzungen wird nichts an den Entwickler oder an Dritte gesendet.

## Änderungen
2026-11-29 - erste Fassung
2026-12-10 - manuelle Ergänzungen und ihr optionales Teilen
2026-12-16 - private Fenster (aus ihnen wird nichts gespeichert), Übersetzungen dieser Erklärung
2026-12-18 - automatische KI-Erkennung auf deinem Gerät, die gefundenen Kanäle werden gespeichert und können wie manuelle Ergänzungen geteilt werden
