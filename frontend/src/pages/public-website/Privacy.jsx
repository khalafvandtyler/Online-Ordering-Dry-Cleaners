import "@/pages/public-website/PublicWebsite.css";
import LogoIcon from "@/components/logo/LogoIcon";
import { useState } from "react";

const content = {
  en: {
    nav: {
      home: "Home",
      contact: "Contact Us",
      login: "Login",
      register: "Register",
    },

    page: {
      eyebrow: "PRIVACY",

      title: (
        <>
          Your privacy
          <br />
          <em>matters to us.</em>
        </>
      ),

      intro:
        "This Privacy Policy explains how DC Cove collects, uses, and protects information when you use our website and services.",

      updated: "Last updated: September 5, 2026",

      sections: [
        {
          title: "1. Who We Are",
          paragraphs: [
            "DC Cove is a technology platform operated by PetaCove Inc. in the United States and Petapeak Inc. in Canada.",
            "For users and businesses located in the United States, PetaCove Inc. is the entity providing DC Cove services.",
            "For users and businesses located in Canada, Petapeak Inc. is the entity providing DC Cove services.",
            "In this Privacy Policy, the terms \"DC Cove,\" \"we,\" \"us,\" and \"our\" refer to the applicable entity providing the services to you.",
          ],
        },

        {
          title: "2. Information We Collect",
          paragraphs: [
            "When you use DC Cove, we may collect information that you provide directly to us, such as your name, business name, email address, phone number, business address, account information, and other information needed to provide our services.",
            "We may also collect information automatically when you use our website, including your IP address, browser type, device information, pages visited, and general usage information.",
          ],
        },

        {
          title: "3. How We Use Your Information",
          paragraphs: [
            "We use the information we collect to provide, operate, maintain, and improve DC Cove and its services.",
            "This may include creating and managing your account, processing orders, communicating with you, providing customer support, improving our platform, preventing fraud or abuse, and complying with applicable legal requirements.",
          ],
        },

        {
          title: "4. Information Sharing",
          paragraphs: [
            "We do not sell your personal information.",
            "We may share information with service providers and technology partners who help us operate DC Cove, process payments, provide pickup and delivery services, host our systems, or provide other services on our behalf.",
            "We may also disclose information when required by law or when reasonably necessary to protect the rights, safety, and security of DC Cove, our users, or others.",
          ],
        },

        {
          title: "5. Third-Party Services",
          paragraphs: [
            "DC Cove may integrate with third-party services, including delivery providers such as Uber. Your use of those services may also be subject to their respective privacy policies and terms.",
            "We encourage you to review the privacy practices of third-party services before using them.",
          ],
        },

        {
          title: "6. Cookies and Similar Technologies",
          paragraphs: [
            "We may use cookies and similar technologies to keep you signed in, remember preferences, understand how our website is used, and improve your experience.",
            "You can adjust your browser settings to control cookies. Some features of the website may not function properly if certain cookies are disabled.",
          ],
        },

        {
          title: "7. Data Security",
          paragraphs: [
            "We take reasonable administrative, technical, and organizational measures to protect information against unauthorized access, loss, misuse, alteration, or disclosure.",
            "However, no internet transmission or electronic storage system can be guaranteed to be completely secure.",
          ],
        },

        {
          title: "8. Data Retention",
          paragraphs: [
            "We retain information for as long as reasonably necessary to provide our services, maintain business and transaction records, resolve disputes, enforce agreements, and comply with legal obligations.",
          ],
        },

        {
          title: "9. International Data Transfers",
          paragraphs: [
            "Because DC Cove operates in both the United States and Canada, information may be processed, stored, or accessed in a country other than the country in which you reside.",
            "Information processed outside your country may be subject to the laws of the jurisdiction in which it is processed or stored.",
            "We take reasonable measures to require service providers and other third parties that process personal information on our behalf to protect that information appropriately.",
          ],
        },

        {
          title: "10. Your Privacy Rights",
          paragraphs: [
            "Depending on where you live and which privacy laws apply to you, you may have rights regarding your personal information, including the right to request access, correction, deletion, or information about how your information is collected, used, or disclosed.",
            "To make a privacy-related request, please contact us using the information provided below.",
          ],
        },

        {
          title: "11. United States Privacy Rights",
          paragraphs: [
            "Certain U.S. states provide residents with additional privacy rights. Where applicable, these rights may include rights to know or access personal information, correct inaccurate information, request deletion, opt out of certain sales or sharing of personal information, and limit certain uses of sensitive personal information.",
            "The availability of these rights depends on applicable state law and whether the applicable legal requirements apply to DC Cove.",
            "If you are located in a U.S. state with applicable privacy legislation, you may contact us at support@dccove.com to exercise any rights available to you.",
          ],
        },

        {
          title: "12. Children's Privacy",
          paragraphs: [
            "DC Cove is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13.",
          ],
        },

        {
          title: "13. Changes to This Policy",
          paragraphs: [
            "We may update this Privacy Policy from time to time. When we make changes, we will update the date at the top of this page.",
          ],
        },

        {
          title: "14. Contact Us",
          paragraphs: [
            "If you have questions about this Privacy Policy, wish to make a privacy-related request, or have concerns about how we handle your information, please contact us at support@dccove.com.",
            "United States entity: PetaCove Inc.",
            "Canadian entity: Petapeak Inc.",
          ],
        },
      ],
    },

    footer: {
      privacy: "Privacy",
      terms: "Terms",
      copyright: "DC Cove. All rights reserved.",
    },
  },

  fr: {
    nav: {
      home: "Accueil",
      contact: "Nous contacter",
      login: "Connexion",
      register: "S'inscrire",
    },

    page: {
      eyebrow: "CONFIDENTIALITÉ",

      title: (
        <>
          Votre vie privée
          <br />
          <em>nous tient à cœur.</em>
        </>
      ),

      intro:
        "La présente Politique de confidentialité explique comment DC Cove recueille, utilise et protège les renseignements lorsque vous utilisez notre site web et nos services.",

      updated: "Dernière mise à jour : 5 septembre 2026",

      sections: [
        {
          title: "1. Qui sommes-nous",
          paragraphs: [
            "DC Cove est une plateforme technologique exploitée par PetaCove Inc. aux États-Unis et Petapeak Inc. au Canada.",
            "Pour les utilisateurs et les entreprises situés aux États-Unis, les services de DC Cove sont fournis par PetaCove Inc.",
            "Pour les utilisateurs et les entreprises situés au Canada, les services de DC Cove sont fournis par Petapeak Inc.",
            "Dans la présente Politique de confidentialité, les termes « DC Cove », « nous », « notre » et « nos » désignent l'entité applicable qui fournit les services.",
          ],
        },

        {
          title: "2. Renseignements que nous recueillons",
          paragraphs: [
            "Lorsque vous utilisez DC Cove, nous pouvons recueillir les renseignements que vous nous fournissez directement, notamment votre nom, le nom de votre entreprise, votre adresse courriel, votre numéro de téléphone, l'adresse de votre entreprise, les renseignements de votre compte et tout autre renseignement nécessaire à la prestation de nos services.",
            "Nous pouvons également recueillir automatiquement certains renseignements lorsque vous utilisez notre site web, notamment votre adresse IP, le type de navigateur, les renseignements sur votre appareil, les pages consultées et des renseignements généraux sur votre utilisation.",
          ],
        },

        {
          title: "3. Comment nous utilisons vos renseignements",
          paragraphs: [
            "Nous utilisons les renseignements recueillis afin de fournir, exploiter, maintenir et améliorer DC Cove et ses services.",
            "Cela peut notamment comprendre la création et la gestion de votre compte, le traitement des commandes, les communications avec vous, le soutien à la clientèle, l'amélioration de notre plateforme, la prévention de la fraude ou des abus et le respect des obligations légales applicables.",
          ],
        },

        {
          title: "4. Partage des renseignements",
          paragraphs: [
            "Nous ne vendons pas vos renseignements personnels.",
            "Nous pouvons partager certains renseignements avec des fournisseurs de services et des partenaires technologiques qui nous aident à exploiter DC Cove, à traiter les paiements, à fournir les services de ramassage et de livraison, à héberger nos systèmes ou à fournir d'autres services en notre nom.",
            "Nous pouvons également divulguer des renseignements lorsque la loi l'exige ou lorsque cela est raisonnablement nécessaire pour protéger les droits, la sécurité et les intérêts de DC Cove, de nos utilisateurs ou d'autres personnes.",
          ],
        },

        {
          title: "5. Services de tiers",
          paragraphs: [
            "DC Cove peut s'intégrer à des services tiers, notamment à des fournisseurs de livraison comme Uber. Votre utilisation de ces services peut également être soumise à leurs propres politiques de confidentialité et conditions d'utilisation.",
            "Nous vous encourageons à consulter les pratiques de confidentialité des services tiers avant de les utiliser.",
          ],
        },

        {
          title: "6. Témoins et technologies similaires",
          paragraphs: [
            "Nous pouvons utiliser des témoins et des technologies similaires pour maintenir votre session, mémoriser vos préférences, comprendre comment notre site web est utilisé et améliorer votre expérience.",
            "Vous pouvez modifier les paramètres de votre navigateur afin de contrôler les témoins. Certaines fonctionnalités du site pourraient ne pas fonctionner correctement si certains témoins sont désactivés.",
          ],
        },

        {
          title: "7. Sécurité des renseignements",
          paragraphs: [
            "Nous prenons des mesures administratives, techniques et organisationnelles raisonnables afin de protéger les renseignements contre tout accès non autorisé, toute perte, utilisation abusive, modification ou divulgation.",
            "Toutefois, aucune transmission sur Internet ni aucun système de stockage électronique ne peut être garanti comme étant entièrement sécurisé.",
          ],
        },

        {
          title: "8. Conservation des renseignements",
          paragraphs: [
            "Nous conservons les renseignements aussi longtemps que raisonnablement nécessaire pour fournir nos services, tenir nos dossiers commerciaux et transactionnels, régler les différends, faire respecter nos ententes et respecter nos obligations légales.",
          ],
        },

        {
          title: "9. Transferts internationaux de renseignements",
          paragraphs: [
            "DC Cove exerçant ses activités aux États-Unis et au Canada, vos renseignements peuvent être traités, conservés ou consultés dans un pays autre que celui où vous résidez.",
            "Les renseignements traités à l'extérieur de votre pays peuvent être assujettis aux lois de la juridiction dans laquelle ils sont traités ou conservés.",
            "Nous prenons des mesures raisonnables afin d'exiger des fournisseurs de services et autres tiers qui traitent des renseignements personnels en notre nom qu'ils protègent ces renseignements de manière appropriée.",
          ],
        },

        {
          title: "10. Vos droits en matière de confidentialité",
          paragraphs: [
            "Selon l'endroit où vous résidez et les lois applicables en matière de protection de la vie privée, vous pouvez disposer de certains droits concernant vos renseignements personnels, notamment le droit de demander l'accès, la rectification ou la suppression de vos renseignements, ainsi que des informations sur la manière dont vos renseignements sont recueillis, utilisés ou communiqués.",
            "Pour présenter une demande concernant la confidentialité, veuillez communiquer avec nous aux coordonnées indiquées ci-dessous.",
          ],
        },

        {
          title: "11. Droits en matière de confidentialité aux États-Unis",
          paragraphs: [
            "Certains États américains accordent aux résidents des droits supplémentaires en matière de confidentialité. Lorsque ces droits s'appliquent, ils peuvent notamment comprendre le droit de connaître ou d'obtenir les renseignements personnels détenus par une entreprise, de corriger des renseignements inexacts, de demander leur suppression, de refuser certaines ventes ou certains partages de renseignements personnels et de limiter certaines utilisations de renseignements personnels sensibles.",
            "La disponibilité de ces droits dépend des lois applicables dans l'État concerné et de la question de savoir si les exigences légales s'appliquent à DC Cove.",
            "Si vous résidez dans un État américain visé par une législation applicable en matière de confidentialité, vous pouvez communiquer avec nous à support@dccove.com afin d'exercer les droits qui vous sont accordés.",
          ],
        },

        {
          title: "12. Vie privée des enfants",
          paragraphs: [
            "DC Cove ne s'adresse pas aux enfants de moins de 13 ans. Nous ne recueillons pas sciemment de renseignements personnels auprès d'enfants de moins de 13 ans.",
          ],
        },

        {
          title: "13. Modifications de la présente politique",
          paragraphs: [
            "Nous pouvons mettre à jour la présente Politique de confidentialité de temps à autre. Lorsque nous apportons des modifications, nous mettons à jour la date indiquée au début de cette page.",
          ],
        },

        {
          title: "14. Nous contacter",
          paragraphs: [
            "Si vous avez des questions concernant la présente Politique de confidentialité, souhaitez présenter une demande relative à vos renseignements personnels ou avez des préoccupations concernant la manière dont nous traitons vos renseignements, veuillez communiquer avec nous à support@dccove.com.",
            "Entité aux États-Unis : PetaCove Inc.",
            "Entité au Canada : Petapeak Inc.",
          ],
        },
      ],
    },

    footer: {
      privacy: "Confidentialité",
      terms: "Conditions",
      copyright: "DC Cove. Tous droits réservés.",
    },
  },
};

