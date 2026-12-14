import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { COMPANY_CONFIG } from '../../config/company';

const SOLUTION_LINKS = [
  {
    to: '/residential',
    title: 'Residential Solar',
    summary: 'Architectural rooftop arrays and evening battery autonomy for homes.',
    enabled: COMPANY_CONFIG.supportedSectors.residential,
  },
  {
    to: '/commercial',
    title: 'Commercial Solar',
    summary: 'Daytime load alignment for offices, retail, and hospitality buildings.',
    enabled: COMPANY_CONFIG.supportedSectors.commercial,
  },
  {
    to: '/industrial',
    title: 'Industrial Solar',
    summary: 'High-capacity rooftop infrastructure for manufacturing and logistics.',
    enabled: COMPANY_CONFIG.supportedSectors.industrial,
  },
].filter((item) => item.enabled);

export function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [solutionsOpen, setSolutionsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const isHeroPage = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSolutionsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSolutionsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSolutionsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onOutsideClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isSolutionActive = ['/residential', '/commercial', '/industrial'].includes(
    location.pathname,
  );
  const solidHeader = scrolled || !isHeroPage || mobileOpen;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        solidHeader
          ? 'border-b border-white/12 bg-[#14263A]/98 text-[#F5F3ED]'
          : 'border-b border-white/10 bg-[#14263A]/70 text-[#F5F3ED] backdrop-blur-sm'
      }`}
    >
      <div className="mx-auto flex h-[72px] max-w-[1360px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          className="font-display flex shrink-0 items-center gap-3 text-[16px] font-semibold tracking-[0.16em] text-[#FFFFFF] whitespace-nowrap"
        >
          <span className="grid h-4 w-4 grid-cols-2 gap-[2px]" aria-hidden="true">
            <span className="bg-[#F0643B]" />
            <span className="bg-[#F3C969]" />
            <span className="bg-[#FFFFFF]/80" />
            <span className="bg-[#F0643B]" />
          </span>
          {COMPANY_CONFIG.brandName}
        </Link>

        {/* Zone 2: Primary Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-8 md:flex"
        >
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setSolutionsOpen((prev) => !prev)}
              aria-expanded={solutionsOpen}
              aria-haspopup="true"
              className={`flex items-center gap-1.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                isSolutionActive || solutionsOpen
                  ? 'text-[#F0643B]'
                  : 'text-[#F5F3ED]/88 hover:text-[#FFFFFF]'
              }`}
            >
              Solutions
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-200 ${
                  solutionsOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {solutionsOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-0 top-full mt-2 w-[340px] border border-white/15 bg-[#14263A] p-2"
                >
                  {SOLUTION_LINKS.map((item) => {
                    const active = location.pathname === item.to;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className={`block border-l-2 px-4 py-3.5 transition-colors ${
                          active
                            ? 'border-[#F0643B] bg-[#0D1B2A] text-[#FFFFFF]'
                            : 'border-transparent text-[#F5F3ED] hover:border-[#F0643B]/60 hover:bg-[#0D1B2A]/70'
                        }`}
                      >
                        <div className="flex items-center justify-between text-sm font-medium">
                          <span>{item.title}</span>
                          <ArrowRight
                            className={`h-3.5 w-3.5 ${active ? 'text-[#F0643B]' : 'opacity-65'}`}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#D7DFE5]/75">
                          {item.summary}
                        </p>
                      </Link>
                    );
                  })}
                  <div className="mt-1 border-t border-white/12 px-4 py-2.5">
                    <Link
                      to="/calculator"
                      className="flex items-center justify-between font-mono-tech text-xs text-[#F3C969] hover:underline"
                    >
                      <span>Solar Savings Calculator</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {[
            { to: '/technology', label: 'Technology' },
            { to: '/projects', label: 'Projects' },
            { to: '/about', label: 'About' },
            { to: '/contact', label: 'Contact' },
          ].map((link) => {
            const active =
              location.pathname === link.to ||
              (link.to === '/projects' && location.pathname.startsWith('/projects/'));
            return (
              <Link
                key={link.to}
                to={link.to}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'text-[#FFFFFF]'
                    : 'text-[#F5F3ED]/82 hover:text-[#FFFFFF]'
                }`}
              >
                {link.label}
                {active && (
                  <span
                    className="absolute inset-x-0 -bottom-0.5 h-[2px] bg-[#F0643B]"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Mobile Menu Trigger */}
        <div className="flex shrink-0 items-center gap-3">
          <Link
            to="/contact"
            className="hidden items-center gap-2 bg-[#F0643B] px-5 py-2.5 text-xs font-semibold tracking-wider text-[#FFFFFF] uppercase whitespace-nowrap shrink-0 transition-colors hover:bg-[#d9542e] md:inline-flex"
          >
            Get a Quote
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-11 w-11 items-center justify-center border border-white/20 text-[#F5F3ED] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Dedicated Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="border-t border-white/12 bg-[#14263A] px-6 pb-8 pt-4 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-white/10">
              <div className="py-3">
                <p className="font-mono-tech mb-2 text-[11px] tracking-widest text-[#D7DFE5]/65 uppercase">
                  Solar Solutions
                </p>
                <div className="flex flex-col gap-1">
                  {SOLUTION_LINKS.map((item) => (
                    <Link
                      key={item.to}
                      to={item.to}
                      className="flex min-h-[44px] items-center justify-between text-base font-medium text-[#F5F3ED]"
                    >
                      <span>{item.title}</span>
                      <ArrowRight className="h-4 w-4 text-[#F0643B]" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>

              {[
                { to: '/technology', label: 'Technology' },
                { to: '/projects', label: 'Projects' },
                { to: '/calculator', label: 'Savings Calculator' },
                { to: '/about', label: 'About' },
                { to: '/contact', label: 'Contact' },
              ].map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className="flex min-h-[48px] items-center justify-between text-base font-medium text-[#F5F3ED]"
                >
                  <span>{item.label}</span>
                  <ArrowRight className="h-4 w-4 text-[#D7DFE5]/60" aria-hidden="true" />
                </Link>
              ))}
            </nav>

            <div className="mt-6">
              <Link
                to="/contact"
                className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#F0643B] px-5 py-3 text-sm font-semibold text-[#FFFFFF]"
              >
                Get a Solar Assessment
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
