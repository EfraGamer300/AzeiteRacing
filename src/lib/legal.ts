export const LEGAL_CONTACT_EMAIL = "contato@azeiteracing.com";
export const LEGAL_UPDATED_AT = "28 de dezembro de 2026";
export const LEGAL_VERSION = "1.0";

export const LEGAL_DOCS = [
  {
    key: "termos",
    href: "/termos",
    label: "Termos de Uso",
    short: "Termos",
    number: "01",
    description: "Regras de uso, conta, saves e responsabilidades.",
  },
  {
    key: "privacidade",
    href: "/privacidade",
    label: "Política de Privacidade",
    short: "Privacidade",
    number: "02",
    description: "Como tratamos seus dados pessoais e seus direitos pela LGPD.",
  },
  {
    key: "cookies",
    href: "/cookies",
    label: "Política de Cookies",
    short: "Cookies",
    number: "03",
    description: "Quais cookies usamos, para que servem e como gerenciar suas preferências.",
  },
] as const;

export type LegalDocKey = (typeof LEGAL_DOCS)[number]["key"];
