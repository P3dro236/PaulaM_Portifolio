import { useCallback, useState } from 'react';
import EditorialLightbox from './components/EditorialLightbox.jsx';
import Footer from './components/Footer.jsx';
import LookDetailModal from './components/LookDetailModal.jsx';
import TopNav from './components/TopNav.jsx';
import { IDENTITY } from './data/identity.js';
import AboutSection from './sections/AboutSection.jsx';
import AccessoriesSection from './sections/AccessoriesSection.jsx';
import CapsuleOI27Section from './sections/CapsuleOI27Section.jsx';
import ColorPaletteSection from './sections/ColorPaletteSection.jsx';
import ContactSection from './sections/ContactSection.jsx';
import FioreEstateSection from './sections/FioreEstateSection.jsx';
import HeroSection from './sections/HeroSection.jsx';
import RaizesVivasSection from './sections/RaizesVivasSection.jsx';

export default function App() {
  const [lookModal, setLookModal] = useState({
    isOpen: false,
    looks: [],
    activeIndex: 0,
    collectionTitle: '',
    seasonLabel: '',
  });

  const [lightbox, setLightbox] = useState({
    isOpen: false,
    items: [],
    activeIndex: 0,
    title: '',
  });

  const handleOpenLook = useCallback((collection, index) => {
    setLightbox((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
    setLookModal({
      isOpen: true,
      looks: collection.looks,
      activeIndex: index,
      collectionTitle: collection.title,
      seasonLabel: collection.season,
    });
  }, []);

  const handleCloseLook = useCallback(() => {
    setLookModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleNavigateLook = useCallback((nextIndex) => {
    setLookModal((prev) => ({ ...prev, activeIndex: nextIndex }));
  }, []);

  const handleOpenLightbox = useCallback(({ title, items, activeIndex = 0 }) => {
    setLookModal((prev) => (prev.isOpen ? { ...prev, isOpen: false } : prev));
    setLightbox({
      isOpen: true,
      title,
      items,
      activeIndex,
    });
  }, []);

  const handleCloseLightbox = useCallback(() => {
    setLightbox((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const handleNavigateLightbox = useCallback((nextIndex) => {
    setLightbox((prev) => ({ ...prev, activeIndex: nextIndex }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink-primary">
      <TopNav />

      <main className="flex-1">
        <HeroSection />
        {IDENTITY.showAboutSection && <AboutSection />}
        <ColorPaletteSection />
        <CapsuleOI27Section onOpenLook={handleOpenLook} />
        <FioreEstateSection
          onOpenLook={handleOpenLook}
          onOpenLightbox={handleOpenLightbox}
        />
        <RaizesVivasSection onOpenLightbox={handleOpenLightbox} />
        <AccessoriesSection onOpenLightbox={handleOpenLightbox} />
        <ContactSection />
      </main>

      <Footer />

      <LookDetailModal
        isOpen={lookModal.isOpen}
        looks={lookModal.looks}
        activeIndex={lookModal.activeIndex}
        collectionTitle={lookModal.collectionTitle}
        seasonLabel={lookModal.seasonLabel}
        onClose={handleCloseLook}
        onNavigate={handleNavigateLook}
      />

      <EditorialLightbox
        isOpen={lightbox.isOpen}
        items={lightbox.items}
        activeIndex={lightbox.activeIndex}
        title={lightbox.title}
        onClose={handleCloseLightbox}
        onNavigate={handleNavigateLightbox}
      />
    </div>
  );
}
