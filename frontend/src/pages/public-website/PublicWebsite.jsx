import "@/pages/public-website/PublicWebsite.css";
import LogoIcon from "@/components/logo/LogoIcon";
import { useEffect, useState } from "react";

const translations = {
  en: {
    nav: {
      howItWorks: "How It Works",
      features: "Features",
      pricing: "Pricing",
      contact: "Contact Us",
      login: "Login",
      register: "Register",
    },

    hero: {
      title: (
        <>
          Bring your dry cleaning
          <br />
          business <em>online</em>
        </>
      ),
      subtitle: "On-demand pickup and delivery using Uber",
      button: "See How It Works",
      trust: [
        "✓ No setup fee",
        "✓ No monthly fee",
        "✓ Pay when you earn",
      ],
      address: "www.dccove.com/store/city-cleaners",
      storeName: "City Cleaners",
      checkout: "Checkout",
      storeHero: "Clean fabrics. Simple ordering.",
    },

    intro: {
      eyebrow: "THE DC COVE PLATFORM",
      title: (
        <>
          Your business deserves
          <br />
          <em>an online storefront.</em>
        </>
      ),
      text: "Building your own website and online ordering system can be expensive and complicated. DC Cove gives independent dry cleaners the tools to compete online without the upfront investment with pickup and delivery using Uber.",
    },

    features: {
      eyebrow: "EVERYTHING YOU NEED",
      title: (
        <>
          We handle the technology.
          <br />
          <em>You handle the cleaning.</em>
        </>
      ),
      items: [
        {
          icon: "✦",
          title: "Your Online Storefront",
          text: "Get a professional online storefront for your dry cleaning business without building a website yourself.",
        },
        {
          icon: "↗",
          title: "Online Ordering",
          text: "Let your customers browse your services, select what they need, and place orders online 24/7. Uber drivers pick up and deliver your orders.",
        },
        {
          icon: "⚡",
          title: "Simple Order Management",
          text: "Receive orders, update statuses, and keep everything organized from one place.",
        },
      ],
    },

    howItWorks: {
      eyebrow: "HOW IT WORKS",
      title: (
        <>
          From offline to online
          <br />
          <em>in three simple steps.</em>
        </>
      ),
      text: "Getting your business online shouldn't require a developer, designer, or large upfront investment.",
      steps: [
        {
          number: "01",
          title: "Register your business",
          text: "Create your free DC Cove account and add your business information.",
        },
        {
          number: "02",
          title: "Build your website for free",
          text: "Add your prices and hours. We use Uber for pickup and delivery.",
        },
        {
          number: "03",
          title: "Start receiving orders",
          text: "Customers visit your website and place orders online.",
        },
      ],
    },

    pricing: {
      eyebrow: "PRICING",
      title: (
        <>
          It is free to use
          <br />
          <em>Pay when you earn</em>
        </>
      ),
      text: "No monthly subscriptions. No setup costs. No complicated plans.",
      label: "DC COVE FOR DRY CLEANERS",
      join: "to join",
      description:
        "Create your online website and start accepting orders without paying anything upfront.",
      commissionTitle: "Commission per completed online order",
      commissionText:
        "DC Cove only makes money when you do. We take 20% of orders placed through the platform.",
      checks: [
        "✓ No setup fee",
        "✓ No monthly fee",
        "✓ No long-term contract",
      ],
    },

    contact: {
      eyebrow: "CONTACT US",
      title: (
        <>
          We're here
          <br />
          <em>to help.</em>
        </>
      ),
      text: "Have a question about DC Cove or getting your business online? We'd love to hear from you.",
      email: "Email",
      address: "Address",
      canada: "Canada",
      unitedStates: "United States",
      canadaAddress: (
        <>
          329 Howe St, #1096,
          <br />
          Vancouver, BC, V6C 3N2, Canada
        </>
      ),
      unitedStatesAddress: (
        <>
          1388 Haight St, #1293,
          <br />
          San Francisco, CA 94117, United States
        </>
      ),
    },

    cta: {
      eyebrow: "READY TO GET STARTED?",
      title: (
        <>
          Put your business
          <br />
          <em>online today.</em>
        </>
      ),
      text: "Join DC Cove for free and start accepting online orders from your customers.",
      button: "Create Your Free Account",
    },

    footer: {
      privacy: "Privacy",
      terms: "Terms",
      copyright: "DC Cove. All rights reserved.",
    },
  },

  fr: {
    nav: {
      howItWorks: "Comment ça marche",
      features: "Fonctionnalités",
      pricing: "Tarification",
      contact: "Nous contacter",
      login: "Connexion",
      register: "S'inscrire",
    },

    hero: {
      title: (
        <>
          Mettez votre entreprise
          <br />
          de nettoyage <em>en ligne</em>
        </>
      ),
      subtitle:
        "Ramassage et livraison à la demande avec Uber",
      button: "Voir comment ça marche",
      trust: [
        "✓ Aucun frais d'installation",
        "✓ Aucun frais mensuel",
        "✓ Payez lorsque vous gagnez",
      ],
      address: "www.dccove.com/store/city-cleaners",
      storeName: "City Cleaners",
      checkout: "Commander",
      storeHero: "Des vêtements propres. Une commande simple.",
    },

    intro: {
      eyebrow: "LA PLATEFORME DC COVE",
      title: (
        <>
          Votre entreprise mérite
          <br />
          <em>une vitrine en ligne.</em>
        </>
      ),
      text: "Créer votre propre site web et votre système de commande en ligne peut être coûteux et compliqué. DC Cove donne aux entreprises indépendantes de nettoyage à sec les outils nécessaires pour être compétitives en ligne, sans investissement initial, avec le ramassage et la livraison grâce à Uber.",
    },

    features: {
      eyebrow: "TOUT CE DONT VOUS AVEZ BESOIN",
      title: (
        <>
          Nous nous occupons de la technologie.
          <br />
          <em>Vous vous occupez du nettoyage.</em>
        </>
      ),
      items: [
        {
          icon: "✦",
          title: "Votre vitrine en ligne",
          text: "Obtenez une vitrine professionnelle en ligne pour votre entreprise de nettoyage à sec, sans avoir à créer vous-même un site web.",
        },
        {
          icon: "↗",
          title: "Commandes en ligne",
          text: "Permettez à vos clients de consulter vos services, de sélectionner ce dont ils ont besoin et de passer des commandes en ligne 24 h/24, 7 j/7. Les chauffeurs Uber récupèrent et livrent vos commandes.",
        },
        {
          icon: "⚡",
          title: "Gestion simple des commandes",
          text: "Recevez les commandes, mettez à jour leur statut et gardez tout organisé au même endroit.",
        },
      ],
    },

    howItWorks: {
      eyebrow: "COMMENT ÇA MARCHE",
      title: (
        <>
          Du hors ligne au en ligne
          <br />
          <em>en trois étapes simples.</em>
        </>
      ),
      text: "Mettre votre entreprise en ligne ne devrait pas nécessiter de développeur, de designer ou un important investissement initial.",
      steps: [
        {
          number: "01",
          title: "Inscrivez votre entreprise",
          text: "Créez gratuitement votre compte DC Cove et ajoutez les informations de votre entreprise.",
        },
        {
          number: "02",
          title: "Créez votre site gratuitement",
          text: "Ajoutez vos prix et vos heures d'ouverture. Nous utilisons Uber pour le ramassage et la livraison.",
        },
        {
          number: "03",
          title: "Commencez à recevoir des commandes",
          text: "Vos clients visitent votre site et passent leurs commandes en ligne.",
        },
      ],
    },

    pricing: {
      eyebrow: "TARIFICATION",
      title: (
        <>
          C'est gratuit à utiliser
          <br />
          <em>Payez lorsque vous gagnez</em>
        </>
      ),
      text: "Aucun abonnement mensuel. Aucun frais d'installation. Aucun forfait compliqué.",
      label: "DC COVE POUR LES NETTOYEURS À SEC",
      join: "pour commencer",
      description:
        "Créez votre site web et commencez à accepter des commandes sans rien payer à l'avance.",
      commissionTitle: "Commission par commande en ligne complétée",
      commissionText:
        "DC Cove ne gagne de l'argent que lorsque vous en gagnez. Nous prélevons 20 % des commandes passées sur la plateforme.",
      checks: [
        "✓ Aucun frais d'installation",
        "✓ Aucun frais mensuel",
        "✓ Aucun contrat à long terme",
      ],
    },

    contact: {
      eyebrow: "NOUS CONTACTER",
      title: (
        <>
          Nous sommes là
          <br />
          <em>pour vous aider.</em>
        </>
      ),
      text: "Vous avez une question sur DC Cove ou sur la mise en ligne de votre entreprise? Nous serions ravis de vous aider.",
      email: "Courriel",
      address: "Adresse",
      canada: "Canada",
      unitedStates: "États-Unis",
      canadaAddress: (
        <>
          329 Howe St, #1096,
          <br />
          Vancouver, C.-B., V6C 3N2, Canada
        </>
      ),
      unitedStatesAddress: (
        <>
          1388 Haight St, #1293,
          <br />
          San Francisco, CA 94117, États-Unis
        </>
      ),
    },

    cta: {
      eyebrow: "PRÊT À COMMENCER?",
      title: (
        <>
          Mettez votre entreprise
          <br />
          <em>en ligne aujourd'hui.</em>
        </>
      ),
      text: "Rejoignez DC Cove gratuitement et commencez à recevoir des commandes en ligne de vos clients.",
      button: "Créer votre compte gratuitement",
    },

    footer: {
      privacy: "Confidentialité",
      terms: "Conditions",
      copyright: "DC Cove. Tous droits réservés.",
    },
  },
};