function Privacy() {
  const params = new URLSearchParams(window.location.search);

  const [language, setLanguage] = useState(
    params.get("lang") === "fr-CA" ? "fr" : "en"
  );

  const t = content[language];
  const currentYear = new Date().getFullYear();

  const getLocalizedPath = (path) => {
    if (language === "fr") {
      return `${path}?lang=fr-CA`;
    }

    return path;
  };

  const homePath = getLocalizedPath("/");
  const loginPath = getLocalizedPath("/login");
  const registerPath = getLocalizedPath("/register");
  const privacyPath = getLocalizedPath("/privacy");
  const termsPath = getLocalizedPath("/terms");

  const contactPath =
    language === "fr"
      ? "/?lang=fr-CA#contact"
      : "/#contact";

  const switchLanguage = (newLanguage) => {
    setLanguage(newLanguage);

    const url = new URL(window.location.href);

    if (newLanguage === "fr") {
      url.searchParams.set("lang", "fr-CA");
    } else {
      url.searchParams.delete("lang");
    }

    window.history.replaceState({}, "", url);
  };

  return (
    <div className="app legalPage">
      <nav className="navbar">
        <a href={homePath} className="logo">
          <LogoIcon />
          <span>DC Cove</span>
        </a>

        <div className="navLinks">
          <a href={contactPath}>{t.nav.contact}</a>
        </div>

        <div className="navbarRight">
          <div className="languageSelector">
            <button
              type="button"
              className={language === "en" ? "active" : ""}
              onClick={() => switchLanguage("en")}
              aria-label="Switch to English"
            >
              EN
            </button>

            <span>|</span>

            <button
              type="button"
              className={language === "fr" ? "active" : ""}
              onClick={() => switchLanguage("fr")}
              aria-label="Passer au français"
            >
              FR
            </button>
          </div>

          <div className="navActions">
            <a href={loginPath} className="navButton">
              {t.nav.login}
            </a>

            <a href={registerPath} className="navButton">
              {t.nav.register}
            </a>
          </div>
        </div>
      </nav>

      <main>
        <section className="legalHero">
          <div className="legalHeroContent">
            <span className="eyebrow">{t.page.eyebrow}</span>

            <h1>{t.page.title}</h1>

            <p>{t.page.intro}</p>

            <span className="legalUpdated">
              {t.page.updated}
            </span>
          </div>
        </section>

        <section className="legalContent">
          <div className="legalArticle">
            {t.page.sections.map((section) => (
              <section
                className="legalSection"
                key={section.title}
              >
                <h2>{section.title}</h2>

                {section.paragraphs.map(
                  (paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  )
                )}
              </section>
            ))}
          </div>
        </section>
      </main>

      <footer>
        <p>
          © {currentYear} {t.footer.copyright}
        </p>

        <div className="footerLinks">
          <a href={termsPath}>
            {t.footer.terms}
          </a>
        </div>
      </footer>
    </div>
  );
}

export default Privacy;
