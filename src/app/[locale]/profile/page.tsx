import { notFound } from "next/navigation";
import AdaptiveHeroTitle from "@/components/global/AdaptiveHeroTitle/AdaptiveHeroTitle";
import Footer from "@/components/global/Footer";
import HeroPattern from "@/components/global/HeroPattern";
import Header from "@/components/global/Header/Header";
import PlanCard, { type PlanCardState } from "@/components/global/PlanCard";
import AccountInformationCard from "@/components/profile/AccountInformationCard";
import IdentityCard from "@/components/profile/IdentityCard";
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
    plans: [
      { name: "Free Plan", price: "$0.00", description: "Perfect for getting started." },
      { name: "Starter Plan", price: "$9.99", description: "Explore deeper insights." },
      { name: "Premium Plan", price: "$15.99", description: "Unlock your full potential." },
      { name: "Ultimate Plan", price: "$29.99", description: "Your complete spiritual companion." },
    ],
    badges: ["Free", "Get Started", "Most Popular", "Best Value"],
    current: "Current Plan",
    choose: "Choose Plan",
    perMonth: "/ mo",
    point: "Point",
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
    plans: [
      { name: "Бесплатный", price: "$0.00", description: "Отличный способ начать знакомство." },
      { name: "Стартовый", price: "$9.99", description: "Больше возможностей и полезных деталей." },
      { name: "Премиум", price: "$15.99", description: "Раскройте все свои возможности." },
      { name: "Максимальный", price: "$29.99", description: "Ваш полный духовный помощник." },
    ],
    badges: ["Бесплатный", "Начните", "Популярный", "Выгодно"],
    current: "Текущий план",
    choose: "Выбрать план",
    perMonth: "/ мес.",
    point: "Пункт",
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
    plans: [
      { name: "Безкоштовний", price: "$0.00", description: "Чудовий спосіб почати знайомство." },
      { name: "Стартовий", price: "$9.99", description: "Більше можливостей і корисних деталей." },
      { name: "Преміум", price: "$15.99", description: "Розкрийте свій потенціал." },
      { name: "Максимальний", price: "$29.99", description: "Ваш повний духовний помічник." },
    ],
    badges: ["Безкоштовний", "Почніть", "Популярний", "Вигідно"],
    current: "Поточний план",
    choose: "Обрати план",
    perMonth: "/ міс.",
    point: "Пункт",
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
    plans: [
      { name: "Plan gratuito", price: "$0.00", description: "Ideal para empezar." },
      { name: "Plan inicial", price: "$9.99", description: "Descubre nuevas posibilidades." },
      { name: "Plan prémium", price: "$15.99", description: "Desarrolla todo tu potencial." },
      { name: "Plan definitivo", price: "$29.99", description: "Tu compañero espiritual completo." },
    ],
    badges: ["Gratis", "Empieza", "Más popular", "Mejor precio"],
    current: "Plan actual",
    choose: "Elegir plan",
    perMonth: "/ mes",
    point: "Punto",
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
    plans: [
      { name: "Plan bezpłatny", price: "$0.00", description: "Dobry wybór na początek." },
      { name: "Plan startowy", price: "$9.99", description: "Odkryj więcej możliwości." },
      { name: "Plan premium", price: "$15.99", description: "Wykorzystaj swój potencjał." },
      { name: "Plan ultimate", price: "$29.99", description: "Twój pełny duchowy przewodnik." },
    ],
    badges: ["Bezpłatny", "Na początek", "Najpopularniejszy", "Najlepsza cena"],
    current: "Obecny plan",
    choose: "Wybierz plan",
    perMonth: "/ mies.",
    point: "Punkt",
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
    plans: [
      { name: "Kostenlos", price: "$0.00", description: "Der ideale Einstieg." },
      { name: "Starter", price: "$9.99", description: "Entdecke mehr Möglichkeiten." },
      { name: "Premium", price: "$15.99", description: "Entfalte dein volles Potenzial." },
      { name: "Ultimate", price: "$29.99", description: "Dein umfassender spiritueller Begleiter." },
    ],
    badges: ["Kostenlos", "Zum Einstieg", "Am beliebtesten", "Bestes Angebot"],
    current: "Aktueller Tarif",
    choose: "Tarif wählen",
    perMonth: "/ Monat",
    point: "Punkt",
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
    plans: [
      { name: "Offre gratuite", price: "$0.00", description: "Parfaite pour commencer." },
      { name: "Offre Starter", price: "$9.99", description: "Découvrez plus de possibilités." },
      { name: "Offre Premium", price: "$15.99", description: "Libérez tout votre potentiel." },
      { name: "Offre Ultimate", price: "$29.99", description: "Votre compagnon spirituel complet." },
    ],
    badges: ["Gratuit", "Pour commencer", "La plus populaire", "Meilleur prix"],
    current: "Offre actuelle",
    choose: "Choisir l’offre",
    perMonth: "/ mois",
    point: "Point",
  },
} as const;

export default async function ProfilePage({ params }: Props) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();

  const language = toLocale(locale);
  const dictionary = dictionaries[language];
  const copy = profileCopy[language];
  const planStates: PlanCardState[] = [
    { type: "current", badgeLabel: copy.badges[0], actionLabel: copy.current },
    { type: "available", badgeLabel: copy.badges[1], actionLabel: copy.choose },
    { type: "popular", badgeLabel: copy.badges[2], actionLabel: copy.choose },
    { type: "bestValue", badgeLabel: copy.badges[3], actionLabel: copy.choose },
  ];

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
              <IdentityCard name="Example" email="Example@gmail.com" />
              <AccountInformationCard
                title={copy.information}
                description={copy.informationDescription}
                updateLabel={copy.update}
                fields={[
                  { label: copy.username, value: "Example" },
                  { label: copy.email, value: "Example@gmail.com" },
                ]}
              />
            </section>
            <section className={styles.plans} aria-label={copy.eyebrow}>
              {copy.plans.map((plan, index) => (
                <PlanCard
                  key={plan.name}
                  name={plan.name}
                  price={plan.price}
                  perMonth={copy.perMonth}
                  description={plan.description}
                  features={[1, 2, 3, 4].map((point) => `${copy.point} ${point} Information`)}
                  state={planStates[index]}
                />
              ))}
            </section>
          </div>
        </ProfileAuthGuard>
      </main>
      <Footer dictionary={dictionary.footer} locale={language} />
    </div>
  );
}
