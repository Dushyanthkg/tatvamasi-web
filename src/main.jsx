import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Leaf, Phone, ArrowRight, ArrowUpRight, Globe2, Users, ShieldCheck, CheckCircle, Mail, MapPin, Building2, SprayCan, Home as HomeIcon, Bug, Trees, Recycle, Target, Eye, Award, Heart, Quote as QuoteIcon, Star, MapPinned, Menu, X } from 'lucide-react';
import Lenis from 'lenis';
import { useCountUpValue } from './hooks/useMotion';
import { Preloader, Grain, HeroGlobe, Ambient, ScrollChoreography, useHeroReveal, Magnetic, useSculptureMotion, RouteCurtain } from './components/Premium';
import './styles.css';
import './premium.css';
import logo from "./assets/images/logo.png";
import facilityImage from "./assets/images/facility-management.webp";
import deepCleaningImage from "./assets/images/deep-cleaning.webp";
import housekeepingImage from "./assets/images/housekeeping.webp";
import pestControlImage from "./assets/images/pest-control.webp";
import landscapingImage from "./assets/images/landscaping.webp";
import wasteManagementImage from "./assets/images/waste-management.webp";
import carpetShampooingIame from "./assets/images/carpet-shampooing.jpg";

const nav = ['HOME', 'SERVICES', 'ABOUT', 'CLIENTS', 'CONTACT'];
const SITE_URL = 'https://tatvamasigroup.com';
const img = {
  hero: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=2200&q=80',
  facility: facilityImage,
  deep: deepCleaningImage,
  house: housekeepingImage,
  pest: pestControlImage,
  land: landscapingImage,
  waste: wasteManagementImage,
  carpet: carpetShampooingIame,
  office: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=80',
};
const services = [
  { slug: 'facility', route: '/facility-management-services', keyword: 'Facility Management Services', title: 'Facility Management', sub: 'END-TO-END FACILITY CARE', icon: Building2, image: img.facility, imageAlt: 'Facility management services Bangalore for corporate offices', badge: 'CORE SERVICE', text: 'Complete facility support for smooth, safe and efficient workplaces.', points: ['Preventive maintenance', 'Vendor coordination', 'Utility management', 'Safety audits', 'Helpdesk support', 'Daily operations'] },
  { slug: 'deep', route: '/deep-cleaning-services', keyword: 'Deep Cleaning Services', title: 'Deep Cleaning', sub: 'POWERFUL COMMERCIAL CLEANING', icon: SprayCan, image: img.deep, imageAlt: 'Deep cleaning services Bangalore for commercial workplaces', badge: 'ECO-CERTIFIED', text: 'Thorough cleaning for offices and commercial spaces using safe products.', points: ['Eco-safe products', 'Post-construction cleaning', 'Steam cleaning', 'Server room cleaning', 'Scheduled service', 'High-touch sanitization'] },
  { slug: 'housekeeping', route: '/housekeeping-services', keyword: 'Housekeeping Services', title: 'Housekeeping Services', sub: 'NEAT, DAILY WORKPLACE CARE', icon: HomeIcon, image: img.house, imageAlt: 'Housekeeping services Bangalore for offices and facilities', badge: 'MOST REQUESTED', text: 'Reliable housekeeping teams that keep your workplace fresh every day.', points: ['Uniformed staff', 'Shift management', 'Washroom care', 'Pantry upkeep', 'Daily schedules', 'Quality checks'] },
  { slug: 'pest', route: '/pest-control-services', keyword: 'Pest Control Services', title: 'Pest Control', sub: 'SAFE CERTIFIED PROTECTION', icon: Bug, image: img.pest, imageAlt: 'Pest control services Bangalore for commercial buildings', badge: 'CERTIFIED', text: 'Safe pest management for offices, campuses and commercial facilities.', points: ['Rodent control', 'Termite treatment', 'Insect control', 'Low-toxicity treatment', 'Preventive monitoring', 'Quarterly contracts'] },
  { slug: 'landscaping', route: '/landscaping-services', keyword: 'Landscaping Services', title: 'Landscaping', sub: 'GREEN CAMPUS MAINTENANCE', icon: Trees, image: img.land, imageAlt: 'Landscaping services Bangalore for corporate campuses', badge: 'ECO-CERTIFIED', text: 'Professional garden and outdoor maintenance for beautiful campuses.', points: ['Lawn care', 'Plant maintenance', 'Irrigation checks', 'Tree pruning', 'Pathway upkeep', 'Indoor plants'] },
  { slug: 'carpet-shampooing', route: '/carpet-shampooing-services', keyword: 'Carpet Shampooing Services', title: 'Carpet Shampooing', sub: 'FRESH CARPETS, CLEAN SPACES', icon: SprayCan, image: img.carpet, imageAlt: 'Carpet shampooing services Bangalore for offices', badge: 'SPECIAL SERVICE', text: 'Deep carpet shampooing for cleaner, fresher and healthier interiors.', points: ['Carpet shampooing', 'Stain removal', 'Odour control', 'Upholstery care', 'Quick drying', 'Office-ready finish'] },
  { slug: 'waste', route: '/waste-management-services', keyword: 'Waste Management Services', title: 'Waste Management', sub: 'RESPONSIBLE WASTE HANDLING', icon: Recycle, image: img.waste, imageAlt: 'Waste management services Bangalore for commercial facilities', badge: 'ECO-CERTIFIED', text: 'Eco-conscious waste segregation, disposal and recycling support.', points: ['Waste segregation', 'Recycling support', 'E-waste disposal', 'Hazardous compliance', 'Monthly reports', 'Zero-landfill goals'] },
];
const WHATSAPP_NUMBER = '919902322202';
// Enquiries are saved as leads in the Tatvamasi dashboard. Set VITE_ENQUIRY_URL for production builds.
const ENQUIRY_URL = import.meta.env.VITE_ENQUIRY_URL || (import.meta.env.DEV ? 'http://localhost:3100/api/public/enquiry' : '');
// Dashboard field name → form field, for showing validation errors next to the right input.
const ENQUIRY_FIELDS = { name: 'fullName', company: 'companyName', email: 'email', phone: 'phone', area: 'city', services: 'service', message: 'requirements' };

const routeMap = {
  home: '/',
  services: '/services',
  about: '/about',
  clients: '/clients',
  contact: '/contact',
};

function routeTo(page) {
  const path = routeMap[page] || routeMap[String(page).toLowerCase()] || page;
  if (window.__tatvamasiNavigate) window.__tatvamasiNavigate(path);
  else window.location.href = path;
}

function routeToSection(page, sectionId) {
  const base = routeMap[page] || `/${page}`;
  routeTo(sectionId ? `${base}#${sectionId}` : base);
}

