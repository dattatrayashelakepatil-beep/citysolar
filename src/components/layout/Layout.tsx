import { useEffect, useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Navbar } from '../navigation/Navbar';
import { Footer } from './Footer';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const [showMobileSticky, setShowMobileSticky] = useState(false);

  useEffect(() => {
    if (location.hash) {
      const target = document.querySelector(location.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const onScroll = () => {
      setShowMobileSticky(window.scrollY > 520);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const hideMobileCta = location.pathname === '/contact';

  return (
    <div className="min-h-screen bg-[#F5F4EF] text-[#101412]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#E9A943] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#101412]"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className={location.pathname === '/' ? '' : 'pt-[72px]'}>
        {children}
      </main>

      <Footer />

      {/* Discreet mobile sticky consultation bar (52px tall < 7% viewport height) */}
      {showMobileSticky && !hideMobileCta && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#101412]/96 px-4 py-2.5 md:hidden">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#F5F4EF]">
              Ready for a roof assessment?
            </span>
            <Link
              to="/contact"
              className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 bg-[#E9A943] px-3.5 py-1.5 text-xs font-semibold text-[#101412] whitespace-nowrap"
            >
              Get a Quote
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
