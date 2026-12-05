import React from 'react';
import { motion as Motion } from 'framer-motion';

// Data
// Ordered Present → Past (most recent first)
const experiences = [
  {
    year: '2025',
    title: 'Full Stack Web Developer Intern',
    organization: 'TMDD — Saint Louis University',
    period: 'Jan – May 2025',
    type: 'Internship',
    icon: 'fas fa-briefcase',
    impact:
      'Led end-to-end build of a production-ready Inventory Management System — DB design to deployment.',
    highlights: [
      { icon: 'fas fa-layer-group', text: 'Role-based access control & secure auth' },
      { icon: 'fas fa-database',    text: 'Full MySQL schema — inventory & assets' },
      { icon: 'fas fa-sync-alt',    text: 'Real-time CRUD with full audit logging' },
      { icon: 'fas fa-file-export', text: 'PDF & Excel export via DomPDF / PHPOffice' },
    ],
    skills: ['PHP', 'MySQL', 'Bootstrap', 'JavaScript', 'HTML/CSS'],
  },
  {
    year: '2025',
    title: 'Self-Employed Freelance IT Technician & Technical Consultant',
    organization: 'Independent',
    period: 'Aug 2022 – Jun 2025',
    type: 'Freelance',
    icon: 'fas fa-screwdriver-wrench',
    impact:
      'Resolved Java and web project issues for 3+ clients while delivering reliable hardware service and custom PC builds.',
    highlights: [
      { icon: 'fas fa-bug',         text: 'Debugged Java, HTML, CSS & JavaScript codebases' },
      { icon: 'fas fa-tools',       text: 'Hardware servicing: RAM upgrades, Re-paste & deep cleaning' },
      { icon: 'fas fa-desktop',     text: 'Built custom PCs with compatibility and performance tuning' },
      { icon: 'fas fa-user-check',  text: 'Repeat business with 3 of 8 clients returning' },
    ],
    skills: ['Java', 'HTML', 'CSS', 'JavaScript', 'Hardware Support'],
  },
  {
    year: '2024',
    title: 'NaviBot — AI Chatbot',
    organization: 'SAMCIS, Saint Louis University',
    period: 'Aug – Dec 2024',
    type: 'Capstone',
    icon: 'fas fa-robot',
    impact:
      'Fine-tuned a BART model for student enrollment Q&A — achieved 72% accuracy.',
    highlights: [
      { icon: 'fas fa-brain',      text: 'Fine-tuned BART via transfer learning' },
      { icon: 'fas fa-cogs',       text: 'End-to-end data preprocessing pipeline' },
      { icon: 'fas fa-chart-line', text: 'Evaluated with BERTScore, BLEU & ROUGE' },
    ],
    skills: ['Python', 'PyTorch', 'NLP', 'BART', 'scikit-learn'],
  },
  {
    year: '2024',
    title: 'Self-Directed Learning',
    organization: 'Professional Development',
    period: '2024 – Present',
    type: 'Ongoing',
    icon: 'fas fa-laptop-code',
    impact:
      'Actively building modern full-stack skills through hands-on projects and industry certifications.',
    highlights: [
      { icon: 'fas fa-globe',       text: 'Built this portfolio — React, Vite & Tailwind' },
      { icon: 'fas fa-code-branch', text: 'Version control & deploys via GitHub Pages' },
    ],
    skills: ['React', 'Tailwind CSS', 'Vite', 'Git', 'Node.js'],
  },
];

