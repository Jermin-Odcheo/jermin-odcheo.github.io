// src/js/components/Certifications.jsx
import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { motion as Motion, AnimatePresence } from 'framer-motion';
import { staggerContainer, fadeInUp } from './animations.js';
import { GlobalWorkerOptions, getDocument } from 'pdfjs-dist';
import PdfJsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?worker';

// Certificate assets
import certHTB from '../../assets/certificates/Certificate-frankensteinz.pdf';
import certTHM from '../../assets/certificates/THM-3YAANKUEPF.pdf';
import certUdemyAI from '../../assets/certificates/UC-0497434b-3c91-4447-b8a1-9044d7dbeaad.pdf';
import certUdemyPython from '../../assets/certificates/UC-171e9dab-d53d-4b66-a57a-55e93a3cf0a5.pdf';
import certUdemyWeb from '../../assets/certificates/UC-9ebeab56-a4f1-4d4f-a1a7-1cfbb0901a8a.pdf';
import certIntern from '../../assets/certificates/COC.pdf';
import certIBM from '../../assets/certificates/IBMDesign20260503-31-iopaax.pdf';

// Modal animation variants
const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } },
  exit: { opacity: 0, transition: { duration: 0.18 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 8 },
  visible: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, scale: 0.96, y: 8, transition: { duration: 0.18, ease: [0.4, 0, 1, 1] } },
};

/**
 * @typedef {Object} CertificateBase
 * @property {string} id
 * @property {string} platform
 * @property {string} title
 * @property {string | {}} file
 * @property {string} icon
 * @property {string} tag
 * @property {[string, string]} colors
 * @property {string} description
 */

/**
 * @typedef {CertificateBase & {
 *  preview: string,
 *  full: string | null,
 *  tags: string[]
 * }} CertificateState
 */

/**
 * @typedef {Object} PdfRenderResult
 * @property {string} id
 * @property {string} preview
 * @property {string} full
 */

// Base certificate data
/** @type {CertificateBase[]} */
const baseCertificates = [
  {
    id: 'ibm-certificate',
    platform: 'IBM',
    title: 'Data Analytics',
    file: certIBM,
    icon: 'fas fa-lightbulb',
    tag: 'Data Analytics',
    colors: ['var(--md-primary)', 'var(--md-primary-container)'],
    description: 'IBM Data Analytics covering data analysis tools and techniques.',
  },
  {
    id: 'internship',
    platform: 'Saint Louis University',
    title: 'Certificate Internship',
    file: certIntern,
    icon: 'fas fa-school',
    tag: 'Full Stack Developer',
    colors: ['var(--md-secondary)', 'var(--md-secondary-container)'],
    description: 'Certificate of completion for the Full Stack Web Developer Internship at Saint Louis University.',
  },
  {
    id: 'thm-hackfinity',
    platform: 'TryHackMe',
    title: 'Hackfinity',
    file: certTHM,
    icon: 'fas fa-lock',
    tag: 'Cybersecurity',
    colors: ['var(--md-error)', 'var(--md-tertiary)'],
    description: 'TryHackMe certificate for participating in the Hackfinity challenge event.',
  },
  {
    id: 'htb-eldoria',
    platform: 'HackTheBox',
    title: 'Tales of Eldoria',
    file: certHTB,
    icon: 'fas fa-shield-alt',
    tag: 'Cybersecurity',
    colors: ['var(--md-success)', 'var(--md-primary)'],
    description: 'HackTheBox certificate for completing the Tales of Eldoria challenge series.',
  },
  {
    id: 'udemy-ai',
    platform: 'Udemy',
    title: 'AI',
    file: certUdemyAI,
    icon: 'fas fa-brain',
    tag: 'Artificial Intelligence',
    colors: ['var(--md-tertiary)', 'var(--md-primary)'],
    description: 'Udemy completion certificate for foundational AI concepts and practical applications.',
  },
  {
    id: 'udemy-python',
    platform: 'Udemy',
    title: 'Python',
    file: certUdemyPython,
    icon: 'fab fa-python',
    tag: 'Programming',
    colors: ['var(--md-secondary)', 'var(--md-primary)'],
    description: 'Udemy completion certificate covering Python fundamentals and real-world exercises.',
  },
  {
    id: 'udemy-web',
    platform: 'Udemy',
    title: 'Web Development',
    file: certUdemyWeb,
    icon: 'fas fa-code',
    tag: 'Frontend/Backend',
    colors: ['var(--md-primary)', 'var(--md-secondary)'],
    description: 'Udemy completion certificate for modern frontend and backend web development.',
  },
];

