import { notFound } from "next/navigation";
import AdaptiveHeroTitle from "@/components/global/AdaptiveHeroTitle/AdaptiveHeroTitle";
import Footer from "@/components/global/Footer";
import HeroPattern from "@/components/global/HeroPattern";
import Header from "@/components/global/Header/Header";
import ProfileAccountDetails from "@/components/profile/ProfileAccountDetails";
import ProfileAuthGuard from "@/components/profile/ProfileAuthGuard";
import RouteAnalytics from "@/components/RouteAnalytics";
import { dictionaries } from "@/lang";
import { isUrlLocale, toLocale } from "@/lib/routing";
import styles from "./ProfilePage.module.css";

type Props = {
  params: Promise<{ locale: string }>;
};

const profileCopy = {
  en: {
    eyebrow: "Account & Subscription",
    title: "Account Settings",
    subtitle: "Manage your account and subscription",
    information: "Account Information",
    informationDescription: "Manage your personal details, update your profile, and keep your account information up to date.",
    username: "Username",
    email: "Email",
    update: "Update",
  },
  ru: {
    eyebrow: "Аккаунт и подписка",
    title: "Настройки аккаунта",
    subtitle: "Управляйте аккаунтом и подпиской",
    information: "Информация об аккаунте",
    informationDescription: "Управляйте личными данными и обновляйте информацию профиля.",
    username: "Имя пользователя",
    email: "Эл. почта",
    update: "Изменить",
  },
  uk: {
    eyebrow: "Обліковий запис і підписка",
    title: "Налаштування профілю",
    subtitle: "Керуйте обліковим записом і підпискою",
    information: "Інформація про обліковий запис",
    informationDescription: "Керуйте особистими даними та оновлюйте інформацію профілю.",
    username: "Ім’я користувача",
    email: "Ел. пошта",
    update: "Змінити",
  },
  es: {
    eyebrow: "Cuenta y suscripción",
    title: "Configuración de cuenta",
    subtitle: "Administra tu cuenta y suscripción",
    information: "Información de la cuenta",
    informationDescription: "Administra tus datos personales y mantén tu perfil actualizado.",
    username: "Nombre de usuario",
    email: "Correo electrónico",
    update: "Actualizar",
  },
  pl: {
    eyebrow: "Konto i subskrypcja",
    title: "Ustawienia konta",
    subtitle: "Zarządzaj kontem i subskrypcją",
    information: "Informacje o koncie",
    informationDescription: "Zarządzaj danymi osobowymi i aktualizuj swój profil.",
    username: "Nazwa użytkownika",
    email: "E-mail",
    update: "Zmień",
  },
  de: {
    eyebrow: "Konto und Abonnement",
    title: "Kontoeinstellungen",
    subtitle: "Verwalte dein Konto und Abonnement",
    information: "Kontoinformationen",
    informationDescription: "Verwalte deine persönlichen Daten und halte dein Profil aktuell.",
    username: "Benutzername",
    email: "E-Mail",
    update: "Ändern",
  },
  fr: {
    eyebrow: "Compte et abonnement",
    title: "Paramètres du compte",
    subtitle: "Gérez votre compte et votre abonnement",
    information: "Informations du compte",
    informationDescription: "Gérez vos données personnelles et gardez votre profil à jour.",
    username: "Nom d’utilisateur",
    email: "E-mail",
    update: "Modifier",
  },
} as const;

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();

  const language = toLocale(locale);
  const dictionary = dictionaries[language];
  const copy = profileCopy[language];
  return (
    <div className={styles.page}>
      <RouteAnalytics pathname={`/${locale}/profile`} pageTitle={copy.title} />
      <section className={styles.hero}>
        <HeroPattern className={styles.pattern} />
        <Header dictionary={dictionary.header} locale={language} />
        <div className={styles.intro}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <AdaptiveHeroTitle
            className="font-bona-terms-title"
            title={copy.title}
            locale={language}
          />
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </section>
      <main className={styles.main}>
        <ProfileAuthGuard locale={language}>
          <div className={styles.content}>
            <section className={styles.accountSection} aria-label={copy.information}>
              <ProfileAccountDetails
                locale={language}
                informationTitle={copy.information}
                informationDescription={copy.informationDescription}
                usernameLabel={copy.username}
                emailLabel={copy.email}
                updateLabel={copy.update}
              />
            </section>
          </div>
        </ProfileAuthGuard>
      </main>
      <Footer dictionary={dictionary.footer} locale={language} />
    </div>
  );
}
