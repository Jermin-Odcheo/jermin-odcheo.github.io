import React, {Suspense, useCallback, useEffect, useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {useInView} from 'react-intersection-observer';
import {motion as Motion, MotionConfig} from 'framer-motion';
import emailjs from '@emailjs/browser';
import {EMAILJS_CONFIG} from '../config/emailjs.js';
import {scrollToPageSection} from '../config/scroll.js';
import '../index.css';

// Shared components/utilities
import {StaggeredContainer, AppReadyContext, HeroAnimated} from './components/Animated.jsx';
import InteractiveBackground from './components/InteractiveBackground.jsx';
import {staggerContainer, fadeInUp, fadeInLeft, fadeInRight, staggerItem} from './components/animations.js';

// Lazy-loaded sections
const Experience = React.lazy(() => import('./components/Experience.jsx'));
const Projects = React.lazy(() => import('./components/Projects.jsx'));
const Certifications = React.lazy(() => import('./components/Certifications.jsx'));

// Assets
import profileImage from '../assets/profile/profile.png';
import resumePdf from '../assets/resume/odcheo_resume.pdf';

const NAV_SECTIONS = ['experience', 'projects', 'certifications', 'contact'];

const SOCIAL_LINKS = [
    {icon: 'fab fa-github', href: 'https://github.com/Jermin-Odcheo', label: 'GitHub'},
    {
        icon: 'fab fa-linkedin',
        href: 'https://linkedin.com/in/jerminodcheo',
        label: 'LinkedIn'
    },
    {icon: 'fas fa-envelope', href: 'mailto:jerminbodcheo@gmail.com', label: 'Email'},
];

const CONTACT_LINKS = [
    {
        href: 'mailto:jerminbodcheo@gmail.com',
        icon: 'fas fa-envelope',
        title: 'Email',
        description: 'jerminbodcheo@gmail.com'
    },
    {
        href: 'https://linkedin.com/in/jerminodcheo',
        icon: 'fab fa-linkedin',
        title: 'LinkedIn',
        description: 'Connect with me',
        target: '_blank'
    },
    {
        href: 'https://github.com/Jermin-Odcheo',
        icon: 'fab fa-github',
        title: 'GitHub',
        description: 'View my code',
        target: '_blank'
    },
];

const ACHIEVEMENTS = [
    'AI chatbot with 72% accuracy',
    'Led inventory system development',
    'Full-stack web projects',
];

const SKILLS = [
    {name: 'Python', icon: 'fab fa-python'},
    {name: 'Java', icon: 'fab fa-java'},
    {name: 'HTML5/CSS3', icon: 'fab fa-html5'},
    {name: 'JavaScript', icon: 'fab fa-js-square'},
    {name: 'React', icon: 'fab fa-react'},
    {name: 'Node.js', icon: 'fab fa-node-js'},
    {name: 'Tailwind CSS', icon: 'fas fa-wind'},
    {name: 'PHP', icon: 'fab fa-php'},
    {name: 'SQL', icon: 'fas fa-database'},
    {name: 'Git', icon: 'fab fa-git-alt'},
    {name: 'WordPress', icon: 'fab fa-wordpress'},
    {name: 'Joomla', icon: 'fab fa-drupal'},
    {name: 'Bootstrap', icon: 'fab fa-bootstrap'},
    {name: 'Express.js', icon: 'fab fa-node'},
    {name: 'Flask', icon: 'fab fa-python'},
    {name: 'REST API', icon: 'fas fa-cogs'},
    {name: 'MySQL', icon: 'fab fa-server'},
    {name: 'pandas', icon: 'fab fa-python'},
    {name: 'scikit-learn', icon: 'fab fa-python'},
    {name: 'PyTorch', icon: 'fab fa-python'},
    {name: 'XAMPP', icon: 'fab fa-x'},
    {name: 'WAMP', icon: 'fab fa-w'},
    {name: 'VirtualBox', icon: 'fab fa-box'},
    {name: 'Data Analytics', icon: 'fas fa-chart-line'},
];

const SKILL_CATEGORY_BY_NAME = {
    JavaScript: 'languages',
    Python: 'languages',
    Java: 'languages',
    PHP: 'languages',

    'HTML5/CSS3': 'frontend',
    React: 'frontend',
    'Tailwind CSS': 'frontend',
    Bootstrap: 'frontend',

    'Node.js': 'backend',
    'Express.js': 'backend',
    Flask: 'backend',
    'REST API': 'backend',

    MySQL: 'databases',
    SQL: 'databases',

    NumPy: 'data & ML',
    pandas: 'data & ML',
    'scikit-learn': 'data & ML',
    PyTorch: 'data & ML',
    'Data Analytics': 'data & ML',

    Git: 'tools',
    GitHub: 'tools',
    'VS Code': 'tools',
    'Jupyter Notebook': 'tools',

    XAMPP: 'platforms',
    WAMP: 'platforms',
    WordPress: 'platforms',
    Joomla: 'platforms',
    VirtualBox: 'platforms',
};

const SKILL_CATEGORIES = [
    {key: 'languages', title: 'Languages'},
    {key: 'frontend', title: 'Frontend'},
    {key: 'backend', title: 'Backend'},
    {key: 'databases', title: 'Databases'},
    {key: 'data & ML', title: 'Data & ML'},
    {key: 'tools', title: 'Tools'},
    {key: 'platforms', title: 'Platforms / CMS'},
];

const GROUPED_SKILLS = SKILL_CATEGORIES.map((cat) => ({
    ...cat,
    items: SKILLS.filter((s) => SKILL_CATEGORY_BY_NAME[s.name] === cat.key),
}));

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function Navigation() {
    const [isVisible, setIsVisible] = useState(false);
    const [activeSection, setActiveSection] = useState('hero');
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const sectionsRef = useRef([]);
    const lastVisibleRef = useRef(false);
    const lastActiveRef = useRef('hero');

    useEffect(() => {
        sectionsRef.current = Array.from(document.querySelectorAll('section[id]'));
        let rafId = null;

        const handleScroll = () => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
                rafId = null;

                const nextVisible = window.scrollY > 100;
                if (lastVisibleRef.current !== nextVisible) {
                    lastVisibleRef.current = nextVisible;
                    setIsVisible(nextVisible);
                }

                const sections = sectionsRef.current;
                let currentSection = 'hero';

                for (const section of sections) {
                    const rect = section.getBoundingClientRect();
                    const sectionTop = rect.top;
                    const sectionHeight = rect.height;

                    if (sectionTop <= window.innerHeight / 3 && sectionTop + sectionHeight > window.innerHeight / 3) {
                        currentSection = section.id;
                    }
                }

                const scrollPosition = window.scrollY + window.innerHeight;
                const pageHeight = document.documentElement.scrollHeight;
                if (pageHeight - scrollPosition < 100) {
                    currentSection = 'contact';
                }

                if (lastActiveRef.current !== currentSection) {
                    lastActiveRef.current = currentSection;
                    setActiveSection(currentSection);
                }
            });
        };

        handleScroll();

        window.addEventListener('scroll', handleScroll, {passive: true});

        return () => {
            window.removeEventListener('scroll', handleScroll);
            if (rafId) cancelAnimationFrame(rafId);
        };
    }, []);

    const scrollToSection = useCallback((sectionId) => {
        scrollToPageSection(sectionId);
        setIsMobileMenuOpen(false);
    }, []);

    return (
        <nav
            aria-label="Primary navigation"
            className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-[opacity,transform] duration-300 px-4 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
            <div
                className="bg-background/90 backdrop-blur-md rounded-full px-3 sm:px-6 py-2 sm:py-3 border border-outline-variant shadow-2xl">
                {/* Desktop */}
                <div className="hidden sm:flex items-center space-x-8">
                    <button onClick={() => scrollToSection('hero')}
                            className="text-on-surface font-bold text-lg hover:text-on-surface-variant transition-colors">Jermin
                    </button>
                    <div className="flex space-x-6">
                        {NAV_SECTIONS.map((section) => (
                            <button key={section} onClick={() => scrollToSection(section)}
                                    className={`px-3 py-1 rounded-full text-sm transition-all ${activeSection === section ? 'bg-surface-container text-on-surface' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50'}`}>
                                {section.charAt(0).toUpperCase() + section.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>
                {/* Mobile */}
                <div className="sm:hidden flex items-center justify-between">
                    <button onClick={() => scrollToSection('hero')}
                            className="text-on-surface font-bold text-base hover:text-on-surface-variant transition-colors">Jermin
                    </button>
                    <button
                            onClick={() => setIsMobileMenuOpen(o => !o)}
                            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            aria-expanded={isMobileMenuOpen}
                            aria-controls="mobile-navigation"
                            className="text-on-surface p-2 hover:text-on-surface-variant transition-colors">
                        <i className={`fas ${isMobileMenuOpen ? 'fa-times' : 'fa-bars'}`}></i>
                    </button>
                </div>
            </div>
            {isMobileMenuOpen && (
                <div
                    id="mobile-navigation"
                    className="sm:hidden absolute top-full left-0 right-0 mt-2 bg-background/95 backdrop-blur-md rounded-xl border border-outline-variant shadow-2xl overflow-hidden">
                    {NAV_SECTIONS.map((section) => (
                        <button key={section} onClick={() => scrollToSection(section)}
                                className={`w-full text-left px-4 py-3 transition-all border-b border-outline-variant/50 last:border-b-0 ${activeSection === section ? 'bg-surface-container text-on-surface' : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container/50'}`}>
                            {section.charAt(0).toUpperCase() + section.slice(1)}
                        </button>
                    ))}
                </div>
            )}
        </nav>
    );
}

function Hero() {
    const [showResume, setShowResume] = useState(false);
    const [pdfLoadError, setPdfLoadError] = useState(false);
    const [isPdfLoading, setIsPdfLoading] = useState(true);
    const [profileImageError, setProfileImageError] = useState(false);
    const resumeDialogRef = useRef(null);
    const resumeTriggerRef = useRef(null);

    const groupedSkills = GROUPED_SKILLS;

    const resumePreviewUrl = `${resumePdf}#toolbar=1&navpanes=0&scrollbar=1&view=FitH`;

    const handleResumeView = useCallback(() => {
        resumeTriggerRef.current = document.activeElement;
        setShowResume(true);
        setPdfLoadError(false);
        setIsPdfLoading(true);
    }, []);

    useEffect(() => {
        if (!showResume) return;

        const previousOverflow = document.body.style.overflow;
        const closeButton = resumeDialogRef.current?.querySelector('[data-dialog-close]');
        document.body.style.overflow = 'hidden';
        closeButton?.focus();

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') setShowResume(false);
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = previousOverflow;
            resumeTriggerRef.current?.focus();
        };
    }, [showResume]);

    const handleResumeDownload = useCallback(() => {
        const link = document.createElement('a');
        link.href = resumePdf;
        link.download = 'odcheo_resume.pdf';
        link.click();
    }, []);

    const handleResumeViewInNewTab = useCallback(() => window.open(resumePdf, '_blank', 'noopener,noreferrer'), []);

    const handlePdfError = useCallback(() => {
        setPdfLoadError(true);
        setIsPdfLoading(false);
    }, []);

    return (
        <section id="hero" className="min-h-screen flex flex-col relative overflow-visible">
            <div
                className="flex-1 flex items-center container mx-auto px-4 sm:px-8 lg:px-12 relative z-10 py-8 sm:py-12">
                <div
                    className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start lg:items-center w-full max-w-7xl mx-auto">
                    <HeroAnimated animation="fadeInLeft" className="text-center lg:text-left space-y-5 sm:space-y-6">
                        <HeroAnimated animation="scaleIn" delay={400}
                                      className="flex flex-col sm:flex-row flex-wrap justify-center lg:justify-start items-center gap-4">
                                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden bg-primary-container text-on-primary-container flex items-center justify-center shrink-0 text-3xl font-semibold tracking-wide">
                                {profileImageError ? (
                                    <span aria-label="Jermin Odcheo">JO</span>
                                ) : (
                                    <img
                                        src={profileImage}
                                        alt="Jermin Odcheo"
                                        className="w-full h-full object-cover"
                                        onError={() => setProfileImageError(true)}
                                    />
                                )}
                            </div>

                            <div className="flex flex-col items-center lg:items-start gap-3">
                                <HeroAnimated delay={200} className="flex justify-center lg:justify-start">
                                    <div
                                        className="bg-success/10 border border-success/40 rounded-full px-4 py-1.5 sm:px-5 sm:py-2 flex items-center space-x-2">
                                        <div className="w-2 h-2 bg-success rounded-full shrink-0"></div>
                                        <span
                                            className="text-success font-medium text-xs sm:text-sm">Available for Employment
                                        </span>
                                    </div>
                                </HeroAnimated>

                                <HeroAnimated delay={600} className="flex items-center space-x-3">
                                    {SOCIAL_LINKS.map(({icon, href, label}) => (
                                        <a
                                            key={label}
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={label}
                                            className="w-11 h-11 rounded-full bg-secondary-container text-on-surface flex items-center justify-center transition-colors hover:bg-primary-container hover:text-on-primary-container"
                                        >
                                            <i className={`${icon} text-sm sm:text-base`}></i>
                                        </a>
                                    ))}
                                </HeroAnimated>
                            </div>
                        </HeroAnimated>

                        <HeroAnimated delay={500}>
                            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-on-surface mb-2">Jermin
                                Odcheo</h1>
                            <div className="h-1 bg-primary-container rounded-full mx-auto lg:mx-0 w-16 my-3"></div>
                            <p className="text-lg sm:text-xl lg:text-2xl text-primary font-medium mb-3">Full-Stack Developer</p>
                            <div
                                className="flex flex-wrap items-center justify-center lg:justify-start gap-x-4 gap-y-1 text-on-surface-variant text-xs sm:text-sm">
                                <div className="flex items-center space-x-1.5">
                                    <i className="fas fa-map-marker-alt text-xs"></i>
                                    <span>Philippines/Australia</span>
                                </div>
                                <div className="flex items-center space-x-1.5">
                                    <i className="fas fa-graduation-cap text-xs"></i>
                                    <span>BSIT Graduate</span>
                                </div>
                            </div>
                        </HeroAnimated>

                        <HeroAnimated delay={700}
                                      className="bg-surface-container-low rounded-3xl p-5 sm:p-6 border border-outline-variant/60">
                            <h3 className="text-on-surface font-semibold mb-2 flex items-center text-sm sm:text-base">
                                <i className="fas fa-user mr-2"></i>Summary
                            </h3>
                            <p className="text-on-surface-variant leading-relaxed text-xs sm:text-sm text-center lg:text-left">
                                IT graduate from Saint Louis University with hands-on full-stack and AI experience. Led
                                the development of a production-ready inventory system with role-based access and
                                real-time CRUD during my internship. I fine-tuned an AI chatbot using BART
                                models to handle enrollment-related questions. Skilled in React, PHP, and Python, with
                                experience in machine learning, data analytics, and scalable solutions.</p>
                        </HeroAnimated>
                        {/* Education & Achievements Row */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <HeroAnimated delay={500}
                                          className="bg-surface-container-low rounded-3xl p-5 border border-outline-variant/60">
                                <h3 className="text-on-surface font-semibold mb-3 flex items-center text-base">
                                    <i className="fas fa-graduation-cap mr-2"></i>Education
                                </h3>
                                <div className="border-l-2 border-outline-variant/70 pl-3">
                                    <h4 className="text-on-surface font-medium text-sm">BS Information Technology</h4>
                                    <p className="text-on-surface-variant text-xs">Saint Louis University</p>
                                    <p className="text-on-surface-variant text-xs">2021 - 2025</p>
                                </div>
                            </HeroAnimated>

                            <HeroAnimated delay={700}
                                          className="bg-surface-container-low rounded-3xl p-5 border border-outline-variant/60">
                                <h3 className="text-on-surface font-semibold mb-3 flex items-center text-base">
                                    <i className="fas fa-trophy mr-2 text-primary"></i>Key Achievements
                                </h3>
                                <StaggeredContainer className="space-y-2">
                                    {ACHIEVEMENTS.map((achievement, i) => (
                                        <div key={i} className="flex items-start space-x-2">
                                            <i className="fas fa-check-circle text-highlight mt-0.5 text-xs"></i>
                                            <span className={`$ ' text-on-surface-variant'} text-xs`}>{achievement}</span>
                                        </div>
                                    ))}
                                </StaggeredContainer>
                            </HeroAnimated>
                        </div>
                        <HeroAnimated delay={900}
                                      className="flex flex-col xs:flex-row gap-3 justify-center lg:justify-start">
                            <button
                                onClick={handleResumeView}
                                className="flex items-center justify-center gap-2 min-h-12 bg-primary hover:opacity-90 text-on-primary font-medium py-3 px-6 rounded-full transition-opacity shadow-sm text-sm sm:text-base"
                            >
                                <i className="fas fa-file-alt"></i>
                                <span>View Resume</span>
                            </button>
                            <button
                                onClick={handleResumeDownload}
                                className="flex items-center justify-center gap-2 min-h-12 bg-secondary-container hover:bg-surface-variant text-on-surface font-medium py-3 px-6 rounded-full transition-colors border border-outline-variant/60 text-sm sm:text-base"
                            >
                                <i className="fas fa-download"></i>
                                <span>Download Resume</span>
                            </button>
                        </HeroAnimated>
                    </HeroAnimated>

                    <HeroAnimated animation="fadeInRight" className="space-y-5">
                        {/* --- Technical Skills (Compact) --- */}
                        <HeroAnimated delay={300}
                                      className="bg-surface-container-low rounded-3xl p-5 sm:p-6 border border-outline-variant/60">
                            <h3 className="text-on-surface font-semibold mb-4 flex items-center text-sm sm:text-base">
                                <i className="fas fa-code mr-2"></i>Technical Skills
                            </h3>

                            <div className="space-y-3">
                                {groupedSkills
                                    .filter(cat => cat.items.length > 0)
                                    .map(cat => (
                                        <div key={cat.key}>
                                            <h4 className="text-on-surface-variant text-xs font-medium mb-2 uppercase tracking-wide">{cat.title}</h4>

                                            <StaggeredContainer className="flex flex-wrap gap-2">
                                                {cat.items.map(skill => (
                                                    <div
                                                        key={skill.name}
                                                        className="group flex items-center space-x-2 bg-surface-container rounded-full px-3 py-2 hover:bg-primary-container transition-colors"
                                                    >
                                                        <div
                                                            className="w-6 h-6 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                                                            <i className={`${skill.icon} text-[11px]`}></i>
                                                        </div>
                                                        <span
                                                            className="text-on-surface font-medium text-sm">{skill.name}</span>
                                                    </div>
                                                ))}
                                            </StaggeredContainer>
                                        </div>
                                    ))}
                            </div>
                        </HeroAnimated>


                    </HeroAnimated>
                </div>
            </div>

            {showResume && (
                <div
                    className="fixed inset-0 bg-black/55 flex items-center justify-center z-50 p-0 sm:p-4 overscroll-none"
                    onClick={(event) => {
                        if (event.target === event.currentTarget) setShowResume(false);
                    }}
                >
                    <div
                        ref={resumeDialogRef}
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="resume-dialog-title"
                        tabIndex="-1"
                        className="bg-surface-container-high sm:rounded-3xl w-full max-w-6xl h-dvh sm:h-[95dvh] overflow-hidden border border-outline-variant shadow-xl flex flex-col"
                    >
                        <div
                            className="p-3 sm:p-4 lg:p-6 border-b border-outline-variant flex justify-between items-center bg-surface-container-high z-10 shrink-0">
                            <div className="min-w-0 mr-2">
                                <h3 id="resume-dialog-title" className="text-base sm:text-xl lg:text-2xl font-bold text-on-surface truncate">Resume
                                    - Jermin Odcheo</h3>
                                <p className="text-on-surface-variant text-xs sm:text-sm hidden xs:block">Full-Stack
                                    Developer</p>
                            </div>
                            <div className="flex items-center space-x-1.5 sm:space-x-2 shrink-0">
                                <button
                                    onClick={handleResumeViewInNewTab}
                                    className="flex items-center space-x-1 sm:space-x-2 bg-secondary-container hover:bg-surface-variant text-on-surface px-3 sm:px-4 py-2 rounded-full transition-colors text-xs sm:text-sm"
                                    title="Open in new tab"
                                >
                                    <i className="fas fa-external-link-alt text-xs sm:text-sm"></i>
                                    <span className="hidden sm:inline">New Tab</span>
                                </button>

                                <button
                                    onClick={handleResumeDownload}
                                    className="flex items-center space-x-1 sm:space-x-2 bg-primary hover:opacity-90 text-on-primary px-3 sm:px-4 py-2 rounded-full transition-opacity text-xs sm:text-sm"
                                >
                                    <i className="fas fa-download text-xs sm:text-sm"></i>
                                    <span className="hidden sm:inline">Download</span>
                                </button>

                                <button
                                    onClick={() => setShowResume(false)}
                                    data-dialog-close
                                    aria-label="Close resume preview"
                                    className="text-on-surface-variant hover:text-on-surface text-lg sm:text-2xl p-2 rounded-full hover:bg-surface-variant transition-colors"
                                >
                                    <i className="fas fa-times"></i>
                                </button>
                            </div>
                        </div>

                        <div className="relative flex-1 min-h-0 overflow-hidden bg-surface">
                            {!pdfLoadError && (
                                <iframe
                                    src={resumePreviewUrl}
                                    className="absolute inset-0 w-full h-full border-0"
                                    title="Resume PDF"
                                    onLoad={() => setIsPdfLoading(false)}
                                    onError={handlePdfError}
                                />
                            )}
                            {!pdfLoadError && isPdfLoading && (
                                <div className="absolute inset-0 flex items-center justify-center bg-surface/90 text-on-surface-variant" role="status">
                                    <span className="mr-3 h-5 w-5 rounded-full border-2 border-outline-variant border-t-primary animate-spin" />
                                    Loading resume…
                                </div>
                            )}

                            {/* Fallback Message - Only shown when there's an actual error */}
                            {pdfLoadError && (
                                <div
                                    className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center bg-surface">
                                    <div className="bg-surface rounded-3xl p-6 shadow-lg max-w-md">
                                        <i className="fas fa-file-pdf text-primary text-4xl mb-4"></i>
                                        <h4 className="text-on-background font-bold text-lg mb-2">View PDF</h4>
                                        <p className="text-on-surface-variant mb-4 text-sm">
                                            Unable to display PDF in browser. Please use one of the options below:
                                        </p>
                                        <div className="space-y-2">
                                            <button
                                                onClick={handleResumeViewInNewTab}
                                                className="w-full bg-secondary-container hover:bg-surface-variant text-on-surface py-3 px-4 rounded-full transition-colors flex items-center justify-center space-x-2"
                                            >
                                                <i className="fas fa-external-link-alt"></i>
                                                <span>Open in New Tab</span>
                                            </button>
                                            <button
                                                onClick={handleResumeDownload}
                                                className="w-full bg-primary hover:opacity-90 text-on-primary py-3 px-4 rounded-full transition-opacity flex items-center justify-center space-x-2"
                                            >
                                                <i className="fas fa-download"></i>
                                                <span>Download PDF</span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </section>
    );
}

function Contact() {
    const [formData, setFormData] = useState({name: '', email: '', message: '', honeypot: ''});
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState('');
    const [cooldownTime, setCooldownTime] = useState(0);
    const ref = useRef(null);
    const isInView = useInView(ref, {once: true, threshold: 0.1});

    const checkCooldown = useCallback(() => {
        const last = localStorage.getItem('lastEmailSubmission');
        if (!last) return;
        const oneMinute = 60 * 1000;
        const passed = Date.now() - Number(last);
        if (passed < oneMinute) setCooldownTime(Math.ceil((oneMinute - passed) / 1000));
    }, []);

    useEffect(() => {
        emailjs.init(EMAILJS_CONFIG.PUBLIC_KEY);
        checkCooldown();
    }, [checkCooldown]);

    useEffect(() => {
        let interval;
        if (cooldownTime > 0) {
            interval = setInterval(() => setCooldownTime(prev => (prev <= 1 ? 0 : prev - 1)), 1000);
        }
        return () => clearInterval(interval);
    }, [cooldownTime]);

    const validateForm = () => {
        const newErrors = {};
        if (formData.honeypot) return false;
        if (!formData.name.trim()) newErrors.name = 'Name is required';
        else if (formData.name.trim().length < 2) newErrors.name = 'Name must be at least 2 characters';
        else if (formData.name.trim().length > 50) newErrors.name = 'Name must be less than 50 characters';

        if (!formData.email.trim()) newErrors.email = 'Email is required';
        else if (!EMAIL_REGEX.test(formData.email.trim())) newErrors.email = 'Please enter a valid email address';
        else if (formData.email.trim().length > 100) newErrors.email = 'Email must be less than 100 characters';

        if (!formData.message.trim()) newErrors.message = 'Message is required';
        else if (formData.message.trim().length < 10) newErrors.message = 'Message must be at least 10 characters';
        else if (formData.message.trim().length > 1000) newErrors.message = 'Message must be less than 1000 characters';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = e => {
        const {name, value} = e.target;
        setFormData(prev => ({...prev, [name]: value}));
        if (errors[name]) setErrors(prev => ({...prev, [name]: ''}));
    };

    const formatTime = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

    const handleSubmit = async e => {
        e.preventDefault();
        if (cooldownTime > 0) return setSubmitStatus('cooldown');
        if (!validateForm()) return;

        setIsSubmitting(true);
        setSubmitStatus('');
        try {
            const last = localStorage.getItem('lastEmailSubmission');
            const now = Date.now();
            const oneMinute = 60 * 1000;
            if (last && now - parseInt(last) < oneMinute) {
                const remaining = Math.ceil((oneMinute - (now - parseInt(last))) / 1000);
                setCooldownTime(remaining);
            }

            const templateParams = {
                name: formData.name.trim(),
                email: formData.email.trim(),
                time: new Date().toLocaleString(),
                message: formData.message.trim()
            };
            await emailjs.send(EMAILJS_CONFIG.SERVICE_ID, EMAILJS_CONFIG.TEMPLATE_ID, templateParams, EMAILJS_CONFIG.PUBLIC_KEY);

            setSubmitStatus('success');
            setFormData({name: '', email: '', message: '', honeypot: ''});
            localStorage.setItem('lastEmailSubmission', now.toString());
            setCooldownTime(60);
        } catch (err) {
            setSubmitStatus(err.message?.includes('Please wait') ? 'cooldown' : 'error');
        } finally {
            setIsSubmitting(false);
        }
    };

    const isFormDisabled = isSubmitting || cooldownTime > 0;

    return (
        <Motion.section ref={ref} id="contact" className="py-16 sm:py-20 relative" initial="hidden"
                        animate={isInView ? 'visible' : 'hidden'} variants={staggerContainer}>
            <div className="container mx-auto px-4 sm:px-6 max-w-6xl">
                <Motion.div className="text-center mb-10 sm:mb-16" variants={fadeInUp}>
                    <h2 className="text-3xl sm:text-4xl font-bold text-on-surface mb-4 sm:mb-8">Let's Connect</h2>
                    <p className="text-on-surface-variant text-base sm:text-lg mb-8 sm:mb-12">I'm actively seeking new
                        opportunities and exciting projects to contribute to.</p>
                </Motion.div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
                    <Motion.div className="space-y-6 sm:space-y-8" variants={fadeInLeft}>
                        <h3 className="text-xl sm:text-2xl font-semibold text-on-surface mb-4 sm:mb-6">Get in Touch</h3>
                        <Motion.div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-4 sm:gap-6"
                                    variants={staggerContainer}>
                            {CONTACT_LINKS.map((c, i) => (
                                <Motion.a key={c.title} href={c.href} target={c.target}
                                          rel={c.target ? 'noopener noreferrer' : undefined}
                                          className="group flex items-start gap-4 bg-surface-container-low p-4 sm:p-5 rounded-2xl hover:bg-surface-container transition-colors border border-outline-variant/60"
                                          variants={staggerItem} custom={i}>
                                    <i className={`${c.icon} text-primary text-xl mt-1`} aria-hidden="true"></i>
                                    <div>
                                        <h4 className="font-semibold text-on-surface mb-1 text-sm sm:text-base">{c.title}</h4>
                                        <p className="text-on-surface-variant text-xs sm:text-sm break-all">{c.description}</p>
                                    </div>
                                </Motion.a>
                            ))}
                        </Motion.div>
                    </Motion.div>
                    <Motion.div
                        className="bg-surface-container-low p-5 sm:p-8 rounded-3xl border border-outline-variant/60"
                        variants={fadeInRight}>
                        <h3 className="text-xl sm:text-2xl font-semibold text-on-surface mb-5 sm:mb-6">Send Message</h3>
                        {cooldownTime > 0 && (
                            <div className="mb-6 p-4 bg-tertiary-container border border-tertiary/40 rounded-2xl">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center"><i
                                        className="fas fa-clock text-tertiary mr-2"></i><span
                                        className="text-on-surface font-medium">Message cooldown</span></div>
                                    <div className="flex items-center space-x-2"><span
                                        className="text-on-surface-variant text-sm">Next submission in:</span><span
                                        className="text-on-surface font-mono text-lg bg-surface px-2 py-1 rounded-lg">{formatTime(cooldownTime)}</span>
                                    </div>
                                </div>
                                <p className="text-on-surface-variant text-sm mt-2">A one-minute cooldown is stored in this browser to prevent accidental repeat sends.</p>
                            </div>
                        )}
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <input type="text" name="honeypot" value={formData.honeypot} onChange={handleInputChange}
                                   style={{display: 'none'}} tabIndex="-1" autoComplete="off"/>
                            <div>
                                <label htmlFor="name" className="block text-on-surface font-medium mb-2">Name *</label>
                                <input id="name" name="name" type="text" autoComplete="name" value={formData.name}
                                       onChange={handleInputChange} maxLength="50" disabled={isFormDisabled}
                                       aria-invalid={Boolean(errors.name)}
                                       aria-describedby={errors.name ? 'name-error' : undefined}
                                       className={`w-full px-4 py-3 bg-surface border rounded-2xl text-on-surface placeholder:text-on-surface-variant transition-colors ${errors.name ? 'border-error' : 'border-outline-variant'}`}
                                       placeholder="Your full name"/>
                                {errors.name && <p id="name-error" className="text-error text-sm mt-1">{errors.name}</p>}
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-on-surface font-medium mb-2">Email *</label>
                                <input id="email" name="email" type="email" autoComplete="email" value={formData.email}
                                       onChange={handleInputChange} maxLength="100" disabled={isFormDisabled}
                                       aria-invalid={Boolean(errors.email)}
                                       aria-describedby={errors.email ? 'email-error' : undefined}
                                       className={`w-full px-4 py-3 bg-surface border rounded-2xl text-on-surface placeholder:text-on-surface-variant transition-colors ${errors.email ? 'border-error' : 'border-outline-variant'}`}
                                       placeholder="your.email@example.com"/>
                                {errors.email && <p id="email-error" className="text-error text-sm mt-1">{errors.email}</p>}
                            </div>
                            <div>
                                <label htmlFor="message" className="block text-on-surface font-medium mb-2">Message
                                    *</label>
                                <textarea id="message" name="message" rows="5" value={formData.message}
                                          onChange={handleInputChange} maxLength="1000" disabled={isFormDisabled}
                                          aria-invalid={Boolean(errors.message)}
                                          aria-describedby={errors.message ? 'message-error' : undefined}
                                          className={`w-full px-4 py-3 bg-surface border rounded-2xl text-on-surface placeholder:text-on-surface-variant transition-colors ${errors.message ? 'border-error' : 'border-outline-variant'}`}
                                          placeholder="What’s on your mind?"></textarea>
                                {errors.message && <p id="message-error" className="text-error text-sm mt-1">{errors.message}</p>}
                                <p className="text-xs text-on-surface-variant mt-1">{formData.message.length}/1000 characters</p>
                            </div>
                            <button type="submit" disabled={isFormDisabled}
                                    className={`w-full min-h-12 py-3 px-6 rounded-full font-medium transition-colors flex items-center justify-center space-x-2 ${isFormDisabled ? 'bg-surface-variant text-on-surface-variant cursor-not-allowed' : 'bg-primary hover:opacity-90 text-on-primary'}`}>
                                {isSubmitting ? (<>
                                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                                    <span>Sending...</span></>) : cooldownTime > 0 ? (<><i className="fas fa-clock"></i><span>Wait {formatTime(cooldownTime)}</span></>) : (<>
                                    <i className="fas fa-paper-plane"></i><span>Send Message</span></>)}
                            </button>
                            {submitStatus === 'success' && (
                                <div className="p-4 bg-success/10 border border-success/40 rounded-2xl"><p
                                    className="text-success text-center"><i className="fas fa-check-circle mr-2"></i>Message
                                    sent successfully! I'll get back to you soon.</p></div>)}
                            {submitStatus === 'cooldown' && (
                                <div className="p-4 bg-tertiary-container border border-tertiary/40 rounded-2xl"><p
                                    className="text-on-surface text-center"><i
                                    className="fas fa-hourglass-half mr-2"></i>Please wait before sending another
                                    message.</p></div>)}
                            {submitStatus === 'error' && (
                                <div className="p-4 bg-error/10 border border-error/40 rounded-2xl"><p
                                    className="text-error text-center"><i
                                    className="fas fa-exclamation-circle mr-2"></i>There was an error sending your
                                    message. Please try again or email me directly.</p></div>)}
                        </form>
                    </Motion.div>
                </div>
            </div>
        </Motion.section>
    );
}

function Footer() {
    return (
        <footer className="py-8 relative border-t border-outline-variant/70">
            <div className="container mx-auto px-6 text-center">
                <p className="text-on-surface-variant">&copy; {new Date().getFullYear()} Jermin Odcheo. All rights reserved.</p>
            </div>
        </footer>
    );
}

function App() {
    return (
        <MotionConfig reducedMotion="user">
            <AppReadyContext.Provider value={true}>
                <div className="min-h-screen relative">
                    <InteractiveBackground/>
                    <div className="relative z-10">
                        <Navigation/>
                        <Hero/>
                        <Suspense fallback={null}>
                            <Experience/>
                        </Suspense>
                        <Suspense fallback={null}>
                            <Projects/>
                        </Suspense>
                        <Suspense fallback={null}>
                            <Certifications/>
                        </Suspense>
                        <Contact/>
                        <Footer/>
                    </div>
                </div>
            </AppReadyContext.Provider>
        </MotionConfig>
    );
}

const root = createRoot(document.getElementById('root'));
root.render(<App/>);
