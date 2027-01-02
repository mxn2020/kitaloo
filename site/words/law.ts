import type { Language } from "../store";

interface Part {
  id: string;
  title: string;
  text: readonly string[];
}
interface Law {
  legal: {
    title: string;
    lead: string;
    name: string;
    address: string;
    register: string;
    vat: string;
    mail: string;
    write: string;
    issues: string;
    parts: readonly Part[];
  };
  privacy: { title: string; lead: string; parts: readonly Part[] };
}
/** Only what can be read in the code of this site. Who is responsible stands in `site/company.ts`. */
export const LAW: Readonly<Record<Language, Law>> = {
  en: {
    legal: {
      title: "Company details and terms",
      lead: "Who is behind this website, and under which terms you use the kit.",
      name: "Company",
      address: "Address",
      register: "Register and number",
      vat: "VAT number",
      mail: "Mail address",
      write: "Questions about the kit",
      issues: "On GitHub, under Issues",
      parts: [
        {
          id: "licence",
          title: "Licence of the kit",
          text: [
            "Kitaloo is under the MIT licence. You may use, change and sell it as part of your own work, also in paid apps. The licence text has to stay with copies of the source.",
            "It costs nothing, and it comes as it is, without a guarantee. What exactly holds is in the licence text.",
          ],
        },
        {
          id: "others",
          title: "Work of others",
          text: [
            "Keyboard and screen reader behaviour of many parts comes from Base UI (MIT). The fonts on this website are under the SIL Open Font License and are not part of the package.",
          ],
        },
      ],
    },
    privacy: {
      title: "Privacy",
      lead: "No account, no cookies of ours, no visitor counting, no advertising.",
      parts: [
        {
          id: "device",
          title: "What stays on your device",
          text: [
            "Your choice of look, language, light or dark, letter size and movement is kept in the storage of your browser, so that it is there next time. The examples keep drafts and the last commands there too. None of it is sent to us. You delete it by clearing the data of this website in your browser.",
          ],
        },
        {
          id: "links",
          title: "Links with a look",
          text: [
            "A link to your own look carries the look behind the # sign. Browsers do not send that part to a server; only people who have the link can see it.",
          ],
        },
        {
          id: "server",
          title: "What the server sees",
          text: [
            "This website is delivered by Cloudflare. Like every server it sees your internet address, the page you ask for and the kind of browser, in order to send the page and to fend off attacks. We do not store this ourselves.",
          ],
        },
        {
          id: "assistant",
          title: "The address for assistants",
          text: [
            "Questions of an assistant to /mcp are answered and not stored. No AI runs behind it. What your assistant does with the answer is a matter between you and its maker.",
          ],
        },
        {
          id: "github",
          title: "GitHub",
          text: [
            "The source, the package and the place for questions are on GitHub. There the rules of GitHub hold.",
          ],
        },
        {
          id: "apps",
          title: "Apps made with the kit",
          text: [
            "The kit itself sends nothing anywhere. What an app made with it keeps is up to that app.",
          ],
        },
      ],
    },
  },
  de: {
    legal: {
      title: "Impressum und Bedingungen",
      lead: "Wer hinter dieser Website steht, und unter welchen Bedingungen Sie den Baukasten nutzen.",
      name: "Unternehmen",
      address: "Anschrift",
      register: "Register und Nummer",
      vat: "Umsatzsteuer-Identifikationsnummer",
      mail: "E-Mail-Adresse",
      write: "Fragen zum Baukasten",
      issues: "Auf GitHub, unter Issues",
      parts: [
        {
          id: "licence",
          title: "Lizenz des Baukastens",
          text: [
            "Kitaloo steht unter der MIT-Lizenz. Sie dürfen es nutzen, ändern und als Teil Ihrer eigenen Arbeit verkaufen, auch in bezahlten Apps. Bei Kopien des Quelltextes muss der Lizenztext dabeibleiben.",
            "Es kostet nichts und kommt so, wie es ist, ohne Gewähr. Was genau gilt, steht im Lizenztext.",
          ],
        },
        {
          id: "others",
          title: "Arbeit anderer",
          text: [
            "Das Verhalten vieler Bauteile bei Tastatur und Bildschirmleser kommt von Base UI (MIT). Die Schriften auf dieser Website stehen unter der SIL Open Font License und sind nicht Teil des Pakets.",
          ],
        },
      ],
    },
    privacy: {
      title: "Datenschutz",
      lead: "Kein Konto, keine eigenen Cookies, keine Besucherzählung, keine Werbung.",
      parts: [
        {
          id: "device",
          title: "Was auf Ihrem Gerät bleibt",
          text: [
            "Ihre Wahl von Aussehen, Sprache, hell oder dunkel, Schriftgröße und Bewegung liegt im Speicher Ihres Browsers, damit sie beim nächsten Mal noch da ist. Auch die Beispiele merken sich dort Entwürfe und zuletzt benutzte Befehle. Nichts davon wird an uns gesendet. Sie löschen es, indem Sie im Browser die Daten dieser Website löschen.",
          ],
        },
        {
          id: "links",
          title: "Links mit einem Aussehen",
          text: [
            "Ein Link zu Ihrem eigenen Aussehen trägt es hinter dem Zeichen #. Diesen Teil senden Browser nicht an Server; sehen kann ihn nur, wer den Link hat.",
          ],
        },
        {
          id: "server",
          title: "Was der Server sieht",
          text: [
            "Diese Website wird von Cloudflare ausgeliefert. Wie jeder Server sieht er Ihre Internetadresse, die gewünschte Seite und die Art des Browsers, um die Seite zu senden und Angriffe abzuwehren. Wir selbst speichern das nicht.",
          ],
        },
        {
          id: "assistant",
          title: "Die Adresse für Assistenten",
          text: [
            "Fragen eines Assistenten an /mcp werden beantwortet und nicht gespeichert. Dahinter läuft keine KI. Was Ihr Assistent mit der Antwort macht, ist Sache zwischen Ihnen und seinem Hersteller.",
          ],
        },
        {
          id: "github",
          title: "GitHub",
          text: [
            "Quelltext, Paket und der Ort für Fragen liegen auf GitHub. Dort gelten die Regeln von GitHub.",
          ],
        },
        {
          id: "apps",
          title: "Apps aus dem Baukasten",
          text: [
            "Der Baukasten selbst sendet nichts irgendwohin. Was eine damit gebaute App speichert, bestimmt diese App.",
          ],
        },
      ],
    },
  },
  nl: {
    legal: {
      title: "Bedrijfsgegevens en voorwaarden",
      lead: "Wie achter deze website zit, en onder welke voorwaarden je de bouwdoos gebruikt.",
      name: "Bedrijf",
      address: "Adres",
      register: "Register en nummer",
      vat: "Btw-nummer",
      mail: "E-mailadres",
      write: "Vragen over de bouwdoos",
      issues: "Op GitHub, onder Issues",
      parts: [
        {
          id: "licence",
          title: "Licentie van de bouwdoos",
          text: [
            "Kitaloo valt onder de MIT-licentie. Je mag het gebruiken, veranderen en verkopen als deel van je eigen werk, ook in betaalde apps. Bij kopieën van de broncode moet de licentietekst blijven staan.",
            "Het kost niets en komt zoals het is, zonder garantie. Wat precies geldt, staat in de licentietekst.",
          ],
        },
        {
          id: "others",
          title: "Werk van anderen",
          text: [
            "Het gedrag van veel onderdelen bij toetsenbord en schermlezer komt van Base UI (MIT). De lettertypen op deze website vallen onder de SIL Open Font License en horen niet bij het pakket.",
          ],
        },
      ],
    },
    privacy: {
      title: "Privacy",
      lead: "Geen account, geen eigen cookies, geen bezoekers tellen, geen reclame.",
      parts: [
        {
          id: "device",
          title: "Wat op je apparaat blijft",
          text: [
            "Je keuze voor uiterlijk, taal, licht of donker, lettergrootte en beweging staat in de opslag van je browser, zodat die er de volgende keer nog is. Ook de voorbeelden bewaren daar concepten en de laatst gebruikte opdrachten. Niets daarvan gaat naar ons. Je wist het door in je browser de gegevens van deze website te wissen.",
          ],
        },
        {
          id: "links",
          title: "Links met een uiterlijk",
          text: [
            "Een link naar je eigen uiterlijk draagt dat achter het teken #. Dat deel sturen browsers niet naar een server; alleen wie de link heeft kan het zien.",
          ],
        },
        {
          id: "server",
          title: "Wat de server ziet",
          text: [
            "Deze website wordt geleverd door Cloudflare. Zoals elke server ziet die je internetadres, de gevraagde pagina en het soort browser, om de pagina te sturen en aanvallen af te weren. Zelf slaan we dat niet op.",
          ],
        },
        {
          id: "assistant",
          title: "Het adres voor assistenten",
          text: [
            "Vragen van een assistent aan /mcp worden beantwoord en niet bewaard. Er draait geen AI achter. Wat je assistent met het antwoord doet, is een zaak tussen jou en de maker ervan.",
          ],
        },
        {
          id: "github",
          title: "GitHub",
          text: [
            "De broncode, het pakket en de plek voor vragen staan op GitHub. Daar gelden de regels van GitHub.",
          ],
        },
        {
          id: "apps",
          title: "Apps gemaakt met de bouwdoos",
          text: [
            "De bouwdoos zelf stuurt nergens iets heen. Wat een app die ermee gemaakt is bewaart, bepaalt die app.",
          ],
        },
      ],
    },
  },
};