function Logo() { return <div className="logo logo-button" onClick={() => routeTo('home')} aria-label="Go to home page"> <img src={logo} alt="logo" width="200px" height="70px" /> </div> }
function Header({ page = 'HOME' }) { const [open, setOpen] = React.useState(false); React.useEffect(() => { document.body.classList.toggle('menu-open', open); return () => document.body.classList.remove('menu-open') }, [open]); const go = (n) => { setOpen(false); routeTo(n === 'HOME' ? 'home' : n.toLowerCase()) }; return <><div className="topbar"><div className="wrap topbar-inner"><span>Pan-India Facility Management & Eco Solutions</span><span className="phones"><Phone size={14} /> +91 99023 22202 <b /> +91 99020 02226</span></div></div><header className="header"><div className="wrap navrow"><Logo /><nav className={open ? 'open' : ''}>{nav.map(n => <button key={n} className={page === n ? 'active' : ''} onClick={() => go(n)}>{n}</button>)}<button className="quote mobile-quote" onClick={() => go('CONTACT')}>REQUEST A QUOTE</button></nav><button className="quote desktop-quote" onClick={() => go('CONTACT')}>REQUEST A QUOTE</button><button className="hamburger" onClick={() => setOpen(v => !v)} aria-label="Toggle menu">{open ? <X size={26} /> : <Menu size={26} />}</button></div></header>{open && <button className="menu-backdrop" aria-label="Close menu" onClick={() => setOpen(false)} />}</> }
function Footer() {
  const quickLinks = [
    { label: 'Home', page: 'home' },
    { label: 'Services', page: 'services' },
    { label: 'About Us', page: 'about' },
    { label: 'Our Clients', page: 'clients' },
    { label: 'Contact', page: 'contact' },
  ];
  return <footer><div className="wrap footer-grid"><div><Logo /><p>India's trusted facility management partner — delivering eco-conscious, professional-grade solutions to enterprises across the nation.</p><p className="green"><Leaf size={14} /> ECO-CERTIFIED OPERATIONS</p></div><div><h4>OUR SERVICES</h4>{services.map(s => <button className="footer-link" key={s.title} onClick={() => routeToSection('services', s.slug)}>{s.title}</button>)}</div><div><h4>QUICK LINKS</h4>{quickLinks.map(x => <button className="footer-link" key={x.label} onClick={() => routeTo(x.page)}>{x.label}</button>)}</div><div><h4>CONTACT US</h4><p><Phone size={16} /> +91 99023 22202<br />+91 99020 02226<br /><small>Mon-Sun, 9am–6pm</small></p><p><Mail size={16} /> rajendra@tatvamasigroup.com</p><p><Mail size={16} /> tatvamasigroup@gmail.com</p><p><MapPin size={16} /> No.72, 1st Main Road, Garudachar Palya, Mahadevapura, Bangalore, Karnataka – 560048</p></div></div><div className="footer-wordmark" aria-hidden="true">Tatvamasi</div><div className="copyright wrap">© 2026 Tatvamasi Eco Client Solutions Pvt Ltd. All rights reserved.<span>Privacy Policy &nbsp;&nbsp; Terms of Service</span></div></footer>
}
function CountUp({ value }) {
  const match = String(value).match(/^([\d,.]+)(.*)$/);
  const numeric = match ? parseFloat(match[1].replace(/,/g, '')) : 0;
  const suffix = match ? match[2] : '';
  const [ref, display] = useCountUpValue(numeric);
  return <span ref={ref} className="stat-num">{display}{suffix}</span>;
}

