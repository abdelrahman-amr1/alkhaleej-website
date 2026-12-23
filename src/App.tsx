import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminPage } from './components/AdminPage';
import { ContactSection } from './components/ContactSection';
import { FleetMenuSection } from './components/FleetMenuSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { MaintenancePage } from './components/MaintenancePage';
import { Navbar } from './components/Navbar';
import { ServicesSection } from './components/ServicesSection';
import { Lang } from './data/content';
import { FLEET_CARS, FleetCar } from './data/fleet';

// Set to false to disable maintenance lock regardless of subscription status
const MAINTENANCE_MODE = true;

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');
  const [cars, setCars] = useState<FleetCar[]>(FLEET_CARS);
  const [subscriptionActive, setSubscriptionActive] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(
    () => window.location.pathname.startsWith('/admin') || window.location.hash === '#admin'
  );

  // Sync subscription status so setting SUBSCRIPTION_ACTIVE=true in Vercel unlocks the site automatically
  useEffect(() => {
    if (!MAINTENANCE_MODE) return;
    fetch(`/api/auth?mode=status&v=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.trial?.subscriptionActive === true) {
          setSubscriptionActive(true);
        }
      })
      .catch(() => {
        // Keep maintenance lock active on error
      });
  }, []);

  const showMaintenance = MAINTENANCE_MODE && !subscriptionActive;

  // Sync latest fleet data from public/data/fleet.json (updated by Admin Panel)
  useEffect(() => {
    fetch(`/data/fleet.json?v=${Date.now()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setCars(data as FleetCar[]);
        }
      })
      .catch(() => {
        // Fallback to bundled FLEET_CARS
      });
  }, []);

  useEffect(() => {
    const onPopState = () => {
      setIsAdmin(window.location.pathname.startsWith('/admin') || window.location.hash === '#admin');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = isAdmin ? 'ar' : lang;
    document.documentElement.dir = isAdmin || lang === 'ar' ? 'rtl' : 'ltr';
    if (isAdmin) {
      document.title = 'لوحة الإدارة | شركة الخليج للسيارات';
    } else if (showMaintenance) {
      document.title =
        lang === 'ar'
          ? 'شركة الخليج | الموقع تحت الصيانة — احتفالات رأس السنة 2027'
          : 'Al-Khaleej | Under Maintenance — Happy New Year 2027';
    } else {
      document.title =
        lang === 'ar'
          ? 'شركة الخليج | لخدمات رجال الأعمال والسياحة وإيجار السيارات VIP'
          : 'Al-Khaleej | VIP Car Rental, Tourism & Executive Services in Egypt';
    }
  }, [lang, isAdmin, showMaintenance]);

  const navigateAdmin = (open: boolean) => {
    const targetUrl = open ? '/admin' : '/';
    window.history.pushState({}, '', targetUrl);
    setIsAdmin(open);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isAdmin) {
    return (
      <AdminPage
        initialCars={cars}
        onCarsPublished={(updated) => setCars(updated)}
        onExitAdmin={() => navigateAdmin(false)}
      />
    );
  }

  if (showMaintenance) {
    return (
      <MaintenancePage
        lang={lang}
        onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))}
      />
    );
  }

  return (
    <div className="min-h-screen bg-obsidian-950 text-white">
      <Navbar lang={lang} onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))} />
      <main>
        <Hero lang={lang} />
        <FleetMenuSection lang={lang} cars={cars} />
        <AboutSection lang={lang} />
        <ServicesSection lang={lang} />
        <ContactSection lang={lang} cars={cars} />
      </main>
      <Footer lang={lang} onOpenAdmin={() => navigateAdmin(true)} />
    </div>
  );
}