// TimelineCard
function TimelineCard({ exp }) {
  return (
    <div className="bg-surface-container-low rounded-3xl border border-outline-variant/60 overflow-hidden">

      {/* Top colour strip */}
      <div className="h-1 w-full bg-primary" />

      <div className="p-5">

        {/* Row 1 — Type badge + period */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <span className="text-xs font-medium px-3 py-1 rounded-full bg-secondary-container text-on-surface">
            {exp.type}
          </span>
          <span className="text-xs text-on-surface-variant">{exp.period}</span>
        </div>

        {/* Row 2 — Icon + Title + Org */}
        <div className="flex items-start gap-3 mb-3">
          <i className={`${exp.icon} shrink-0 text-primary text-lg mt-1`} aria-hidden="true" />
          <div>
            <h3 className="text-on-surface font-bold text-sm leading-snug">{exp.title}</h3>
            <p className="text-on-surface-variant text-xs mt-0.5">{exp.organization}</p>
          </div>
        </div>

        {/* Row 3 — Impact */}
        <p className="text-on-surface-variant text-sm leading-relaxed mb-4 border-l-2 border-primary/40 pl-4">
          {exp.impact}
        </p>

        {/* Row 4 — Highlights */}
        <ul className="space-y-1 mb-4">
          {exp.highlights.map((h, j) => (
            <li key={j} className="flex items-start gap-2">
              <i className={`${h.icon} text-on-surface-variant text-[10px] mt-0.5 w-3 shrink-0`} />
              <span className="text-on-surface text-xs leading-snug">{h.text}</span>
            </li>
          ))}
        </ul>

        {/* Row 5 — Skills */}
        <div className="flex flex-wrap gap-1.5">
          {exp.skills.map(skill => (
            <span
              key={String(skill)}
              className="px-3 py-1 bg-surface-container text-on-surface-variant text-xs font-medium rounded-full"
            >
              {skill}
            </span>
          ))}
        </div>

      </div>
    </div>
  );
}
// Experience section
export default function Experience() {
  return (
    <Motion.section
      id="experience"
      className="py-16 sm:py-20 relative"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ amount: 0.05, once: true }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="absolute top-0 left-0 right-0 h-px bg-linear-to-r from-transparent via-outline to-transparent" />

      <div className="container mx-auto px-4 sm:px-6 max-w-5xl">

        {/* Heading */}
        <Motion.h2
          className="text-3xl sm:text-4xl font-bold text-on-surface text-center mb-4"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          Experience
        </Motion.h2>
        <Motion.p
          className="text-center text-on-surface-variant text-sm mb-10 sm:mb-14 tracking-wide"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.15, duration: 0.5 }}
        >
          Present → Past
        </Motion.p>

        {/* Timeline */}
        <div className="relative">

          {/* Desktop centre spine */}
          <div className="hidden md:block absolute left-1/2 -translate-x-1/2 top-0 bottom-0 w-px bg-linear-to-b from-primary/60 via-outline/30 to-transparent pointer-events-none" />

          {/* Mobile left-edge spine */}
          <div className="md:hidden absolute left-3 top-0 bottom-0 w-px bg-linear-to-b from-primary/60 via-outline/30 to-transparent pointer-events-none" />

          <div className="space-y-8 md:space-y-6 pb-4">
            {experiences.map((exp, i) => {
              const isLeft = i % 2 === 0; // 0,2,… → left   1,3,… → right
              return (
                <Motion.div
                  key={i}
                  initial={{ opacity: 0, y: 28 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.55, delay: i * 0.13, ease: [0.22, 1, 0.36, 1] }}
                >
                  {/* ── Desktop 3-col grid: [left card | dot+year | right card] ── */}
                  <div className="hidden md:grid md:grid-cols-[1fr_56px_1fr] md:items-start">

                    {/* Left card column */}
                    <div className="pr-4">
                      {isLeft && <TimelineCard exp={exp} />}
                    </div>

                    {/* Centre column — dot + year */}
                    <div className="flex flex-col items-center pt-4 gap-1">
                      <div className="w-4 h-4 rounded-full border-4 border-background bg-primary z-10" />
                      <span className="text-[9px] font-bold text-on-surface-variant tracking-widest uppercase mt-0.5">
                        {exp.year}
                      </span>
                    </div>

                    {/* Right card column */}
                    <div className="pl-4">
                      {!isLeft && <TimelineCard exp={exp} />}
                    </div>
                  </div>

                  {/* ── Mobile single-column ── */}
                  <div className="md:hidden flex items-start gap-4 pl-1">
                    <div className="flex flex-col items-center shrink-0 pt-4">
                      <div className="w-3 h-3 rounded-full border-2 border-background bg-primary z-10" />
                    </div>
                    <div className="flex-1 min-w-0 pb-2">
                      <p className="text-[10px] font-bold text-on-surface-variant tracking-widest uppercase mb-2">
                        {exp.year} · {exp.period}
                      </p>
                      <TimelineCard exp={exp} />
                    </div>
                  </div>
                </Motion.div>
              );
            })}
          </div>

          {/* Spine end cap */}
          <div className="hidden md:flex justify-center mt-1">
            <div className="w-2 h-2 rounded-full bg-surface-variant/40" />
          </div>
        </div>
      </div>
    </Motion.section>
  );
}