function HomePage() {
  const heroRef = React.useRef(null);
  useHeroReveal(heroRef);
  return <><Header page="HOME" />
    <section className="hero" ref={heroRef}>
      <HeroGlobe />
      <div className="wrap hero-content">
        <div className="hero-top"><p className="eyebrow"><Leaf size={14} /> Eco-certified facility care</p><span className="hero-meta">Bengaluru HQ · Pan-India · Est. 2025</span></div>
        <h1>
          <span className="line"><span>Trusted facility</span></span>
          <span className="line"><span>management</span></span>
          <span className="line"><span><mark>across India.</mark></span></span>
        </h1>
        <div className="hero-bottom">
          <p className="hero-text">Delivering eco-conscious, professional-grade facility solutions to India's leading IT companies and enterprises — with trained teams, certified processes, and a Pan-India reach.</p>
          <div className="hero-actions"><Magnetic><button onClick={() => routeTo('contact')} className="primary">REQUEST A QUOTE <ArrowUpRight size={18} /></button></Magnetic><Magnetic><button onClick={() => routeTo('services')} className="outline">OUR SERVICES</button></Magnetic></div>
        </div>
      </div>
      <div className="hero-chips" aria-hidden="true">
        <div className="hero-chip chip-a"><div className="chip-inner"><span className="chip-ico"><CheckCircle size={16} /></span><div><b>Bengaluru HQ</b><small>Command centre · 24×7</small></div></div></div>
        <div className="hero-chip chip-b"><div className="chip-inner"><span className="chip-ico eco"><Leaf size={16} /></span><div><b>Eco-certified</b><small>Zero-landfill goal</small></div></div></div>
      </div>
      <div className="stats-strip"><div><CountUp value="500+" /><span>FACILITIES MANAGED</span></div><div><CountUp value="15+" /><span>YEARS OF EXCELLENCE</span></div><div><CountUp value="20+" /><span>CITIES ACROSS INDIA</span></div><div><CountUp value="98%" /><span>CLIENT RETENTION RATE</span></div></div>
    </section>
    <Ribbons />
    <Manifesto />
    <HomeServices /><Trust /><Industries /><CTA /><Footer /></>
}
function SpinBadge() {
  return <button type="button" className="spin-badge" onClick={() => routeTo('contact')} aria-label="Request a quote">
    <svg viewBox="0 0 200 200" aria-hidden="true"><defs><path id="spin-circle" d="M100,100 m-76,0 a76,76 0 1,1 152,0 a76,76 0 1,1 -152,0" /></defs><text><textPath href="#spin-circle">ECO-CERTIFIED ✦ PAN-INDIA ✦ GET A QUOTE ✦ </textPath></text></svg>
    <span><ArrowUpRight size={34} /></span>
  </button>;
}
function Ribbons() {
  const words = ['Housekeeping', 'Deep Cleaning', 'Pest Control', 'Landscaping', 'Carpet Shampooing', 'Waste Management', 'Facility Management'];
  const track = (dir) => <div className="ribbon-track" data-marquee={dir}>{[0, 1].map(n => <div className="ribbon-set" key={n} aria-hidden={n === 1 ? 'true' : undefined}>{words.map(w => <span key={w}>{w}<i>✳</i></span>)}</div>)}</div>;
  return <section className="ribbons" aria-label="Services we provide"><div className="ribbon lime">{track(1)}</div><div className="ribbon ink">{track(-1)}</div></section>;
}
function Manifesto() {
  const text = 'We keep India\'s workplaces clean, safe and running — with trained people, certified processes and eco-first products. Proven every day, not promised.';
  const highlight = new Set(['clean,', 'safe', 'eco-first', 'Proven']);
  return <section className="manifesto"><div className="wrap"><p className="eyebrow">Our promise</p><p className="manifesto-text">{text.split(' ').map((w, i) => <span className={`w ${highlight.has(w) ? 'hl' : ''}`} key={i}>{w} </span>)}</p><div className="manifesto-meta"><span>Facility</span><span>Housekeeping</span><span>Deep cleaning</span><span>Pest control</span><span>Landscaping</span><span>Waste</span></div></div></section>;
}
function HomeServices() {
  const total = String(services.length).padStart(2, '0');
  return <section className="hscroll" aria-label="Our services">
    <div className="hscroll-track">
      <div className="hscroll-intro">
        <p className="eyebrow">What we do <span className="idx">({total})</span></p>
        <h2>Comprehensive facility <em>solutions</em></h2>
        <p>Seven specialised services under one accountable partner — trained teams, certified processes and eco-first products.</p>
        <button onClick={() => routeTo('services')} className="view-all">VIEW ALL SERVICES <ArrowRight size={18} /></button>
      </div>
      <div className="hscroll-cards">
        <div className="hscroll-loop">
          {[0, 1].map(copy => services.map((s, i) => <article key={`${copy}-${s.slug}`} data-cursor="View" className={`service-card ${copy ? 'is-dup' : ''}`} aria-hidden={copy ? 'true' : undefined} onClick={() => routeTo(s.route)} role="link" tabIndex={copy ? -1 : 0} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); routeTo(s.route); } }}>
            <div className="sc-img"><img src={s.image} alt={copy ? '' : s.imageAlt} loading="lazy" />{s.badge && <span className={`badge ${s.badge.includes('ECO') ? 'eco' : ''}`}>{s.badge}</span>}</div>
            <div className="sc-body"><span className="card-index">{String(i + 1).padStart(2, '0')} / {total}</span><h3>{s.title}</h3><p>{s.text}</p><span className="sc-arrow" aria-hidden="true"><ArrowUpRight size={22} /></span></div>
          </article>))}
        </div>
      </div>
    </div>
  </section>;
}
function Trust() { const items = [['Pan-India Presence', 'Operational across 20+ cities with a unified service standard and local expertise.', Globe2], ['Eco-Certified', 'All operations use environmentally responsible products and sustainable practices.', Leaf], ['Trained Workforce', 'Every team member undergoes rigorous training, background verification, and certification.', Users], ['Proven Reliability', 'Trusted by leading IT companies and enterprises with a 98% client retention rate.', ShieldCheck]]; return <section className="trust-sheet"><div className="trust wrap"><div><p className="eyebrow">WHY CHOOSE US</p><h2>Built on Trust,<br /><em>Driven by Results</em></h2><p className="trust-text">For over 15 years, Tatvamasi Eco Client Solutions has been the facility management partner of choice for India's leading enterprises — delivering consistent quality, eco-responsible practices, and measurable outcomes.</p><div className="trust-stats"><div><CountUp value="500+" /><span>FACILITIES MANAGED</span></div><div><CountUp value="15+" /><span>YEARS OF EXCELLENCE</span></div><div><CountUp value="20+" /><span>CITIES ACROSS INDIA</span></div><div><CountUp value="98%" /><span>CLIENT RETENTION RATE</span></div></div></div><div className="feature-list">{items.map(([t, d, Icon]) => <div className="feature" key={t}><div className="icon"><Icon size={28} /></div><div><h3>{t}</h3><p>{d}</p></div></div>)}</div></div></section> }
function Industries() {
  const sectors = ['IT & Technology', 'Corporate Offices', 'Healthcare', 'Educational Institutions', 'Retail & Hospitality', 'Manufacturing'];
  return <section className="industries">
    <p className="eyebrow">INDUSTRIES WE SERVE</p>
    <h2>Trusted Across <em>Sectors</em></h2>
    <div className="industry-marquee">
      <div className="industry-track">
        {[...sectors, ...sectors].map((x, i) => <div key={i}><CheckCircle size={18} />{x}</div>)}
      </div>
    </div>
  </section>;
}
function CTA() {
  return <section className="cta-big wrap">
    <div className="cta-copy"><p className="eyebrow">Get started today</p><h2>Ready to elevate your facility <em>standards?</em></h2><p>Partner with India's most trusted facility management company. Our team is ready to assess your requirements and deliver a tailored solution.</p><button onClick={() => routeTo('services')} className="outline">EXPLORE SERVICES</button></div>
    <Magnetic strength={0.35}><button className="cta-circle" onClick={() => routeTo('contact')}><span>Request<br />a quote</span><ArrowUpRight size={30} /></button></Magnetic>
  </section>;
}
function ServicesPage() {
  const getActiveService = () => {
    return window.location.hash.replace('#', '') || services[0].slug;
  };

  const [activeService, setActiveService] = React.useState(getActiveService());

  React.useEffect(() => {
    setActiveService(getActiveService());
  }, []);

  React.useEffect(() => {
    const sections = services.map(s => document.getElementById(s.slug)).filter(Boolean);
    if (!sections.length) return;
    let observer;
    const setup = () => {
      if (observer) observer.disconnect();
      const tabsH = document.querySelector('.tabs')?.offsetHeight || 0;
      const headerH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 86;
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => { if (entry.isIntersecting) setActiveService(entry.target.id); });
      }, { rootMargin: `-${headerH + tabsH + 1}px 0px -60% 0px`, threshold: 0 });
      sections.forEach(sec => observer.observe(sec));
    };
    setup();
    window.addEventListener('resize', setup);
    return () => { observer?.disconnect(); window.removeEventListener('resize', setup); };
  }, []);

  // Keep the active tab in view: slide the tab strip sideways (never the page) to centre it.
  React.useEffect(() => {
    const strip = document.querySelector('.tabs-inner');
    const btn = strip?.querySelector('button.active');
    if (!strip || !btn || strip.scrollWidth <= strip.clientWidth) return;
    const left = strip.scrollLeft + (btn.getBoundingClientRect().left - strip.getBoundingClientRect().left) - (strip.clientWidth - btn.offsetWidth) / 2;
    strip.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [activeService]);

  const goToService = (slug) => {
    setActiveService(slug);
    routeToSection('services', slug);
  };

  return <><Header page="SERVICES" /><section className="service-hero"><Ambient /><div className="wrap"><p className="eyebrow muted">WHAT WE OFFER</p><h1>Our Services</h1><p>Integrated facility solutions — delivered by trained professionals, powered by eco-certified practices, and trusted by India's leading enterprises.</p></div></section><div className="tabs">
  <div className="wrap tabs-inner">{services.map(s => { const Icon = s.icon; return <button type="button" key={s.slug} className={activeService === s.slug ? 'active' : ''} onClick={() => goToService(s.slug)}><Icon size={18} />{s.title}</button> })}</div>
  </div><main>{services.map((s, i) => <ServiceBlock key={s.slug} service={s} flip={i % 2 === 1} />)}</main><section className="custom-cta"><div><h2>Need a Custom Facility Solution?</h2><p>Our team will assess your requirements and build a tailored service plan.</p></div><button onClick={() => routeTo('contact')}>REQUEST A QUOTE <ArrowRight size={22} /></button></section><Footer /></>
}
function ServiceBlock({ service, flip }) { const Icon = service.icon; return <section id={service.slug} className={`service-detail ${flip ? 'flip' : ''}`}><div className="service-img"><img src={service.image} alt={service.imageAlt} loading="lazy" /><span className={`badge big ${service.badge.includes('ECO') ? 'eco' : ''}`}>{service.badge}</span></div><div className="service-info"><div className="service-kicker"><span><Icon size={22} /></span>{service.sub}</div><h2>{service.title}</h2><p>{service.text}</p><div className="points">{service.points.map(p => <div key={p}><CheckCircle size={19} />{p}</div>)}</div><button onClick={() => routeTo(service.route)} className="primary enquire">VIEW {service.keyword.toUpperCase()} <ArrowRight size={18} /></button></div></section> }
const timeline = [
  ['2025', 'Founded', 'Tatvamasi Eco Client Solutions was established with a vision to bring professional, eco-conscious facility management to Indian enterprises.'],
  ['2025', 'Pan-India Expansion', 'Expanded operations to 10 cities, serving IT parks and corporate campuses across Maharashtra, Karnataka, and Tamil Nadu.'],
  ['2025', 'Eco Certification', 'Achieved eco-certification for all cleaning and waste management operations, becoming one of India’s first certified green facility managers.'],
  ['2026', '300+ Facilities', 'Crossed the milestone of managing 300 active facilities, with a dedicated workforce of over 2,000 trained professionals.'],
  ['2026', 'Deep Cleaning Division', 'Launched a dedicated deep cleaning division with industrial-grade equipment and specialized teams for post-construction and IT environments.'],
  ['2026', '500+ Facilities', 'Today we manage 500+ facilities across 20+ cities, trusted by India’s leading IT companies and corporate enterprises.'],
];
const values = [
  ['Eco Responsibility', 'Every service we deliver is designed with environmental impact in mind — from the products we use to the waste we manage.', Leaf],
  ['Uncompromising Quality', 'We hold ourselves to the highest standards, with regular audits, client feedback loops, and continuous staff training.', Award],
  ['People First', 'Our workforce is our greatest asset. We invest in training, fair wages, and career development for every team member.', Users],
  ['Pan-India Consistency', 'Whether in Mumbai or Chennai, our service quality is identical — unified processes, unified standards, unified accountability.', Globe2],
  ['Client Partnership', 'We don’t just manage facilities — we become long-term partners, aligning our operations with your business goals.', Target],
  ['Integrity', 'Transparent pricing, honest reporting, and ethical operations are non-negotiable at every level of our organization.', Heart],
];
function InfoCard({ title, children, Icon, color = 'blue' }) { return <div className={`about-info-card ${color}`}><div className="about-mini"><Icon size={18} /><span>{title}</span></div><p>{children}</p></div> }
function RegBadge({ label, value }) { return <div className="reg-badge"><span className="reg-label">{label}</span><strong>{value}</strong></div> }
function AboutPage() { return <><Header page="ABOUT" /><section className="about-hero"><Ambient /><div className="wrap"><p className="eyebrow muted">OUR STORY</p><h1>About Tatvamasi</h1><p>For over 15 years, we have been India's trusted partner for professional, eco-conscious facility management — built on integrity, driven by results.</p></div></section><section className="about-intro wrap"><div className="about-copy"><p className="eyebrow">WHO WE ARE</p><h2>More Than a Facility Company</h2><p>Tatvamasi Eco Client Solutions Pvt Ltd was founded in 2025 with a singular conviction: that facility management in India deserved to be professional, accountable, and environmentally responsible. The name "Tatvamasi" — a Sanskrit phrase meaning "That Thou Art" — reflects our philosophy of deep connection and responsibility toward the spaces we manage and the people within them.</p><p>Today, we are a Pan-India operation managing 500+ facilities across 20+ cities, serving some of India's most demanding IT companies and corporate enterprises. Our 2,000+ trained professionals deliver consistent, certified, and eco-conscious services every single day.</p><div className="cert-badge"><Leaf size={18} /> Eco-Certified Operations Since 2016</div></div><div className="about-side"><InfoCard title="OUR MISSION" Icon={Target}>To deliver professional, eco-responsible facility management solutions that enhance the productivity, safety, and sustainability of every space we serve — across every city in India.</InfoCard><InfoCard title="OUR VISION" Icon={Eye} color="green-card">To be India's most trusted and sustainable facility management company — setting the benchmark for quality, environmental stewardship, and workforce excellence in the industry.</InfoCard><div className="about-stats"><div>500+<span>FACILITIES</span></div><div>2000+<span>PROFESSIONALS</span></div><div>20+<span>CITIES</span></div></div><div className="reg-details"><div className="reg-title"><Building2 size={16} /> COMPANY REGISTRATION</div><RegBadge label="CIN" value="U81100KA2025PTC201265" /><RegBadge label="Registration No." value="201265" /><RegBadge label="RoC" value="RoC–Bangalore" /><RegBadge label="Incorporated" value="16 April 2025" /><RegBadge label="Status" value="Active" /></div></div></section><section className="journey"><div className="wrap"><p className="eyebrow center">OUR JOURNEY</p><h2>Our Journey So Far</h2><div className="timeline">{timeline.map((item, i) => <div className={`time-item ${i % 2 ? 'right' : 'left'}`}><div className="dot" /><article><small>{item[0]}</small><h3>{item[1]}</h3><p>{item[2]}</p></article></div>)}</div></div></section><section className="values wrap"><p className="eyebrow">WHAT DRIVES US</p><h2>Our Core Values</h2><div className="value-grid">{values.map(([t, d, Icon]) => <div className="value-card"><div className="icon"><Icon size={24} /></div><div><h3>{t}</h3><p>{d}</p></div></div>)}</div></section><section className="products wrap"><p className="eyebrow muted">OUR PORTFOLIO</p><h2>Products &amp; Supply</h2><p className="products-sub">We offer a broad range of facility-support products, professional equipment, inspection instruments, HVAC and duct-cleaning solutions, and workplace safety essentials to support safe, efficient and well-maintained facilities.</p><div className="product-grid"><div className="product-card"><div className="product-icon"><Building2 size={28} /></div><h3>Facility Support Products</h3><p>Professional-grade equipment and supplies for daily facility operations.</p></div><div className="product-card"><div className="product-icon"><SprayCan size={28} /></div><h3>Cleaning Equipment</h3><p>Industrial cleaning tools and eco-safe products for deep and routine cleaning.</p></div><div className="product-card"><div className="product-icon"><ShieldCheck size={28} /></div><h3>Inspection Instruments</h3><p>Measurement and testing instruments for safety audits and quality checks.</p></div><div className="product-card"><div className="product-icon"><Recycle size={28} /></div><h3>HVAC &amp; Duct Solutions</h3><p>HVAC maintenance tools and duct-cleaning equipment for healthy air quality.</p></div><div className="product-card"><div className="product-icon"><Users size={28} /></div><h3>Workplace Safety</h3><p>Safety essentials and PPE to keep every facility compliant and secure.</p></div><div className="product-card"><div className="product-icon"><Leaf size={28} /></div><h3>Eco Solutions</h3><p>Sustainable products and recycling support for greener facilities.</p></div></div></section><section className="leadership"><div className="wrap"><p className="eyebrow">THE TEAM</p><h2>Leadership</h2><div className="leader-card"><div className="avatar">R</div><h3>Renuka Rajendra Prasad K G</h3><small>CEO & FOUNDER</small><p>Visionary leader behind Tatvamasi Eco Client Solutions, driving the mission to deliver professional, eco-conscious facility management across India.</p></div></div></section><section className="partner wrap"><h2>Partner With Us</h2><p>Join 500+ facilities that trust Tatvamasi for professional, eco-conscious facility management. Let's build a cleaner, safer, and more sustainable workspace together.</p><div><button onClick={() => routeTo('contact')} className="primary">GET IN TOUCH <ArrowRight size={18} /></button><button onClick={() => routeTo('services')} className="outline dark-outline">EXPLORE SERVICES</button></div></section><Footer /></> }

