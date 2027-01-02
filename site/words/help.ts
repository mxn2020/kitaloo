import type { Language } from "../store";

interface Question {
  id: string;
  group: string;
  question: string;
  answer: string;
}
interface Help {
  title: string;
  lead: string;
  otherwise: string;
  ask: string;
  items: readonly Question[];
}
const IDS = [
  ["cost", 0],
  ["paid-apps", 0],
  ["npm", 0],
  ["react", 1],
  ["tailwind", 1],
  ["server", 1],
  ["weight", 1],
  ["look", 2],
  ["fonts", 2],
  ["language", 2],
  ["update", 3],
  ["fault", 3],
] as const;
/** The same questions in every language: the list above holds their addresses and groups. */
const make = (
  title: string,
  lead: string,
  otherwise: string,
  ask: string,
  groups: readonly [string, string, string, string],
  texts: readonly (readonly [question: string, answer: string])[],
): Help => ({
  title,
  lead,
  otherwise,
  ask,
  items: IDS.map(([id, group], i) => ({
    id,
    group: groups[group],
    question: texts[i]?.[0] ?? "",
    answer: texts[i]?.[1] ?? "",
  })),
});
export const HELP: Readonly<Record<Language, Help>> = {
  en: make(
    "Questions and answers",
    "What people want to know before they begin, and when they update.",
    "Nobody has asked that yet. Be the first:",
    "Ask on GitHub",
    ["Using it", "How it is built", "Look and language", "Later on"],
    [
      ["What does it cost?", "Nothing. Kitaloo is open source under the MIT licence."],
      [
        "May I use it in an app that costs money?",
        "Yes, also changed, and without naming us in your app. Only copies of the source have to keep the licence text.",
      ],
      [
        "Why is it not on npm?",
        "Names may still change until version 1.0. Until then each release has the built package as one file, and npm installs it from its address just as well.",
      ],
      [
        "Which versions of React and which browsers?",
        "React 19. Browsers from spring 2024 on, since menus and lists lie in the top layer of the browser (popover).",
      ],
      [
        "Do I need Tailwind, or does it get in the way?",
        "You do not need it, and both work side by side. The CSS of the kit lies in its own cascade layers, and any rule outside a layer wins over it.",
      ],
      [
        "Does it work with rendering on a server?",
        "The files that need a browser are marked with “use client”, and the parts read nothing from the browser while they are drawn. It is built for that, but this website itself is drawn in the browser.",
      ],
      [
        "How much does it add to my app?",
        "Only the parts you import. The page of each part says what it weighs alone, packed and without React.",
      ],
      [
        "Will my app look like all the others?",
        "Only if you leave everything as it is. Two colours change the whole kit, a theme chooses how parts are drawn, and every inner piece can be replaced.",
      ],
      [
        "Are the fonts included?",
        "No. A theme names a font and your app loads it. Without one, the font of the device is used.",
      ],
      [
        "Which languages do the parts speak?",
        "English is built in. German, Dutch, French, Spanish, Italian, Portuguese and Arabic come along, and the layout also runs from right to left. Any word can be replaced.",
      ],
      [
        "What happens when I update?",
        "The page with the changes says for each version what to do. A script compares all names with the last version, so that none goes missing by accident.",
      ],
      [
        "I found a fault. What now?",
        "Open an issue on GitHub with the name of the part and what you did. For a hole in security, first write only that you found one.",
      ],
    ],
  ),
  de: make(
    "Fragen und Antworten",
    "Was man vor dem Anfang wissen will, und später beim Aktualisieren.",
    "Das hat noch niemand gefragt. Machen Sie den Anfang:",
    "Auf GitHub fragen",
    ["Benutzen", "Wie es gebaut ist", "Aussehen und Sprache", "Später"],
    [
      ["Was kostet es?", "Nichts. Kitaloo ist quelloffen unter der MIT-Lizenz."],
      [
        "Darf ich es in einer App verwenden, die Geld kostet?",
        "Ja, auch verändert und ohne uns in der App zu nennen. Nur Kopien des Quelltextes müssen den Lizenztext behalten.",
      ],
      [
        "Warum ist es nicht auf npm?",
        "Bis Version 1.0 können sich Namen noch ändern. Bis dahin liegt bei jeder Veröffentlichung das fertige Paket als eine Datei, und npm installiert es von dieser Adresse genauso.",
      ],
      [
        "Welche Versionen von React und welche Browser?",
        "React 19. Browser ab Frühjahr 2024, weil Menüs und Listen in der obersten Ebene des Browsers liegen (popover).",
      ],
      [
        "Brauche ich Tailwind, oder stört es?",
        "Sie brauchen es nicht, und beides geht nebeneinander. Das CSS des Baukastens liegt in eigenen Ebenen, und jede Regel außerhalb einer Ebene geht vor.",
      ],
      [
        "Funktioniert es, wenn der Server die Seiten zeichnet?",
        "Dateien, die einen Browser brauchen, sind mit „use client“ gekennzeichnet, und beim Zeichnen lesen die Bauteile nichts aus dem Browser. Dafür ist es gebaut; diese Website selbst wird allerdings im Browser gezeichnet.",
      ],
      [
        "Wie viel kommt zu meiner App dazu?",
        "Nur die Bauteile, die Sie einbinden. Auf der Seite jedes Bauteils steht, was es allein wiegt, gepackt und ohne React.",
      ],
      [
        "Sieht meine App dann aus wie alle anderen?",
        "Nur wenn Sie alles lassen, wie es ist. Zwei Farben ändern den ganzen Baukasten, eine Gestaltungsdatei wählt, wie Bauteile gezeichnet sind, und jedes innere Stück lässt sich ersetzen.",
      ],
      [
        "Sind die Schriften dabei?",
        "Nein. Die Gestaltungsdatei nennt eine Schrift, und Ihre App lädt sie. Ohne Angabe gilt die Schrift des Geräts.",
      ],
      [
        "Welche Sprachen sprechen die Bauteile?",
        "Englisch ist eingebaut. Deutsch, Niederländisch, Französisch, Spanisch, Italienisch, Portugiesisch und Arabisch sind dabei, und die Anordnung läuft auch von rechts nach links. Jedes Wort lässt sich ersetzen.",
      ],
      [
        "Was passiert beim Aktualisieren?",
        "Die Seite mit den Änderungen sagt zu jeder Version, was zu tun ist. Ein Skript vergleicht alle Namen mit der vorigen Version, damit keiner aus Versehen verschwindet.",
      ],
      [
        "Ich habe einen Fehler gefunden. Was nun?",
        "Öffnen Sie auf GitHub ein Issue mit dem Namen des Bauteils und dem, was Sie getan haben. Bei einer Sicherheitslücke schreiben Sie zuerst nur, dass Sie eine gefunden haben.",
      ],
    ],
  ),
  nl: make(
    "Vragen en antwoorden",
    "Wat je wilt weten voordat je begint, en later bij het bijwerken.",
    "Dat heeft nog niemand gevraagd. Wees de eerste:",
    "Vraag het op GitHub",
    ["Gebruiken", "Hoe het gebouwd is", "Uiterlijk en taal", "Later"],
    [
      ["Wat kost het?", "Niets. Kitaloo is open source onder de MIT-licentie."],
      [
        "Mag ik het gebruiken in een app die geld kost?",
        "Ja, ook veranderd en zonder ons in je app te noemen. Alleen kopieën van de broncode moeten de licentietekst houden.",
      ],
      [
        "Waarom staat het niet op npm?",
        "Tot versie 1.0 kunnen namen nog veranderen. Tot die tijd zit bij elke uitgave het kant-en-klare pakket als één bestand, en npm installeert het net zo goed vanaf dat adres.",
      ],
      [
        "Welke versies van React en welke browsers?",
        "React 19. Browsers vanaf voorjaar 2024, omdat menu's en lijsten in de bovenste laag van de browser liggen (popover).",
      ],
      [
        "Heb ik Tailwind nodig, of zit het in de weg?",
        "Je hebt het niet nodig, en beide werken naast elkaar. De CSS van de bouwdoos ligt in eigen lagen, en elke regel buiten een laag wint.",
      ],
      [
        "Werkt het als de server de pagina's tekent?",
        "Bestanden die een browser nodig hebben zijn gemarkeerd met “use client”, en tijdens het tekenen lezen de onderdelen niets uit de browser. Daar is het voor gebouwd; deze website zelf wordt wel in de browser getekend.",
      ],
      [
        "Hoeveel komt er bij mijn app?",
        "Alleen de onderdelen die je importeert. Op de pagina van elk onderdeel staat wat het alleen weegt, ingepakt en zonder React.",
      ],
      [
        "Ziet mijn app er dan uit als alle andere?",
        "Alleen als je alles laat zoals het is. Twee kleuren veranderen de hele bouwdoos, een thema kiest hoe onderdelen getekend zijn, en elk stukje binnenin kun je vervangen.",
      ],
      [
        "Zitten de lettertypen erbij?",
        "Nee. Een thema noemt een lettertype en je app laadt het. Zonder keuze geldt het lettertype van het apparaat.",
      ],
      [
        "Welke talen spreken de onderdelen?",
        "Engels is ingebouwd. Duits, Nederlands, Frans, Spaans, Italiaans, Portugees en Arabisch zitten erbij, en de indeling loopt ook van rechts naar links. Elk woord kun je vervangen.",
      ],
      [
        "Wat gebeurt er als ik bijwerk?",
        "De pagina met de wijzigingen zegt per versie wat je moet doen. Een script vergelijkt alle namen met de vorige versie, zodat er geen per ongeluk verdwijnt.",
      ],
      [
        "Ik heb een fout gevonden. En nu?",
        "Open op GitHub een issue met de naam van het onderdeel en wat je deed. Schrijf bij een beveiligingslek eerst alleen dat je er een vond.",
      ],
    ],
  ),
};
