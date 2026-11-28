import { useState } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import Studio from './components/Studio';
import Hardware from './components/Hardware';
import Footer from './components/Footer';
import { AuthProvider } from './lib/auth';

type Page = 'studio' | 'hardware';

function Shell() {
  const [page, setPage] = useState<Page>('studio');

  const navigate = (p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50/60 via-white to-white">
      <Header page={page} onNavigate={navigate} />
      {page === 'studio' ? (
        <>
          <Hero onCta={() => window.scrollTo({ top: 520, behavior: 'smooth' })} />
          <Studio
            onSignIn={() => window.dispatchEvent(new CustomEvent('assignmint:signin'))}
          />
        </>
      ) : (
        <Hardware />
      )}
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Shell />
    </AuthProvider>
  );
}