const clientImgs = {
  hero: 'https://images.unsplash.com/photo-1560264280-88b68371db39?auto=format&fit=crop&w=2200&q=80',
  it: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1400&q=80',
  corp: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1400&q=80',
  health: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1400&q=80',
  edu: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=80',
  retail: 'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=1400&q=80',
  manufacturing: 'https://images.unsplash.com/photo-1581091226033-d5c48150dbaa?auto=format&fit=crop&w=1400&q=80',
};
const sectors = [
  { title: 'IT & Technology', image: clientImgs.it, text: "India's leading IT parks, software campuses, and tech companies trust us to maintain pristine, productive work environments for their thousands of employees.", points: ['Server room & data centre cleaning', 'Cafeteria & pantry management', 'High-frequency housekeeping for large campuses', 'Landscaping for tech parks'], note: 'Infosys, Wipro, TCS campuses & IT parks' },
  { title: 'Corporate Offices', image: clientImgs.corp, text: "From headquarters to regional offices, we deliver consistent facility standards that reflect your brand's professionalism and keep your teams focused.", points: ['Daily housekeeping & deep cleaning', 'Lobby & reception maintenance', 'Pest control & waste management', 'Multi-floor facility coordination'], note: 'MNCs, BFSI firms & corporate headquarters' },
  { title: 'Healthcare', image: clientImgs.health, text: 'Healthcare facilities demand the highest hygiene standards. Our certified teams follow strict infection-control protocols to keep hospitals and clinics safe.', points: ['Infection-control compliant cleaning', 'OT & ICU area sanitization', 'Bio-medical waste management', 'Round-the-clock housekeeping'], note: 'Hospitals, clinics & diagnostic centres' },
  { title: 'Educational Institutions', image: clientImgs.edu, text: 'Schools, colleges, and universities rely on us to maintain safe, clean, and welcoming campuses that support learning and well-being.', points: ['Campus-wide housekeeping', 'Canteen & washroom hygiene', 'Grounds & landscaping maintenance', 'Pest control & waste segregation'], note: 'Universities, engineering colleges & schools' },
  { title: 'Retail & Hospitality', image: clientImgs.retail, text: 'First impressions are everything in retail and hospitality. We ensure your spaces are always immaculate, welcoming, and presentation-ready.', points: ['High-footfall floor maintenance', 'Food court & kitchen hygiene', 'Display area & window cleaning', 'Scheduled deep cleaning programs'], note: 'Shopping malls, hotels & retail chains' },
  { title: 'Manufacturing', image: clientImgs.manufacturing, text: 'Industrial facilities require specialized cleaning and safety-compliant waste management. Our trained teams handle the toughest environments.', points: ['Factory floor & machinery cleaning', 'Chemical & hazardous waste disposal', 'Industrial waste management', 'Safety-compliant pest control'], note: 'Factories, warehouses & industrial parks' },
];
function ClientsPage() { return <><Header page="CLIENTS" /><section className="clients-hero"><img src={clientImgs.hero} alt="Commercial facility management clients in Bangalore and India" /><div className="clients-hero-overlay" /><Ambient tone="light" /><div className="wrap clients-hero-copy"><p className="eyebrow muted">WHO WE SERVE</p><h1>Our Clients & Industries</h1><p>Trusted by India's leading enterprises across six sectors — from IT campuses to hospitals, corporate headquarters to manufacturing plants.</p></div></section><section className="client-stats"><div className="wrap client-stats-grid"><div>500+<span>ACTIVE FACILITIES</span></div><div>50+<span>ENTERPRISE CLIENTS</span></div><div>20+<span>CITIES SERVED</span></div><div>98%<span>RETENTION RATE</span></div></div></section><section className="client-logos wrap"><p className="eyebrow center">OUR VALUED CLIENTS</p><div className="logo-row">{['DSP Design Associates', 'NDA Buildtech Innovations Pvt Ltd', 'Bhima Jewellers'].map(name => <div key={name} className="client-logo-item"><span>{name}</span></div>)}</div></section><section className="sector-section wrap"><p className="eyebrow">INDUSTRIES WE SERVE</p><h2>Six Sectors, One Standard of<br />Excellence</h2><div className="sector-list">{sectors.map((sector, i) => <SectorCard key={sector.title} sector={sector} flip={i % 2 === 1} />)}</div></section><section className="testimonials"><div className="wrap"><p className="eyebrow center">CLIENT VOICES</p><h2>What Our Clients Say</h2><div className="testimonial-grid">{[['Tatvamasi has been managing our 3-lakh sq ft campus for over 5 years. Their consistency, trained staff, and eco-practices are unmatched in the industry.', 'Facilities Head', 'Leading IT Company, Pune'], ['We switched to Tatvamasi after struggling with multiple vendors. Having one reliable partner for all facility needs — cleaning, pest control, landscaping — has transformed our operations.', 'Admin Director', 'Corporate Headquarters, Mumbai'], ['Their deep cleaning team is exceptional. They handle our server rooms and sensitive areas with the precision and care that our IT infrastructure demands.', 'Infrastructure Manager', 'Technology Park, Bengaluru']].map(t => <article className="testimonial" key={t[1]}><QuoteIcon size={38} /><p>"{t[0]}"</p><div className="stars">{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}</div><strong>{t[1]}</strong><small>{t[2]}</small></article>)}</div></div></section><section className="join-client wrap"><div><h2>Ready to Join Our Client Family?</h2><p>Whether you manage a single office or a network of facilities across India, we have the expertise, scale, and commitment to serve you.</p></div><div><button onClick={() => routeTo('contact')} className="primary">REQUEST A QUOTE <ArrowRight size={18} /></button><button onClick={() => routeTo('services')} className="outline dark-outline">OUR SERVICES</button></div></section><Footer /></> }
function SectorCard({ sector, flip }) { return <article className={`sector-card ${flip ? 'flip' : ''}`}><div className="sector-image"><img src={sector.image} alt={`${sector.title} facility management services`} loading="lazy" /><span>{sector.title}</span></div><div className="sector-copy"><h3>{sector.title}</h3><p>{sector.text}</p><div className="sector-points">{sector.points.map(p => <div key={p}><CheckCircle size={18} />{p}</div>)}</div><div className="sector-note"><MapPin size={15} /><em>{sector.note}</em></div></div></article> }


function ContactPage() {
  const [form, setForm] = React.useState({
    fullName: '', companyName: '', email: '', phone: '', city: '', service: [], facilitySize: '', requirements: ''
  });
  const [honeypot, setHoneypot] = React.useState('');
  const [status, setStatus] = React.useState('idle'); // idle | sending | sent | error
  const [errors, setErrors] = React.useState({});
  const updateForm = (key, value) => { setForm(prev => ({ ...prev, [key]: value })); setErrors(prev => ({ ...prev, [key]: undefined })) };
  const whatsappUrl = () => {
    const message = `Facility Enquiry - Tatvamasi Group%0A%0AFull Name: ${encodeURIComponent(form.fullName)}%0ACompany Name: ${encodeURIComponent(form.companyName)}%0AEmail: ${encodeURIComponent(form.email)}%0APhone: ${encodeURIComponent(form.phone)}%0ACity / Location: ${encodeURIComponent(form.city)}%0AService Required: ${encodeURIComponent(form.service.join(', '))}%0AFacility Size / Locations: ${encodeURIComponent(form.facilitySize)}%0AAdditional Requirements: ${encodeURIComponent(form.requirements)}`;
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
  };
  const submitEnquiry = async (e) => {
    e.preventDefault();
    // A build without a dashboard URL keeps the old WhatsApp-only flow.
    if (!ENQUIRY_URL) { window.open(whatsappUrl(), '_blank', 'noopener,noreferrer'); return; }
    setStatus('sending'); setErrors({});
    try {
      const res = await fetch(ENQUIRY_URL, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: form.fullName,
          company: form.companyName,
          email: form.email,
          phone: form.phone,
          area: form.city,
          services: form.service,
          message: [form.facilitySize && `Facility size / locations: ${form.facilitySize}`, form.requirements].filter(Boolean).join('\n'),
          website: honeypot,
        }),
      });
      if (res.ok) { setStatus('sent'); return; }
      const body = await res.json().catch(() => null);
      if (res.status === 422 && Array.isArray(body?.error?.details)) {
        const next = {};
        for (const issue of body.error.details) { const key = ENQUIRY_FIELDS[issue.path?.[0]]; if (key && !next[key]) next[key] = issue.message; }
        setErrors(next); setStatus('idle'); return;
      }
      setStatus('error');
    } catch { setStatus('error') }
  };
  return <><Header page="CONTACT" /><section className="contact-hero"><Ambient /><div className="wrap"><p className="eyebrow muted">GET IN TOUCH</p><h1>Request a Quote</h1><p>Tell us about your facility and requirements. Our team will respond within 24 hours with a tailored proposal.</p></div></section><section className="contact-main wrap"><div className="contact-left"><div className="why-card"><h3>Why Reach Out?</h3>{['Free site assessment & custom quote', 'Response within 24 business hours', 'Dedicated account manager assigned', 'Flexible contract terms available'].map(x => <p><CheckCircle size={18} />{x}</p>)}<div className="why-line" /><p className="eco-line"><Leaf size={16} /> ECO-CERTIFIED · PAN-INDIA</p></div><div className="direct-card"><h3>Direct Contact</h3><ContactInfo icon={<Phone size={18} />} label="PHONE"><strong>+91 99023 22202<br />+91 99020 02226</strong><small>Mon–Sun, 9am–6pm IST</small></ContactInfo><ContactInfo icon={<Mail size={18} />} label="EMAIL"><strong>rajendra@tatvamasigroup.com</strong><small>Also: tatvamasigroup@gmail.com</small></ContactInfo><ContactInfo icon={<MapPin size={18} />} label="HEAD OFFICE"><strong>No.72, 1st Main Road, Garudachar Palya, Mahadevapura, Bangalore, Karnataka – 560048</strong><small>Registered Office</small></ContactInfo><ContactInfo icon={<ClockIcon />} label="BUSINESS HOURS"><strong>Mon – Sun: 9:00am – 6:00pm</strong><small>Open all days</small></ContactInfo></div></div>{status === 'sent' ? <div className="enquiry-form enquiry-sent"><CheckCircle size={44} /><h2>Thank you, {form.fullName.split(' ')[0]}!</h2><p>Your enquiry has reached our team. We'll call you on {form.phone} within 24 hours with a tailored proposal.</p><a className="submit-btn" href={whatsappUrl()} target="_blank" rel="noopener noreferrer">ALSO SEND ON WHATSAPP <ArrowRight size={18} /></a></div> : <form className="enquiry-form" onSubmit={submitEnquiry}><h2>Facility Enquiry Form</h2><p>Fill in your details and we'll prepare a custom proposal for your facility.</p><div className="form-grid"><Field label="FULL NAME" required placeholder="Your full name" value={form.fullName} onChange={v => updateForm('fullName', v)} error={errors.fullName} /><Field label="COMPANY NAME" required placeholder="Your company" value={form.companyName} onChange={v => updateForm('companyName', v)} error={errors.companyName} /><Field label="EMAIL ADDRESS" required type="email" placeholder="you@company.com" value={form.email} onChange={v => updateForm('email', v)} error={errors.email} /><Field label="PHONE NUMBER" required type="tel" placeholder="+91 XXXXX XXXXX" value={form.phone} onChange={v => updateForm('phone', v)} error={errors.phone} /><Field label="CITY / LOCATION" required placeholder="e.g. Bengaluru" value={form.city} onChange={v => updateForm('city', v)} error={errors.city} /><MultiSelectField label="SERVICE REQUIRED" required options={services.map(s => s.title)} value={form.service} onChange={v => updateForm('service', v)} /></div><Field label="FACILITY SIZE / NO. OF LOCATIONS" placeholder="e.g. 50,000 sq ft, 3 floors, 2 locations" value={form.facilitySize} onChange={v => updateForm('facilitySize', v)} /><label className="field"><span>ADDITIONAL REQUIREMENTS</span><textarea value={form.requirements} onChange={e => updateForm('requirements', e.target.value)} placeholder="Tell us more about your facility, specific requirements, or any questions you have..." /></label><input className="hp-field" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" value={honeypot} onChange={e => setHoneypot(e.target.value)} />{status === 'error' && <p className="form-error">We couldn't send your enquiry just now. Please try again, or <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer">send it on WhatsApp</a>.</p>}<button type="submit" className="submit-btn" disabled={status === 'sending'}>{status === 'sending' ? 'SENDING…' : <>SUBMIT ENQUIRY <ArrowRight size={18} /></>}</button><small className="form-note">By submitting this form you agree to be contacted by our team regarding your enquiry. We do not share your information with third parties.</small></form>}</section><section className="offices wrap"><p className="eyebrow">OUR OFFICES</p><h2>Find Us Across India</h2><div className="office-grid"><OfficeCard city="Bengaluru" tag="HEAD OFFICE" address="No.72, 1st Main Road, Garudachar Palya, Mahadevapura, Bangalore, Karnataka – 560048" phone="+91 99023 22202 / +91 99020 02226" /><OfficeCard city="Mumbai" tag="REGIONAL OFFICE" phone="+91 99023 22202" /><OfficeCard city="Pune" tag="REGIONAL OFFICE" phone="+91 99020 02226" /></div></section><div className="panindia"><div className="wrap panindia-row"><p><Leaf size={16} /> <strong>Pan-India Operations</strong> — We serve 20+ cities including Mumbai, Pune, Bengaluru, Chennai, Hyderabad, Delhi NCR, Ahmedabad, Kolkata, and more.</p><small>Not in the list? Contact us — we expand regularly.</small></div></div><Footer /></>
}