// Helpers
const generatePlaceholder = (title, platform, accentFrom, accentTo) => {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');

  const resolveColor = (color) => {
    const token = color.match(/^var\((--[^)]+)\)$/);
    return token ? getComputedStyle(document.documentElement).getPropertyValue(token[1]).trim() : color;
  };
  const bg = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  bg.addColorStop(0, resolveColor('var(--md-surface-container-low)'));
  bg.addColorStop(1, resolveColor('var(--md-surface-container-high)'));
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const accent = ctx.createLinearGradient(0, 0, canvas.width, 0);
  accent.addColorStop(0, resolveColor(accentFrom));
  accent.addColorStop(1, resolveColor(accentTo));
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, canvas.width, 6);

  ctx.fillStyle = resolveColor('var(--md-on-surface)');
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, canvas.width / 2, 195);

  ctx.font = '18px system-ui, sans-serif';
  ctx.fillStyle = resolveColor('var(--md-on-surface-variant)');
  ctx.fillText(platform, canvas.width / 2, 232);

  ctx.strokeStyle = resolveColor('var(--md-outline-variant)');
  ctx.lineWidth = 1;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  return canvas.toDataURL('image/png');
};

const renderPdfToDataUrl = async (fileUrl, scale = 1.2) => {
  const pdf = await getDocument(fileUrl).promise;
  const page = await pdf.getPage(1);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
  const url = canvas.toDataURL('image/png');
  canvas.width = 0;
  canvas.height = 0;
  return url;
};

