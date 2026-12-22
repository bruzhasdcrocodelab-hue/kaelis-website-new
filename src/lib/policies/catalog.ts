import { toUrlLocale, type Locale } from "../../lang/locales";

export const policyKeys = [
  "children-s-privacy-policy",
  "terms-of-use",
  "content-policy",
  "end-user-license-agreement-eula",
  "refund-and-subscription-policy",
  "privacy-policy"
] as const;

export type PolicyKey = typeof policyKeys[number];

export const policyTitles: Record<Locale, Record<PolicyKey, string>> = {
  "en": {
    "children-s-privacy-policy": "Children’s Privacy Policy",
    "terms-of-use": "Terms of Use",
    "content-policy": "Content Policy",
    "end-user-license-agreement-eula": "End-User License Agreement (EULA)",
    "refund-and-subscription-policy": "Refund & Subscription Policy",
    "privacy-policy": "Private Policy"
  },
  "ru": {
    "children-s-privacy-policy": "Политика конфиденциальности для детей",
    "terms-of-use": "Условия использования",
    "content-policy": "Политика в отношении контента",
    "end-user-license-agreement-eula": "Соглашение с конечным пользователем",
    "refund-and-subscription-policy": "Политика возвратов и подписок",
    "privacy-policy": "Политика конфиденциальности"
  },
  "uk": {
    "children-s-privacy-policy": "Політика конфіденційності для дітей",
    "terms-of-use": "Умови використання",
    "content-policy": "Політика щодо контенту",
    "end-user-license-agreement-eula": "Угода з кінцевим користувачем",
    "refund-and-subscription-policy": "Політика повернень коштів та підписок",
    "privacy-policy": "Політика конфіденційності"
  },
  es: {
    "children-s-privacy-policy": "Política de privacidad infantil",
    "terms-of-use": "Condiciones de uso",
    "content-policy": "Política de contenidos",
    "end-user-license-agreement-eula": "Contrato de licencia de usuario final (CLUF)",
    "refund-and-subscription-policy": "Política de reembolsos y suscripciones",
    "privacy-policy": "Política de privacidad",
  },
  pl: {
    "children-s-privacy-policy": "Polityka prywatności dzieci",
    "terms-of-use": "Warunki użytkowania",
    "content-policy": "Polityka dotycząca treści",
    "end-user-license-agreement-eula": "Umowa licencyjna użytkownika końcowego (EULA)",
    "refund-and-subscription-policy": "Polityka zwrotów i subskrypcji",
    "privacy-policy": "Polityka prywatności",
  },
  de: {
    "children-s-privacy-policy": "Datenschutzerklärung für Kinder",
    "terms-of-use": "Nutzungsbedingungen",
    "content-policy": "Inhaltsrichtlinie",
    "end-user-license-agreement-eula": "Endnutzer-Lizenzvereinbarung (EULA)",
    "refund-and-subscription-policy": "Richtlinie für Erstattungen und Abonnements",
    "privacy-policy": "Datenschutzerklärung",
  },
  fr: {
    "children-s-privacy-policy": "Politique de confidentialité des enfants",
    "terms-of-use": "Conditions d’utilisation",
    "content-policy": "Politique relative aux contenus",
    "end-user-license-agreement-eula": "Contrat de licence utilisateur final (CLUF)",
    "refund-and-subscription-policy": "Politique de remboursement et d’abonnement",
    "privacy-policy": "Politique de confidentialité",
  },
};

export function policyHref(locale: Locale, key: PolicyKey) {
  const prefix = toUrlLocale(locale);
  return `/${prefix}/policy/${key}-${prefix}`;
}

export function policyKeyFromSlug(slug: string, locale: string): PolicyKey | undefined {
  return policyKeys.find(key => slug === `${key}-${locale}`);
}