function MultiSelectField({ label, required, options, value, onChange }) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef(null);
  const selected = Array.isArray(value) ? value : [];

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (ref.current && !ref.current.contains(event.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (option) => {
    if (selected.includes(option)) {
      onChange(selected.filter(item => item !== option));
    } else {
      onChange([...selected, option]);
    }
  };

  const removeOption = (option) => {
    onChange(selected.filter(item => item !== option));
  };

  return <div className="field service-multi-field" ref={ref}>
    <span>{label} {required && <b>*</b>}</span>
    <button type="button" className={`multi-select-trigger ${open ? 'open' : ''}`} onClick={() => setOpen(v => !v)}>
      <span className={selected.length ? 'selected-text' : 'placeholder-text'}>{selected.length ? `${selected.length} service${selected.length > 1 ? 's' : ''} selected` : 'Select services'}</span>
      <span className="dropdown-arrow">⌄</span>
    </button>
    {selected.length > 0 && <div className="selected-chips">{selected.map(item => <button type="button" key={item} className="selected-chip" onClick={() => removeOption(item)}>{item}<span>×</span></button>)}</div>}
    {open && <div className="multi-select-menu">{options.map(option => <label key={option} className="multi-select-option">
      <input type="checkbox" checked={selected.includes(option)} onChange={() => toggleOption(option)} />
      <span>{option}</span>
    </label>)}</div>}
    {required && selected.length === 0 && <input tabIndex="-1" autoComplete="off" className="hidden-required-input" required value="" onChange={() => { }} />}
  </div>
}

function ClockIcon() { return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg> }
function ContactInfo({ icon, label, children }) { return <div className="contact-info"><div className="contact-icon">{icon}</div><div><span>{label}</span>{children}</div></div> }
function Field({ label, placeholder, required, value, onChange, type = 'text', error }) { return <label className={`field ${error ? 'has-error' : ''}`}><span>{label} {required && <b>*</b>}</span><input type={type} required={required} value={value || ''} onChange={e => onChange?.(e.target.value)} placeholder={placeholder} aria-invalid={!!error} />{error && <small className="field-error">{error}</small>}</label> }
function OfficeCard({ city, tag, address, phone }) { return <article className="office-card"><div className="office-head"><div className="office-icon"><Building2 size={22} /></div><div><h3>{city}</h3><span>{tag}</span></div></div>{address && <p><MapPin size={15} />{address}</p>}{phone && <p><Phone size={15} />{phone}</p>}<p><Mail size={15} />rajendra@tatvamasigroup.com</p></article> }


const pageMeta = {
  home: { path: '/', title: 'Tatvamasi Group | Facility Management Company in Bangalore', description: 'Tatvamasi Group provides facility management, housekeeping, deep cleaning, pest control, landscaping, carpet shampooing and waste management services in Bangalore and across India.' },
  services: { path: '/services', title: 'Facility Management Services in Bangalore | Tatvamasi Group', description: 'Explore commercial facility management services including housekeeping, deep cleaning, pest control, carpet shampooing, landscaping and waste management in Bangalore.' },
  about: { path: '/about', title: 'About Tatvamasi Group | Eco Facility Management Experts', description: 'Learn about Tatvamasi Eco Client Solutions, a professional facility management company serving corporate and commercial facilities across India.' },
  clients: { path: '/clients', title: 'Tatvamasi Group Clients | Commercial Facility Services', description: 'Tatvamasi Group supports IT companies, offices, healthcare, education, retail, hospitality and manufacturing facilities across Bangalore and India.' },
  contact: { path: '/contact', title: 'Contact Tatvamasi Group | Facility Management Quote Bangalore', description: 'Contact Tatvamasi Group for facility management, housekeeping, cleaning, pest control, landscaping and waste management services in Bangalore.' },
};

const serviceContent = {
  facility: {
    intro: 'Tatvamasi Group delivers facility management services in Bangalore for offices, IT parks, campuses and commercial buildings that need dependable daily operations.',
    benefits: ['Single accountable facility partner', 'Better uptime and workplace safety', 'Consistent service standards across locations', 'Cleaner, more productive workplaces'],
    included: ['Daily facility operations', 'Preventive maintenance coordination', 'Vendor and utility management', 'Safety checks and audit support', 'Helpdesk and issue tracking'],
    industries: ['IT parks', 'Corporate offices', 'Educational campuses', 'Healthcare facilities', 'Manufacturing units'],
    faqs: [
      ['Do you provide facility management services in Bangalore?', 'Yes. Tatvamasi Group provides facility management services in Bangalore and supports multi-city operations across India.'],
      ['Can you manage multiple facility vendors?', 'Yes. We coordinate vendors, schedules, maintenance support and reporting through one accountable facility management process.'],
      ['Do you support corporate offices and IT parks?', 'Yes. We serve offices, IT parks, commercial buildings, campuses and enterprise facilities.'],
    ],
  },
  deep: {
    intro: 'Our deep cleaning services in Bangalore help offices, IT facilities and commercial spaces restore hygiene standards with trained teams and eco-conscious products.',
    benefits: ['Improved workplace hygiene', 'Cleaner high-touch surfaces', 'Better readiness after renovation or fit-outs', 'Scheduled cleaning without disrupting operations'],
    included: ['Floor and surface deep cleaning', 'High-touch sanitization', 'Post-construction cleaning', 'Steam cleaning support', 'Server room and sensitive area cleaning'],
    industries: ['Corporate offices', 'IT companies', 'Retail spaces', 'Healthcare facilities', 'Educational institutions'],
    faqs: [
      ['What is included in deep cleaning services?', 'Deep cleaning covers detailed floor, surface, washroom, pantry, glass, high-touch and hard-to-reach area cleaning based on the site requirement.'],
      ['Do you provide commercial deep cleaning in Bangalore?', 'Yes. We provide commercial deep cleaning services in Bangalore for offices, campuses and business facilities.'],
      ['Can deep cleaning be scheduled after office hours?', 'Yes. We can schedule deep cleaning during weekends, holidays or after business hours to reduce disruption.'],
    ],
  },
  housekeeping: {
    intro: 'Tatvamasi Group provides housekeeping services in Bangalore for offices and commercial facilities that need trained, reliable and well-managed daily staff.',
    benefits: ['Cleaner offices every day', 'Managed and uniformed staff', 'Better washroom and pantry hygiene', 'Quality checks and supervisor oversight'],
    included: ['Daily housekeeping staff', 'Washroom cleaning', 'Pantry upkeep', 'Shift planning', 'Consumable coordination', 'Supervisor quality checks'],
    industries: ['Corporate offices', 'IT campuses', 'Hospitals and clinics', 'Schools and colleges', 'Retail and hospitality'],
    faqs: [
      ['Do you provide housekeeping staff for offices?', 'Yes. We provide trained housekeeping staff for offices, corporate facilities and commercial buildings.'],
      ['Can you support multiple shifts?', 'Yes. We can plan housekeeping teams across shifts based on footfall, facility size and operating hours.'],
      ['Are housekeeping teams supervised?', 'Yes. Our housekeeping services include supervisor oversight, schedules and quality checks.'],
    ],
  },
  pest: {
    intro: 'Our pest control services in Bangalore protect offices, commercial buildings and campuses through safe, monitored and preventive pest management.',
    benefits: ['Safer workplace environment', 'Preventive monitoring', 'Low-disruption treatments', 'Support for compliance-focused facilities'],
    included: ['Rodent control', 'Termite treatment', 'Cockroach and insect control', 'Preventive monitoring', 'Low-toxicity treatment options', 'Scheduled service contracts'],
    industries: ['Corporate offices', 'Healthcare facilities', 'Retail spaces', 'Food service areas', 'Warehouses'],
    faqs: [
      ['Do you provide pest control for commercial properties?', 'Yes. We provide pest control services for offices, commercial facilities, campuses, warehouses and managed buildings.'],
      ['Are treatments safe for workplaces?', 'We use suitable treatment plans and low-toxicity options where required for workplace environments.'],
      ['Can pest control be part of a facility contract?', 'Yes. Pest control can be included with facility management, housekeeping and cleaning contracts.'],
    ],
  },
  'carpet-shampooing': {
    intro: 'Tatvamasi Group offers carpet shampooing services in Bangalore for offices and commercial interiors that need cleaner, fresher carpets with minimal downtime.',
    benefits: ['Fresher office interiors', 'Reduced odour and visible stains', 'Improved carpet appearance', 'Office-ready finishing'],
    included: ['Carpet shampooing', 'Stain treatment', 'Odour control', 'Upholstery care', 'Quick-drying process', 'Final inspection'],
    industries: ['Corporate offices', 'Hotels', 'IT companies', 'Conference spaces', 'Retail interiors'],
    faqs: [
      ['Do you provide office carpet shampooing?', 'Yes. We provide carpet shampooing services for offices, conference rooms, lobbies and commercial interiors.'],
      ['How long does carpet shampooing take to dry?', 'Drying time depends on carpet type, ventilation and treatment area. We plan work to reduce business disruption.'],
      ['Can you remove carpet stains?', 'We treat common stains and odours as part of the carpet shampooing process, subject to fabric and stain condition.'],
    ],
  },
  landscaping: {
    intro: 'Our landscaping services in Bangalore help corporate campuses, offices and institutions maintain clean, green and professional outdoor spaces.',
    benefits: ['Better campus appearance', 'Healthier lawns and plants', 'Planned garden maintenance', 'Improved outdoor experience for employees and visitors'],
    included: ['Lawn care', 'Plant maintenance', 'Irrigation checks', 'Tree pruning', 'Pathway upkeep', 'Indoor plant support'],
    industries: ['IT parks', 'Corporate campuses', 'Educational institutions', 'Hospitality properties', 'Residential communities'],
    faqs: [
      ['Do you maintain corporate landscapes?', 'Yes. We provide landscaping services for corporate campuses, offices, IT parks and institutional properties.'],
      ['Can you manage indoor plants?', 'Yes. Indoor plant care can be included with landscaping and facility management services.'],
      ['Do you offer regular garden maintenance contracts?', 'Yes. We offer scheduled landscaping and garden maintenance contracts based on property size and requirements.'],
    ],
  },
  waste: {
    intro: 'Tatvamasi Group provides waste management services in Bangalore for commercial facilities that need responsible segregation, disposal and reporting support.',
    benefits: ['Cleaner waste handling process', 'Improved segregation discipline', 'Support for recycling goals', 'Better reporting for facility teams'],
    included: ['Waste segregation', 'Recycling coordination', 'E-waste disposal support', 'Hazardous waste coordination', 'Monthly reports', 'Zero-landfill goal support'],
    industries: ['Corporate offices', 'IT campuses', 'Manufacturing units', 'Healthcare facilities', 'Retail and hospitality'],
    faqs: [
      ['Do you provide commercial waste management?', 'Yes. We provide commercial waste management support for offices, campuses, facilities and business properties.'],
      ['Can you support waste segregation?', 'Yes. Waste segregation, recycling support and reporting can be included in the service plan.'],
      ['Do you handle e-waste disposal?', 'We support e-waste disposal coordination as part of responsible waste management programs.'],
    ],
  },
};

const baseSchemas = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Tatvamasi Group',
    legalName: 'Tatvamasi Eco Client Solutions Pvt Ltd',
    url: SITE_URL,
    logo: `${SITE_URL}/assets/tatvamasi-group-logo.png`,
    email: 'rajendra@tatvamasigroup.com',
    telephone: '+91 99023 22202',
    sameAs: [SITE_URL],
  },
  {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: 'Tatvamasi Group',
    url: SITE_URL,
    image: `${SITE_URL}/assets/tatvamasi-group-logo.png`,
    telephone: '+91 99023 22202',
    email: 'rajendra@tatvamasigroup.com',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'No.72, 1st Main Road, Garudachar Palya, Mahadevapura',
      addressLocality: 'Bangalore',
      addressRegion: 'Karnataka',
      postalCode: '560048',
      addressCountry: 'IN',
    },
    areaServed: ['Bangalore', 'Bengaluru', 'India'],
    openingHours: 'Mo-Su 09:00-18:00',
  },
];

