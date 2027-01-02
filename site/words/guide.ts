import type { Language } from "../store";

interface Step {
  id: string;
  title: string;
  text: string;
}
/** The guide; the code beside each step is in `show/guide-code.ts`. */
export const GUIDE: Readonly<
  Record<Language, { title: string; lead: string; steps: readonly Step[] }>
> = {
  en: {
    title: "Guide",
    lead: "From nothing to a page in your own look, in the order you will need it.",
    steps: [
      {
        id: "install",
        title: "Install it",
        text: "A new app with Vite, then one file with the built package. Nothing is built on your side, and your lock file keeps its checksum. The last line is the typeface of this example; take any you like.",
      },
      {
        id: "brand",
        title: "Your look from what you have",
        text: "The colour of your brand, the name of your typeface, and calm or loud. Everything else is worked out from these three, for light and for dark. What comes back is a plain theme that you can change further.",
      },
      {
        id: "start",
        title: "Put it in",
        text: "Two files of the new app get these contents. One Kit goes around everything; each part brings its own CSS along, and nothing else is loaded. index.css of the template is left out on purpose: its rules would be stronger than the kit.",
      },
      {
        id: "theme",
        title: "Every value yourself",
        text: "Only the main colour and the ground are needed. The engine works out the rest, for light and for dark, and moves every colour until writing on it can be read. For apps that do not use React for the theme, themeCss writes it as a CSS file.",
      },
      {
        id: "layers",
        title: "Your CSS wins",
        text: "Everything of the kit lies in cascade layers. Any rule of yours outside a layer is stronger, without !important. That also holds for a reset: put yours into a layer before the kit, or it takes the padding off every button.",
      },
      {
        id: "values",
        title: "Plain values",
        text: "onChange gives you the value, never an event. Give value and hold it yourself, or start and let the part hold it. What goes wrong is told with error, in words under the field.",
      },
      {
        id: "form",
        title: "Forms",
        text: "useForm keeps values, mistakes and a draft; bind hands all of it to a field. Mistakes show when somebody tries to save, not while typing, and the first wrong one gets the focus.",
      },
      {
        id: "question",
        title: "Ask first",
        text: "confirm and ask wait for an answer like the windows of the browser, but look like your app. The focus starts on the safe button, Escape means no, and with onDo the window stays until the work is done.",
      },
      {
        id: "adapter",
        title: "Screens and your server",
        text: "Sign-in, account and plans hold every state and call functions you write. They know nothing about your server. startAfresh is required: when another person signs in, whatever the page still holds of the last one has to go.",
      },
      {
        id: "router",
        title: "Your router, your addresses",
        text: "Give Kit your navigate function, and every link inside goes through your router, also the links that parts write themselves. The filters of a list can stand in the address, so that it can be sent to somebody.",
      },
      {
        id: "server",
        title: "Pages from a server",
        text: "Here with Next.js. The look is worked out on the server, and the parts say themselves that they also need the browser. displayScript belongs into the head: it puts light or dark and the size of letters on the page before anything is drawn.",
      },
      {
        id: "weight",
        title: "What it weighs",
        text: "You pay for what you take. These numbers are measured at the finished package at each change: packed with gzip, without React itself.",
      },
      {
        id: "words",
        title: "Languages",
        text: "English is built in. German, Dutch, French, Spanish, Italian, Portuguese and Arabic come along. Each word can be replaced. Dates and numbers follow the language, and the layout also runs from right to left.",
      },
      {
        id: "ai",
        title: "For an AI",
        text: "Give your assistant the address of llms.txt. It lists every unit with one sentence; the JSON of a unit holds its props, pieces, variables and a full example.",
      },
    ],
  },
  de: {
    title: "Anleitung",
    lead: "Vom leeren Ordner zur Seite im eigenen Aussehen, in der Reihenfolge, in der Sie es brauchen.",
    steps: [
      {
        id: "install",
        title: "Installieren",
        text: "Eine neue App mit Vite, dann eine Datei mit dem fertigen Paket. Bei Ihnen wird nichts gebaut, und Ihre Lock-Datei behält die Prüfsumme. Die letzte Zeile ist die Schrift dieses Beispiels; nehmen Sie eine, die Ihnen gefällt.",
      },
      {
        id: "brand",
        title: "Ihr Aussehen aus dem, was Sie haben",
        text: "Die Farbe Ihrer Marke, der Name Ihrer Schrift und ruhig (calm) oder laut (loud). Aus diesen dreien wird alles andere berechnet, hell und dunkel. Heraus kommt eine gewöhnliche Gestaltungsdatei, die Sie weiter ändern können.",
      },
      {
        id: "start",
        title: "Einbauen",
        text: "Zwei Dateien der neuen App bekommen diesen Inhalt. Um alles kommt ein Kit; jedes Bauteil bringt sein CSS mit, und sonst wird nichts geladen. index.css der Vorlage fehlt mit Absicht: Ihre Regeln wären stärker als der Baukasten.",
      },
      {
        id: "theme",
        title: "Jeden Wert selbst",
        text: "Nötig sind nur Hauptfarbe und Untergrund. Den Rest berechnet der Baukasten, hell und dunkel, und verschiebt jede Farbe so weit, bis Schrift darauf lesbar ist. Für Apps, die das Aussehen nicht über React setzen, schreibt themeCss eine CSS-Datei.",
      },
      {
        id: "layers",
        title: "Ihr CSS geht vor",
        text: "Alles aus dem Baukasten liegt in CSS-Ebenen. Jede Ihrer Regeln außerhalb einer Ebene ist stärker, ohne !important. Das gilt auch für ein Reset: Legen Sie es in eine Ebene vor dem Baukasten, sonst nimmt es jedem Knopf den Innenabstand.",
      },
      {
        id: "values",
        title: "Schlichte Werte",
        text: "onChange liefert den Wert, nie ein Ereignis. Mit value halten Sie ihn selbst, mit start hält ihn das Bauteil. Was nicht stimmt, sagt error in Worten unter dem Feld.",
      },
      {
        id: "form",
        title: "Formulare",
        text: "useForm hält Werte, Fehler und einen Entwurf; bind reicht alles an ein Feld weiter. Fehler erscheinen beim Versuch zu speichern, nicht beim Tippen, und das erste falsche Feld bekommt den Fokus.",
      },
      {
        id: "question",
        title: "Erst fragen",
        text: "confirm und ask warten auf eine Antwort wie die Fenster des Browsers, sehen aber aus wie Ihre App. Der Fokus liegt zuerst auf dem sicheren Knopf, Escape heißt nein, und mit onDo bleibt das Fenster, bis die Arbeit getan ist.",
      },
      {
        id: "adapter",
        title: "Seiten und Ihr Server",
        text: "Anmeldung, Konto und Tarife kennen alle Zustände und rufen Funktionen auf, die Sie schreiben. Von Ihrem Server wissen sie nichts. startAfresh ist Pflicht: Meldet sich eine andere Person an, muss alles verschwinden, was die Seite noch von der vorigen weiß.",
      },
      {
        id: "router",
        title: "Ihr Router, Ihre Adressen",
        text: "Geben Sie dem Kit Ihre Funktion zum Seitenwechsel, und jeder Link darin geht durch Ihren Router, auch die Links, die Bauteile selbst schreiben. Die Filter einer Liste können in der Adresse stehen, damit man sie jemandem schicken kann.",
      },
      {
        id: "server",
        title: "Seiten vom Server",
        text: "Hier mit Next.js. Das Aussehen wird auf dem Server berechnet, und die Bauteile sagen selbst, dass sie auch den Browser brauchen. displayScript gehört in den head: Es setzt hell oder dunkel und die Schriftgröße, bevor etwas gezeichnet wird.",
      },
      {
        id: "weight",
        title: "Was es wiegt",
        text: "Sie zahlen nur, was Sie nehmen. Diese Zahlen werden bei jeder Änderung am fertigen Paket gemessen: mit gzip gepackt, ohne React selbst.",
      },
      {
        id: "words",
        title: "Sprachen",
        text: "Englisch ist eingebaut. Deutsch, Niederländisch, Französisch, Spanisch, Italienisch, Portugiesisch und Arabisch liegen bei. Jedes Wort lässt sich ersetzen. Daten und Zahlen folgen der Sprache, und alles läuft auch von rechts nach links.",
      },
      {
        id: "ai",
        title: "Für eine KI",
        text: "Geben Sie Ihrem Assistenten die Adresse von llms.txt. Dort steht jedes Bauteil mit einem Satz; seine JSON-Datei enthält Eigenschaften, Stücke, Variablen und ein ganzes Beispiel.",
      },
    ],
  },
  nl: {
    title: "Uitleg",
    lead: "Van niets naar een pagina met je eigen uiterlijk, in de volgorde waarin je het nodig hebt.",
    steps: [
      {
        id: "install",
        title: "Installeren",
        text: "Een nieuwe app met Vite, dan één bestand met het gebouwde pakket. Bij jou hoeft niets gebouwd te worden, en je lockbestand bewaart de controlesom. De laatste regel is het lettertype van dit voorbeeld; neem er een dat je mooi vindt.",
      },
      {
        id: "brand",
        title: "Je uiterlijk uit wat je al hebt",
        text: "De kleur van je merk, de naam van je lettertype, en rustig (calm) of luid (loud). Uit deze drie wordt al het andere berekend, voor licht en donker. Wat je terugkrijgt is een gewoon thema dat je verder kunt veranderen.",
      },
      {
        id: "start",
        title: "Inbouwen",
        text: "Twee bestanden van de nieuwe app krijgen deze inhoud. Om alles komt één Kit; elk onderdeel brengt zijn eigen CSS mee en verder wordt er niets geladen. index.css van het sjabloon ontbreekt met opzet: die regels zouden sterker zijn dan de bouwdoos.",
      },
      {
        id: "theme",
        title: "Elke waarde zelf",
        text: "Alleen de hoofdkleur en de ondergrond zijn nodig. De rest wordt berekend, voor licht en donker, en elke kleur schuift op tot tekst erop leesbaar is. Voor apps die het thema niet via React zetten, schrijft themeCss een CSS-bestand.",
      },
      {
        id: "layers",
        title: "Jouw CSS gaat voor",
        text: "Alles uit de bouwdoos ligt in CSS-lagen. Elke regel van jou buiten een laag is sterker, zonder !important. Dat geldt ook voor een reset: zet die in een laag vóór de bouwdoos, anders verliest elke knop zijn binnenruimte.",
      },
      {
        id: "values",
        title: "Gewone waarden",
        text: "onChange geeft de waarde, nooit een event. Met value houd je hem zelf bij, met start doet het onderdeel dat. Wat niet klopt, zegt error in woorden onder het veld.",
      },
      {
        id: "form",
        title: "Formulieren",
        text: "useForm bewaart waarden, fouten en een concept; bind geeft alles door aan een veld. Fouten verschijnen als iemand probeert op te slaan, niet tijdens het typen, en het eerste foute veld krijgt de focus.",
      },
      {
        id: "question",
        title: "Eerst vragen",
        text: "confirm en ask wachten op een antwoord zoals de vensters van de browser, maar zien eruit als je app. De focus begint op de veilige knop, Escape betekent nee, en met onDo blijft het venster tot het werk klaar is.",
      },
      {
        id: "adapter",
        title: "Schermen en je server",
        text: "Inloggen, account en abonnementen kennen alle toestanden en roepen functies aan die jij schrijft. Van je server weten ze niets. startAfresh is verplicht: als iemand anders inlogt, moet alles weg wat de pagina nog van de vorige weet.",
      },
      {
        id: "router",
        title: "Jouw router, jouw adressen",
        text: "Geef Kit je eigen functie om van pagina te wisselen, en elke link erin gaat via je router, ook de links die onderdelen zelf schrijven. De filters van een lijst kunnen in het adres staan, zodat je hem naar iemand kunt sturen.",
      },
      {
        id: "server",
        title: "Pagina’s van een server",
        text: "Hier met Next.js. Het uiterlijk wordt op de server berekend, en de onderdelen zeggen zelf dat ze ook de browser nodig hebben. displayScript hoort in de head: het zet licht of donker en de lettergrootte voordat er iets wordt getekend.",
      },
      {
        id: "weight",
        title: "Wat het weegt",
        text: "Je betaalt alleen voor wat je neemt. Deze getallen worden bij elke wijziging aan het kant-en-klare pakket gemeten: ingepakt met gzip, zonder React zelf.",
      },
      {
        id: "words",
        title: "Talen",
        text: "Engels is ingebouwd. Duits, Nederlands, Frans, Spaans, Italiaans, Portugees en Arabisch zitten erbij. Elk woord is te vervangen. Datums en getallen volgen de taal, en alles werkt ook van rechts naar links.",
      },
      {
        id: "ai",
        title: "Voor een AI",
        text: "Geef je assistent het adres van llms.txt. Daar staat elk onderdeel met één zin; het JSON-bestand van een onderdeel bevat props, stukjes, variabelen en een volledig voorbeeld.",
      },
    ],
  },
};
