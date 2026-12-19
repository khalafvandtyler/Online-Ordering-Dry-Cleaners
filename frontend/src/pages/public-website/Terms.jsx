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
      eyebrow: "TERMS",
      title: (
        <>
          Simple terms.
          <br />
          <em>Clear expectations.</em>
        </>
      ),

      intro:
        "These Terms of Service govern your use of the DC Cove website and services.",

      updated: "Last updated: September 5, 2026",

      sections: [
        {
          title: "1. About DC Cove and the Contracting Entity",
          paragraphs: [
            "DC Cove is a technology platform that provides online storefront, ordering, order management, and related services to participating dry cleaning businesses and their customers.",
            "For users and businesses located in the United States, DC Cove services are provided by PetaCove Inc.",
            "For users and businesses located in Canada, DC Cove services are provided by Petapeak Inc.",
            "In these Terms of Service, the terms \"DC Cove,\" \"we,\" \"us,\" and \"our\" refer to the applicable entity providing the services to you.",
          ],
        },

        {
          title: "2. Acceptance of These Terms",
          paragraphs: [
            "By accessing or using DC Cove, you agree to be bound by these Terms of Service and any applicable policies referenced in them.",
            "If you do not agree with these Terms, you should not use DC Cove or its services.",
          ],
        },

        {
          title: "3. DC Cove Services",
          paragraphs: [
            "DC Cove provides technology that allows participating dry cleaning businesses to create an online storefront and accept orders from customers.",
            "DC Cove may provide tools for online ordering, order management, business information, and integrations with third-party pickup and delivery providers.",
          ],
        },

        {
          title: "4. Business Accounts",
          paragraphs: [
            "Businesses using DC Cove are responsible for providing accurate and current information when creating and maintaining an account.",
            "You are responsible for maintaining the confidentiality of your account credentials and for activity that occurs through your account.",
            "You must promptly notify DC Cove if you believe your account has been accessed without authorization.",
          ],
        },

        {
          title: "5. Your Business and Services",
          paragraphs: [
            "You are responsible for the accuracy of your business information, service descriptions, prices, hours, policies, and other content displayed through your DC Cove storefront.",
            "You are also responsible for fulfilling customer orders accurately and providing the services represented through your storefront.",
          ],
        },

        {
          title: "6. Customer Orders",
          paragraphs: [
            "Orders placed through your online storefront are subject to your available services, pricing, operating hours, and applicable policies.",
            "You are responsible for reviewing and fulfilling orders received through the platform in a timely and professional manner.",
          ],
        },

        {
          title: "7. Pickup and Delivery",
          paragraphs: [
            "DC Cove may use third-party providers, including Uber, to facilitate pickup and delivery.",
            "Availability, pricing, delivery times, and other aspects of third-party delivery services may be controlled by those providers and may change without notice.",
          ],
        },

        {
          title: "8. Fees and Commission",
          paragraphs: [
            "DC Cove currently allows participating businesses to create an online storefront without an upfront setup fee or monthly subscription fee.",
            "Unless otherwise agreed, DC Cove may charge a commission on orders placed through the platform. The applicable commission and other commercial terms may be presented during registration or in your account.",
          ],
        },

        {
          title: "9. Prohibited Use",
          paragraphs: [
            "You may not use DC Cove for unlawful activities, fraudulent transactions, misleading business practices, abuse of the platform, or any activity that could harm DC Cove, its users, customers, or service providers.",
            "You may not attempt to interfere with the operation or security of the platform or gain unauthorized access to systems or accounts.",
          ],
        },

        {
          title: "10. Intellectual Property",
          paragraphs: [
            "DC Cove and its software, design, branding, content, features, and technology are owned by or licensed to PetaCove Inc., Petapeak Inc., or their applicable licensors and are protected by applicable intellectual property laws.",
            "You may use DC Cove only as permitted by these Terms. You may not copy, modify, distribute, reverse engineer, or create derivative works from the platform without authorization.",
          ],
        },

        {
          title: "11. Third-Party Services",
          paragraphs: [
            "DC Cove may contain integrations, links, or services provided by third parties. Your use of third-party services may be subject to separate terms and privacy policies.",
            "DC Cove is not responsible for the availability, performance, or policies of third-party services.",
          ],
        },

        {
          title: "12. Suspension or Termination",
          paragraphs: [
            "We may suspend or terminate access to DC Cove if we reasonably believe that you have violated these Terms, engaged in fraudulent or harmful activity, or created a risk to the platform or its users.",
            "You may stop using the service at any time, subject to any outstanding obligations.",
          ],
        },

        {
          title: "13. Disclaimer",
          paragraphs: [
            "DC Cove is provided on an \"as available\" basis. While we work to keep the platform reliable, we do not guarantee that the service will always be uninterrupted, error-free, or available.",
            "Third-party services, including delivery providers, may also experience interruptions or changes outside of DC Cove's control.",
          ],
        },

        {
          title: "14. Limitation of Liability",
          paragraphs: [
            "To the maximum extent permitted by applicable law, PetaCove Inc., Petapeak Inc., and their applicable affiliates, officers, employees, and service providers will not be liable for indirect, incidental, special, consequential, or punitive damages arising from or related to your use of the platform.",
          ],
        },

        {
          title: "15. Changes to These Terms",
          paragraphs: [
            "We may update these Terms of Service from time to time. When material changes are made, we will update the date shown at the top of this page.",
            "Your continued use of DC Cove after changes become effective means that you accept the updated Terms.",
          ],
        },

        {
          title: "16. Contact Us",
          paragraphs: [
            "If you have questions about these Terms of Service, please contact us at support@dccove.com.",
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
      eyebrow: "CONDITIONS",
      title: (
        <>
          Des conditions simples.
          <br />
          <em>Des attentes claires.</em>
        </>
      ),

      intro:
        "Les présentes Conditions d'utilisation régissent votre utilisation du site web et des services de DC Cove.",

      updated: "Dernière mise à jour : 5 septembre 2026",

      sections: [
        {
          title: "1. À propos de DC Cove et de l'entité contractante",
          paragraphs: [
            "DC Cove est une plateforme technologique qui fournit des vitrines en ligne, des outils de commande, de gestion des commandes et des services connexes aux entreprises participantes de nettoyage à sec et à leurs clients.",
            "Pour les utilisateurs et les entreprises situés aux États-Unis, les services de DC Cove sont fournis par PetaCove Inc.",
            "Pour les utilisateurs et les entreprises situés au Canada, les services de DC Cove sont fournis par Petapeak Inc.",
            "Dans les présentes Conditions d'utilisation, les termes « DC Cove », « nous », « notre » et « nos » désignent l'entité applicable qui fournit les services.",
          ],
        },

        {
          title: "2. Acceptation des présentes conditions",
          paragraphs: [
            "En accédant à DC Cove ou en utilisant ses services, vous acceptez d'être lié par les présentes Conditions d'utilisation ainsi que par les politiques qui y sont mentionnées.",
            "Si vous n'acceptez pas ces conditions, vous ne devez pas utiliser DC Cove ni ses services.",
          ],
        },

        {
          title: "3. Services de DC Cove",
          paragraphs: [
            "DC Cove fournit une technologie permettant aux entreprises participantes de nettoyage à sec de créer une vitrine en ligne et d'accepter des commandes de leurs clients.",
            "DC Cove peut fournir des outils pour les commandes en ligne, la gestion des commandes, les informations commerciales et l'intégration avec des fournisseurs tiers de ramassage et de livraison.",
          ],
        },

        {
          title: "4. Comptes d'entreprise",
          paragraphs: [
            "Les entreprises qui utilisent DC Cove sont responsables de fournir des renseignements exacts et à jour lors de la création et de la gestion de leur compte.",
            "Vous êtes responsable de la confidentialité de vos identifiants de compte et de toute activité effectuée au moyen de votre compte.",
            "Vous devez informer rapidement DC Cove si vous pensez que votre compte a été consulté sans autorisation.",
          ],
        },

        {
          title: "5. Votre entreprise et vos services",
          paragraphs: [
            "Vous êtes responsable de l'exactitude des renseignements sur votre entreprise, des descriptions de services, des prix, des heures d'ouverture, des politiques et de tout autre contenu affiché sur votre vitrine DC Cove.",
            "Vous êtes également responsable de traiter correctement les commandes des clients et de fournir les services présentés sur votre vitrine.",
          ],
        },

        {
          title: "6. Commandes des clients",
          paragraphs: [
            "Les commandes passées par l'intermédiaire de votre vitrine en ligne sont soumises à vos services disponibles, à vos prix, à vos heures d'ouverture et à vos politiques applicables.",
            "Vous êtes responsable de consulter et de traiter les commandes reçues par l'intermédiaire de la plateforme de manière rapide et professionnelle.",
          ],
        },

        {
          title: "7. Ramassage et livraison",
          paragraphs: [
            "DC Cove peut utiliser des fournisseurs tiers, notamment Uber, pour faciliter le ramassage et la livraison.",
            "La disponibilité, les prix, les délais de livraison et les autres aspects des services de livraison tiers peuvent être contrôlés par ces fournisseurs et peuvent changer sans préavis.",
          ],
        },

        {
          title: "8. Frais et commission",
          paragraphs: [
            "DC Cove permet actuellement aux entreprises participantes de créer une vitrine en ligne sans frais d'installation initiaux ni abonnement mensuel.",
            "Sauf entente contraire, DC Cove peut prélever une commission sur les commandes passées par l'intermédiaire de la plateforme. La commission applicable et les autres conditions commerciales peuvent être présentées lors de l'inscription ou dans votre compte.",
          ],
        },

        {
          title: "9. Utilisations interdites",
          paragraphs: [
            "Vous ne pouvez pas utiliser DC Cove pour des activités illégales, des transactions frauduleuses, des pratiques commerciales trompeuses, des abus de la plateforme ou toute activité susceptible de nuire à DC Cove, à ses utilisateurs, à ses clients ou à ses fournisseurs de services.",
            "Vous ne pouvez pas tenter de perturber le fonctionnement ou la sécurité de la plateforme ni obtenir un accès non autorisé aux systèmes ou aux comptes.",
          ],
        },

        {
          title: "10. Propriété intellectuelle",
          paragraphs: [
            "DC Cove ainsi que ses logiciels, sa conception, sa marque, son contenu, ses fonctionnalités et sa technologie appartiennent à PetaCove Inc., à Petapeak Inc. ou à leurs concédants applicables, ou sont utilisés sous licence, et sont protégés par les lois applicables en matière de propriété intellectuelle.",
            "Vous pouvez utiliser DC Cove uniquement comme le permettent les présentes conditions. Vous ne pouvez pas copier, modifier, distribuer, désosser ou créer des œuvres dérivées de la plateforme sans autorisation.",
          ],
        },

        {
          title: "11. Services tiers",
          paragraphs: [
            "DC Cove peut contenir des intégrations, des liens ou des services fournis par des tiers. Votre utilisation de ces services peut être soumise à des conditions d'utilisation et à des politiques de confidentialité distinctes.",
            "DC Cove n'est pas responsable de la disponibilité, du fonctionnement ou des politiques des services tiers.",
          ],
        },

        {
          title: "12. Suspension ou résiliation",
          paragraphs: [
            "Nous pouvons suspendre ou résilier votre accès à DC Cove si nous croyons raisonnablement que vous avez enfreint les présentes conditions, participé à des activités frauduleuses ou nuisibles, ou créé un risque pour la plateforme ou ses utilisateurs.",
            "Vous pouvez cesser d'utiliser le service à tout moment, sous réserve de toute obligation restante.",
          ],
        },

        {
          title: "13. Exclusion de garanties",
          paragraphs: [
            "DC Cove est fourni selon sa disponibilité. Bien que nous travaillions à maintenir une plateforme fiable, nous ne garantissons pas que le service sera toujours disponible, ininterrompu ou exempt d'erreurs.",
            "Les services tiers, notamment les fournisseurs de livraison, peuvent également connaître des interruptions ou des changements indépendants de la volonté de DC Cove.",
          ],
        },

        {
          title: "14. Limitation de responsabilité",
          paragraphs: [
            "Dans la mesure maximale permise par la loi applicable, PetaCove Inc., Petapeak Inc. ainsi que leurs sociétés affiliées, dirigeants, employés et fournisseurs de services applicables ne seront pas responsables des dommages indirects, accessoires, spéciaux, consécutifs ou punitifs découlant de votre utilisation de la plateforme ou s'y rapportant.",
          ],
        },

        {
          title: "15. Modifications des présentes conditions",
          paragraphs: [
            "Nous pouvons mettre à jour les présentes Conditions d'utilisation de temps à autre. Lorsque des modifications importantes sont apportées, nous mettons à jour la date indiquée au début de cette page.",
            "Votre utilisation continue de DC Cove après l'entrée en vigueur des modifications signifie que vous acceptez les conditions mises à jour.",
          ],
        },

        {
          title: "16. Nous contacter",
          paragraphs: [
            "Si vous avez des questions concernant les présentes Conditions d'utilisation, veuillez communiquer avec nous à support@dccove.com.",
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

function Terms() {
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
          <a href={privacyPath}>
            {t.footer.privacy}
          </a>
        </div>
      </footer>
    </div>
  );
}

export default Terms;
