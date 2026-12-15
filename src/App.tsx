import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { ContactSection } from './components/ContactSection';
import { FleetMenuSection } from './components/FleetMenuSection';
import { Footer } from './components/Footer';
import { Hero } from './components/Hero';
import { Navbar } from './components/Navbar';
import { ServicesSection } from './components/ServicesSection';
import { Lang } from './data/content';

export default function App() {
  const [lang, setLang] = useState<Lang>('ar');

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.title =
      lang === 'ar'
        ? 'شركة الخليج | لخدمات رجال الأعمال والسياحة وإيجار السيارات VIP'
        : 'Al-Khaleej | VIP Car Rental, Tourism & Executive Services in Egypt';
  }, [lang]);

  return (
    <div className="min-h-screen bg-obsidian-950 text-white">
      <Navbar lang={lang} onToggleLang={() => setLang((l) => (l === 'ar' ? 'en' : 'ar'))} />
      <main>
        <Hero lang={lang} />
        <FleetMenuSection lang={lang} />
        <AboutSection lang={lang} />
        <ServicesSection lang={lang} />
        <ContactSection lang={lang} />
      </main>
      <Footer lang={lang} />
    </div>
  );
}