// Component
export default function Certifications() {
  const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });

  /** @type {[CertificateState | null, React.Dispatch<React.SetStateAction<CertificateState | null>>]} */
  const [previewCert, setPreviewCert] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef(null);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);

  const openPreview = (certificate, trigger) => {
    triggerRef.current = trigger;
    setPreviewCert(certificate);
  };

  useEffect(() => {
    if (!previewCert) return;

    const previousOverflow = document.body.style.overflow;
    const closeButton = dialogRef.current?.querySelector('[data-dialog-close]');
    document.body.style.overflow = 'hidden';
    closeButton?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setPreviewCert(null);
        return;
      }

      if (event.key !== 'Tab') return;
      const controls = dialogRef.current?.querySelectorAll('button:not([disabled]), a[href]');
      if (!controls?.length) return;
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      triggerRef.current?.focus();
    };
  }, [previewCert]);

  useEffect(() => {
    try {
      if (!GlobalWorkerOptions.workerPort) {
        GlobalWorkerOptions.workerPort = new PdfJsWorker();
      }
    } catch (e) {
      console.warn('PDF.js worker setup failed, using placeholders.', e);
    }
  }, []);

  // >>> FIXED TYPING HERE <<<
  /** @type {[CertificateState[], React.Dispatch<React.SetStateAction<CertificateState[]>>]} */
  const [certificates, setCertificates] = useState(
      () =>
          baseCertificates.map((c) => ({
            ...c,
            preview: generatePlaceholder(c.title, c.platform, c.colors[0], c.colors[1]),
            full: null,
            tags: [c.platform, c.tag],
          }))
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      /** @type {PromiseSettledResult<PdfRenderResult>[]} */
      const results = await Promise.allSettled(
          baseCertificates.map(async (c) => ({
            id: c.id,
            preview: await renderPdfToDataUrl(c.file, 0.9),
            full: await renderPdfToDataUrl(c.file, 1.8),
          }))
      );
      if (cancelled) return;
      setCertificates((prev) =>
          prev.map((c) => {
            const r = results.find(
                (x) => x.status === 'fulfilled' && x.value.id === c.id
            );
            return r && r.status === 'fulfilled'
                ? { ...c, preview: r.value.preview, full: r.value.full }
                : c;
          })
      );
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const selectCertificate = (index, buttonEl) => {
    setActiveIndex(index);
    // Scroll only from explicit user interaction, never on mount.
    buttonEl?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  /** @type {CertificateState | undefined} */
  const active = certificates[activeIndex];
  /** @type {string[]} */
  const activeTags = active?.tags ? Array.from(active.tags) : [];
  /** @type {string[]} */
  const previewTags = previewCert?.tags ? Array.from(previewCert.tags) : [];

  return (
      <Motion.section
          ref={ref}
          id="certifications"
          className="py-16 sm:py-20 relative"
          initial="hidden"
          animate={inView ? 'visible' : 'hidden'}
          variants={staggerContainer}
      >
        {/* Divider */}
        <div className="container mx-auto px-4 sm:px-6 max-w-6xl">

          {/* ── Header ── */}
          <Motion.div
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-12 sm:mb-16"
              variants={fadeInUp}
          >
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-on-surface leading-tight">
                Certifications
              </h2>
            </div>
            <span className="text-tertiary text-sm font-mono tabular-nums">
            {String(certificates.length).padStart(2, '0')} Certificates
          </span>
          </Motion.div>

          {/* ── Main layout: featured + index ── */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 sm:gap-8">

            {/* Featured card */}
            <Motion.div variants={fadeInUp}>
              <button
                  type="button"
                  aria-label={`Preview ${active?.platform}: ${active?.title}`}
                  className="relative block w-full text-left rounded-3xl overflow-hidden group border border-outline-variant/50 hover:border-outline transition-colors duration-300 bg-surface-container-low"
                  style={{ aspectRatio: '16 / 9' }}
                  onClick={(event) => openPreview(active, event.currentTarget)}
              >
                <div
                    className="absolute inset-0 opacity-60"
                    style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${active?.colors?.[0]} 12%, transparent), color-mix(in srgb, ${active?.colors?.[1]} 12%, transparent))` }}
                />
                <img
                    src={active?.preview}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 w-full h-full object-cover scale-105 blur-xl opacity-35"
                />
                <img
                    src={active?.preview}
                    alt={`${active?.platform} – ${active?.title}`}
                    loading="lazy"
                    className="relative z-10 w-full h-full object-contain p-1.5 sm:p-2 transition-transform duration-500 group-hover:scale-[1.01]"
                />
                <div className="absolute inset-0 z-20 bg-linear-to-t from-black/72 via-black/12 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 z-30 p-5 sm:p-6 flex items-end justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <i className={`${active?.icon} text-white text-xs`} aria-hidden="true" />
                      <span className="text-white text-sm font-medium">
                      {active?.platform}
                    </span>
                    </div>
                    <h3
                        className="text-white text-lg sm:text-xl font-bold leading-snug max-w-sm"
                        style={{ textShadow: '0 2px 8px rgba(0, 0, 0, 0.7)' }}
                    >
                      {active?.title}
                    </h3>
                    <p className="text-white/85 text-xs sm:text-sm mt-1.5 max-w-xs leading-relaxed line-clamp-2 hidden sm:block">
                      {active?.description}
                    </p>
                  </div>
                  <span className="shrink-0 text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity duration-300">Open preview</span>
                </div>
              </button>

              {/* Tags */}
              <div className="flex flex-wrap gap-2 mt-3.5">
                {activeTags && activeTags.length > 0 && activeTags.map((t) => (
                    <span
                        key={t}
                        className="px-2.5 py-1 bg-surface-container-low/70 text-on-surface text-xs rounded-full border border-outline-variant/60"
                    >
                  {t}
                </span>
                ))}
              </div>
            </Motion.div>

            {/* Index list */}
            <Motion.div
                ref={listRef}
                variants={fadeInUp}
                className="flex flex-col gap-2 overflow-y-auto max-h-95 lg:max-h-none pr-0.5"
                style={{ scrollbarWidth: 'thin', scrollbarColor: 'var(--md-outline-variant) transparent' }}
            >
              {
                certificates.map((cert, i) => {
                const isActive = i === activeIndex;
                const buttonClass = [
                  'w-full text-left rounded-2xl border flex items-center gap-3 p-3 transition-colors focus-visible:ring-2 focus-visible:ring-primary',
                  isActive
                      ? 'bg-primary-container border-primary text-on-primary-container'
                      : 'bg-transparent border-outline-variant/50 text-on-surface hover:bg-surface-container-low',
                ].join(' ');
                const titleClass = 'text-sm font-semibold leading-tight truncate';
                const indexClass = 'text-xs tabular-nums font-mono shrink-0 text-on-surface-variant';
                return (
                    <button
                        key={cert.id}
                        data-active={isActive}
                        aria-pressed={isActive}
                        onClick={(e) => selectCertificate(i, e.currentTarget)}
                        className={buttonClass}
                    >
                      <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0 bg-surface-container">
                        <img
                            src={cert.preview}
                            alt=""
                            loading="lazy"
                            className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={titleClass}>
                          {cert.title}
                        </p>
                        <p className="text-on-surface-variant text-xs mt-0.5 truncate">{cert.platform}</p>
                      </div>
                      <span className={indexClass}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                    </button>
                );
              })}
            </Motion.div>

          </div>

          {/* Mobile dot nav */}
          <div className="flex items-center justify-center gap-2 mt-5 lg:hidden">
            {certificates.map((_, i) => {
              const dotClass = [
                'min-w-11 min-h-11 flex items-center justify-center rounded-full transition-colors',
                i === activeIndex
                ? 'bg-primary-container text-on-primary-container'
                : 'bg-transparent hover:bg-surface-container text-on-surface-variant',
              ].join(' ');
              return (
                  <button
                      key={i}
                      type="button"
                      aria-pressed={i === activeIndex}
                      onClick={() => selectCertificate(i)}
                      aria-label={`Certificate ${i + 1}`}
                      className={dotClass}
                  ><span aria-hidden="true" className={`block rounded-full ${i === activeIndex ? 'w-5 h-1.5 bg-primary' : 'w-1.5 h-1.5 bg-outline'}`} /></button>
              );
            })}
          </div>

        </div>

        {/* ── Modal ── */}
        <AnimatePresence>
          {Boolean(previewCert) && (
              <Motion.div
                  className="fixed inset-0 bg-black/55 flex items-center justify-center z-60 p-3 sm:p-6"
                  variants={backdropVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  onClick={(event) => {
                    if (event.target === event.currentTarget) setPreviewCert(null);
                  }}
              >
                <Motion.div
                    ref={dialogRef}
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="certificate-dialog-title"
                    tabIndex={-1}
                    className="bg-surface-container-high border border-outline-variant rounded-3xl w-full max-w-3xl overflow-hidden shadow-xl"
                    variants={modalVariants}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-outline-variant">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                        <i className={`${previewCert.icon} text-[11px]`} aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <p id="certificate-dialog-title" className="text-on-surface font-semibold text-sm leading-tight truncate">{previewCert.title}</p>
                        <p className="text-on-surface-variant text-xs">{previewCert.platform}</p>
                      </div>
                    </div>
                    <button
                        onClick={() => setPreviewCert(null)}
                        data-dialog-close
                        className="ml-3 shrink-0 w-11 h-11 rounded-full bg-surface-container-low hover:bg-surface-variant flex items-center justify-center text-on-surface-variant hover:text-on-surface transition-colors"
                        aria-label="Close preview"
                    >
                      <i className="fas fa-times text-xs" />
                    </button>
                  </div>

                  <div className="bg-surface flex items-center justify-center p-3 sm:p-4 overflow-auto">
                    <img
                        src={previewCert.full || previewCert.preview}
                        alt={`${previewCert.platform} – ${previewCert.title}`}
                        loading="lazy"
                        className="w-full max-w-full max-h-[70vh] object-contain rounded-lg"
                    />
                  </div>

                  <div className="px-4 sm:px-5 py-3 border-t border-outline-variant flex items-center gap-2 flex-wrap">
                    {previewTags && previewTags.length > 0 && previewTags.map((t) => (
                        <span
                            key={t}
                            className="px-2 py-0.5 bg-surface-container-low text-on-surface-variant text-xs rounded-full border border-outline-variant/50"
                        >
                    {t}
                  </span>
                    ))}
                  </div>
                </Motion.div>
              </Motion.div>
          )}
        </AnimatePresence>
      </Motion.section>
  );
}