function setMeta(name, content) {
  let tag = document.querySelector(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('name', name);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function setPropertyMeta(property, content) {
  let tag = document.querySelector(`meta[property="${property}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute('property', property);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function buildBreadcrumbSchema(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

function buildFaqSchema(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([question, answer]) => ({
      '@type': 'Question',
      name: question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: answer,
      },
    })),
  };
}

function buildServiceSchema(service) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${service.keyword} in Bangalore`,
    serviceType: service.keyword,
    description: serviceContent[service.slug].intro,
    provider: {
      '@type': 'Organization',
      name: 'Tatvamasi Group',
      url: SITE_URL,
    },
    areaServed: {
      '@type': 'City',
      name: 'Bangalore',
    },
    url: `${SITE_URL}${service.route}`,
  };
}

function SEO({ meta, schemas = [] }) {
  React.useEffect(() => {
    const url = `${SITE_URL}${meta.path}`;
    document.title = meta.title;
    setMeta('description', meta.description);
    setMeta('robots', 'index, follow');
    setMeta('keywords', 'facility management company Bangalore, housekeeping services Bangalore, deep cleaning services Bangalore, pest control services Bangalore, carpet shampooing Bangalore, landscaping services Bangalore, waste management services Bangalore, commercial cleaning services');
    setPropertyMeta('og:title', meta.title);
    setPropertyMeta('og:description', meta.description);
    setPropertyMeta('og:url', url);
    setPropertyMeta('og:type', 'website');
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', url);
    document.querySelectorAll('script[data-seo-jsonld="true"]').forEach(tag => tag.remove());
    [...baseSchemas, ...schemas].forEach(schema => {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.seoJsonld = 'true';
      script.textContent = JSON.stringify(schema);
      document.head.appendChild(script);
    });
  }, [meta, schemas]);
  return null;
}

function ServicePage({ service }) {
  const content = serviceContent[service.slug];
  const related = services.filter(item => item.slug !== service.slug).slice(0, 3);
  const Icon = service.icon;
  const meta = {
    path: service.route,
    title: `${service.keyword} in Bangalore | Tatvamasi Group`,
    description: `${service.keyword} in Bangalore for offices, IT parks and commercial facilities. Get reliable, eco-conscious service plans from Tatvamasi Group.`,
  };
  const breadcrumbs = [
    { name: 'Home', path: '/' },
    { name: 'Services', path: '/services' },
    { name: service.keyword, path: service.route },
  ];
  return <>
    <SEO meta={meta} schemas={[buildServiceSchema(service), buildFaqSchema(content.faqs), buildBreadcrumbSchema(breadcrumbs)]} />
    <Header page="SERVICES" />
    <section className="service-hero"><Ambient /><div className="wrap"><p className="eyebrow muted">{service.sub}</p><h1>{service.keyword} in Bangalore</h1><p>{content.intro}</p></div></section>
    <main className="seo-service-page wrap">
      <section className="seo-service-intro">
        <div className="service-img"><img src={service.image} alt={service.imageAlt} loading="eager" /><span className={`badge big ${service.badge.includes('ECO') ? 'eco' : ''}`}>{service.badge}</span></div>
        <div className="service-info"><div className="service-kicker"><span><Icon size={22} /></span>{service.keyword.toUpperCase()}</div><h2>Commercial {service.keyword}</h2><p>{content.intro}</p><button onClick={() => routeTo('contact')} className="primary enquire">REQUEST A QUOTE <ArrowRight size={18} /></button></div>
      </section>
      <SeoListSection title="Benefits" items={content.benefits} />
      <SeoListSection title="What Is Included" items={content.included} />
      <SeoListSection title="Industries Served" items={content.industries} />
      <section className="seo-content-band"><p className="eyebrow">WHY CHOOSE US</p><h2>Why Choose Tatvamasi Group</h2><p>Tatvamasi Group combines trained teams, eco-conscious products, supervisor oversight and Pan-India facility experience. We build service plans around your building type, footfall, operating hours and compliance needs.</p></section>
      <section className="seo-content-band"><p className="eyebrow">FAQ</p><h2>{service.keyword} FAQs</h2><div className="faq-list">{content.faqs.map(([q, a]) => <article key={q}><h3>{q}</h3><p>{a}</p></article>)}</div></section>
      <section className="seo-content-band related-services"><p className="eyebrow">RELATED SERVICES</p><h2>Explore Related Services</h2><div>{related.map(item => <button key={item.slug} onClick={() => routeTo(item.route)}>{item.keyword}<ArrowRight size={16} /></button>)}</div></section>
    </main>
    <section className="custom-cta"><div><h2>Need {service.keyword}?</h2><p>Talk to Tatvamasi Group for a custom service plan for your Bangalore facility.</p></div><button onClick={() => routeTo('contact')}>CONTACT US <ArrowRight size={22} /></button></section>
    <Footer />
  </>;
}

function SeoListSection({ title, items }) {
  return <section className="seo-content-band"><p className="eyebrow">{title.toUpperCase()}</p><h2>{title}</h2><div className="points">{items.map(item => <div key={item}><CheckCircle size={19} />{item}</div>)}</div></section>;
}

function ScrollToTop() {
  const location = useLocation();
  React.useEffect(() => {
    if (location.hash) {
      requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    } else {
      const lenis = window.__lenis;
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
  }, [location.pathname, location.hash]);
  return null;
}

function RouterBridge() {
  const navigate = useNavigate();
  React.useEffect(() => {
    window.__tatvamasiNavigate = navigate;
    return () => { delete window.__tatvamasiNavigate; };
  }, [navigate]);
  return null;
}

function LayoutEffects() {
  const location = useLocation();
  React.useEffect(() => {
    const root = document.documentElement;
    const header = document.querySelector('.header');
    const topbar = document.querySelector('.topbar');
    const tabs = document.querySelector('.tabs');
    const update = () => {
      const headerH = header?.offsetHeight || 86;
      const chromeH = (topbar?.offsetHeight || 0) + headerH;
      const tabsH = tabs?.offsetHeight || 0;
      root.style.setProperty('--header-h', `${headerH}px`);
      root.style.setProperty('--chrome-h', `${chromeH}px`);
      root.style.setProperty('--sticky-offset', `${headerH + tabsH}px`);
    };
    update();
    const ro = new ResizeObserver(update);
    if (header) ro.observe(header);
    if (topbar) ro.observe(topbar);
    if (tabs) ro.observe(tabs);
    window.addEventListener('resize', update);
    return () => { ro.disconnect(); window.removeEventListener('resize', update); };
  }, [location.pathname]);
  return null;
}

function useLenis() {
  React.useEffect(() => {
    const lenis = new Lenis({ autoRaf: true, lerp: 0.1 });
    window.__lenis = lenis;
    return () => { lenis.destroy(); delete window.__lenis; };
  }, []);
}

function PremiumChrome() {
  const location = useLocation();
  useSculptureMotion(location.pathname);
  return <><ScrollChoreography pathname={location.pathname} /><RouteCurtain pathname={location.pathname} /></>;
}

function PageWithSEO({ page, children }) {
  const meta = pageMeta[page];
  const breadcrumbs = page === 'home' ? [] : [buildBreadcrumbSchema([{ name: 'Home', path: '/' }, { name: meta.title.split('|')[0].trim(), path: meta.path }])];
  return <><SEO meta={meta} schemas={breadcrumbs} />{children}</>;
}

function App() {
  useLenis();
  return <BrowserRouter>
    <RouterBridge />
    <LayoutEffects />
    <ScrollToTop />
    <PremiumChrome />
    <Preloader />
    <Grain />
    <Routes>
      <Route path="/" element={<PageWithSEO page="home"><HomePage /></PageWithSEO>} />
      <Route path="/services" element={<PageWithSEO page="services"><ServicesPage /></PageWithSEO>} />
      <Route path="/about" element={<PageWithSEO page="about"><AboutPage /></PageWithSEO>} />
      <Route path="/clients" element={<PageWithSEO page="clients"><ClientsPage /></PageWithSEO>} />
      <Route path="/contact" element={<PageWithSEO page="contact"><ContactPage /></PageWithSEO>} />
      {services.map(service => <Route key={service.slug} path={service.route} element={<ServicePage service={service} />} />)}
      <Route path="*" element={<PageWithSEO page="home"><HomePage /></PageWithSEO>} />
    </Routes>
  </BrowserRouter>;
}

createRoot(document.getElementById('root')).render(<App />);
