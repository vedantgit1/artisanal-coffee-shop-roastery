import React from 'react';
import { Hero, Features, Gallery, Testimonials, Cta, Footer, Navbar } from './sections';
import { content } from './content';
import './index.css';

export default function App() {
  return (
    <div style={{ background: '#FAF6F0', color: '#2C1A11', minHeight: '100vh', fontFamily: "'DM Sans', system-ui, sans-serif" }}>
      <a href="#top" className="bx-skip">Skip to content</a>
      <Navbar brand={content.brand.name} links={[{ label: 'Features', href: '#features' }, { label: 'Gallery', href: '#gallery' }, { label: 'Testimonials', href: '#testimonials' }]} cta={content.nav.cta} announce={content.nav.announcement} />
      <main id="main">
        <Hero content={content.hero} />
        <Features content={content.features} />
        <Gallery content={content.gallery} />
        <Testimonials content={content.testimonials} />
        <Cta content={content.cta} />
      </main>
      <Footer content={content.footer} brand={content.brand.name} />
    </div>
  );
}