function PublicWebsite() {
  const getLanguageFromUrl = () => {
    const params = new URLSearchParams(
      window.location.search
    );

    const lang = params.get("lang");

    return lang === "fr" || lang === "fr-CA"
      ? "fr"
      : "en";
  };

  const [language, setLanguage] = useState(
    getLanguageFromUrl()
  );

  const changeLanguage = (newLanguage) => {
    setLanguage(newLanguage);

    const url = new URL(window.location.href);

    if (newLanguage === "fr") {
      url.searchParams.set("lang", "fr-CA");
    } else {
      url.searchParams.delete("lang");
    }

    window.history.pushState(
      {},
      "",
      url.pathname +
        (url.search ? url.search : "") +
        (url.hash ? url.hash : "")
    );
  };

  const t = translations[language];

  const features = t.features.items;
  const steps = t.howItWorks.steps;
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

  useEffect(() => {
    const handlePopState = () => {
      setLanguage(getLanguageFromUrl());
    };

    window.addEventListener(
      "popstate",
      handlePopState
    );

    return () => {
      window.removeEventListener(
        "popstate",
        handlePopState
      );
    };
  }, []);

  /*
   * Scroll to hash after the page renders.
   */
  useEffect(() => {
    const scrollToHash = () => {
      const hash = window.location.hash;

      if (!hash) {
        return;
      }

      const id = decodeURIComponent(
        hash.substring(1)
      );

      const element =
        document.getElementById(id);

      if (!element) {
        return;
      }

      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    };

    const frame = requestAnimationFrame(() => {
      scrollToHash();
    });

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [language]);

  return (
    <div className="app">
      {/* =========================
          NAVIGATION
      ========================= */}

      <nav className="navbar">

        {/* LOGO */}

        <a
          href={homePath}
          className="logo"
        >
          <LogoIcon />

          <span>
            DC Cove
          </span>
        </a>

        {/* DESKTOP NAV LINKS */}

        <div className="navLinks">

          <a href="#how-it-works">
            {t.nav.howItWorks}
          </a>

          <a href="#features">
            {t.nav.features}
          </a>

          <a href="#pricing">
            {t.nav.pricing}
          </a>

          <a href={contactPath}>
            {t.nav.contact}
          </a>

        </div>

        {/* RIGHT SIDE OF NAVBAR */}

        <div className="navbarRight">

          {/* LANGUAGE SELECTOR */}

          <div className="languageSelector">

            <button
              type="button"
              className={
                language === "en"
                  ? "active"
                  : ""
              }
              onClick={() =>
                changeLanguage("en")
              }
              aria-label="Switch to English"
            >
              EN
            </button>

            <span>|</span>

            <button
              type="button"
              className={
                language === "fr"
                  ? "active"
                  : ""
              }
              onClick={() =>
                changeLanguage("fr")
              }
              aria-label="Passer au français"
            >
              FR
            </button>

          </div>

          {/* LOGIN + REGISTER */}

          <div className="navActions">

            <a
              href={loginPath}
              className="navButton"
            >
              {t.nav.login}
            </a>

            <a
              href={registerPath}
              className="navButton"
            >
              {t.nav.register}
            </a>

          </div>

        </div>
      </nav>

      <main>

        {/* =========================
            HERO
        ========================= */}

        <section className="hero">

          <div className="heroContent">

            <h1>
              {t.hero.title}
            </h1>

            <h3>
              {t.hero.subtitle}
            </h3>

            <div className="heroButtons">

              <a
                href="#how-it-works"
                className="primaryButton"
              >
                {t.hero.button}
              </a>

            </div>

            <div className="trustLine">

              {t.hero.trust.map(
                (item) => (
                  <span key={item}>
                    {item}
                  </span>
                )
              )}

            </div>

          </div>

          {/* HERO MOCKUP */}

          <div className="heroVisual">

            <div className="browserWindow">

              <div className="browserTop">

                <div className="browserDots">

                  <span></span>
                  <span></span>
                  <span></span>

                </div>

                <div className="browserAddress">
                  {t.hero.address}
                </div>

              </div>

              <div className="storefront">

                <div className="storeHeader">

                  <div className="storeLogo">
                    {t.hero.storeName}
                  </div>

                  <button className="storeOrderButton">
                    {t.hero.checkout}
                  </button>

                </div>

                <div className="storeHero">

                  <div>

                    <h3>
                      {t.hero.storeHero}
                    </h3>

                  </div>

                </div>

                <div className="garmentVisuals">

                  <div className="garmentVisual">

                    <div className="hanger"></div>

                    <div className="shirt"></div>

                    <div className="quantityControl">

                      <button type="button">
                        −
                      </button>

                      <span>
                        4
                      </span>

                      <button type="button">
                        +
                      </button>

                    </div>

                  </div>

                  <div className="garmentVisual">

                    <div className="hanger"></div>

                    <div className="pants"></div>

                    <div className="quantityControl">

                      <button type="button">
                        −
                      </button>

                      <span>
                        2
                      </span>

                      <button type="button">
                        +
                      </button>

                    </div>

                  </div>

                  <div className="garmentVisual">

                    <div className="hanger"></div>

                    <div className="coat"></div>

                    <div className="quantityControl">

                      <button type="button">
                        −
                      </button>

                      <span>
                        3
                      </span>

                      <button type="button">
                        +
                      </button>

                    </div>

                  </div>

                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================
            VALUE PROPOSITION
        ========================= */}

        <section className="intro">

          <div className="introHeading">

            <span className="eyebrow">
              {t.intro.eyebrow}
            </span>

            <h2>
              {t.intro.title}
            </h2>

          </div>

          <p>
            {t.intro.text}
          </p>

        </section>

        {/* =========================
            HOW IT WORKS
        ========================= */}

        <section
          className="howItWorks"
          id="how-it-works"
        >

          <div className="sectionHeading centered">

            <span className="eyebrow">
              {t.howItWorks.eyebrow}
            </span>

            <h2>
              {t.howItWorks.title}
            </h2>

            <p>
              {t.howItWorks.text}
            </p>

          </div>

          <div className="stepsGrid">

            {steps.map(
              (step) => (
                <article
                  className="stepCard"
                  key={step.number}
                >

                  <div className="stepTop">

                    <span className="stepNumber">
                      {step.number}
                    </span>

                    <div className="stepIcon">

                      {step.number === "01" &&
                        "＋"}

                      {step.number === "02" &&
                        "✦"}

                      {step.number === "03" &&
                        "✓"}

                    </div>

                  </div>

                  <h3>
                    {step.title}
                  </h3>

                  <p>
                    {step.text}
                  </p>

                </article>
              )
            )}

          </div>
        </section>

        {/* =========================
            FEATURES
        ========================= */}

        <section
          className="features"
          id="features"
        >

          <div className="sectionHeading">

            <div>

              <span className="eyebrow">
                {t.features.eyebrow}
              </span>

              <h2>
                {t.features.title}
              </h2>

            </div>

          </div>

          <div className="featureGrid">

            {features.map(
              (feature) => (
                <article
                  className="featureCard"
                  key={feature.title}
                >

                  <div className="featureIcon">
                    {feature.icon}
                  </div>

                  <h3>
                    {feature.title}
                  </h3>

                  <p>
                    {feature.text}
                  </p>

                </article>
              )
            )}

          </div>
        </section>

        {/* =========================
            PRICING
        ========================= */}

        <section
          className="pricing"
          id="pricing"
        >

          <div className="sectionHeading centered">

            <span className="eyebrow">
              {t.pricing.eyebrow}
            </span>

            <h2>
              {t.pricing.title}
            </h2>

            <p>
              {t.pricing.text}
            </p>

          </div>

          <div className="pricingCard">

            <div className="pricingMain">

              <span className="pricingLabel">
                {t.pricing.label}
              </span>

              <div className="price">

                <strong>
                  $0
                </strong>

                <span>
                  {t.pricing.join}
                </span>

              </div>

              <p>
                {t.pricing.description}
              </p>

            </div>

            <div className="commission">

              <span className="commissionNumber">
                20%
              </span>

              <strong>
                {t.pricing.commissionTitle}
              </strong>

              <p>
                {t.pricing.commissionText}
              </p>

              <div className="pricingChecks">

                {t.pricing.checks.map(
                  (check) => (
                    <span key={check}>
                      {check}
                    </span>
                  )
                )}

              </div>

            </div>

          </div>
        </section>

        {/* =========================
            CONTACT
        ========================= */}

        <section
          className="contact"
          id="contact"
        >

          <div className="contactContent">

            <span className="eyebrow">
              {t.contact.eyebrow}
            </span>

            <h2>
              {t.contact.title}
            </h2>

            <p>
              {t.contact.text}
            </p>

            <div className="contactDetails">

              <div className="contactItem">

                <div className="contactIcon">
                  ✉
                </div>

                <div>

                  <span>
                    {t.contact.email}
                  </span>

                  <a href="mailto:support@dccove.com">
                    support@dccove.com
                  </a>

                </div>

              </div>

              <div className="contactItem">

                <div className="contactIcon">
                  🇺🇸
                </div>

                <div>

                  <span>
                    {t.contact.unitedStates}
                  </span>

                  <p>
                    {t.contact.unitedStatesAddress}
                  </p>

                </div>

              </div>

              <div className="contactItem">

                <div className="contactIcon">
                  🇨🇦
                </div>

                <div>

                  <span>
                    {t.contact.canada}
                  </span>

                  <p>
                    {t.contact.canadaAddress}
                  </p>

                </div>

              </div>

            </div>

          </div>
        </section>

        {/* =========================
            FINAL CTA
        ========================= */}

        <section
          className="cta"
          id="join"
        >

          <div>

            <span className="eyebrow">
              {t.cta.eyebrow}
            </span>

            <h2>
              {t.cta.title}
            </h2>

            <p>
              {t.cta.text}
            </p>

          </div>

          <a
            href={registerPath}
            className="ctaButton"
          >

            {t.cta.button}

            <span>
              ↗
            </span>

          </a>

        </section>

      </main>

      {/* =========================
          FOOTER
      ========================= */}

      <footer>

        <p>
          © {currentYear}{" "}
          {t.footer.copyright}
        </p>

        <div className="footerLinks">

          <a href={privacyPath}>
            {t.footer.privacy}
          </a>

          <a href={termsPath}>
            {t.footer.terms}
          </a>

        </div>

      </footer>
    </div>
  );
}

export default PublicWebsite;
