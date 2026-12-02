import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowRight,
  CheckCircle2,
  Shield,
  Layers,
  Scissors,
  Factory,
  Gauge,
  Truck,
  Phone,
  Mail,
  MapPin,
  Clock,
  Menu,
  X,
  HardHat,
  BarChart3,
  Award,
  Cpu,
  Sparkles,
} from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import SeoHead from '../../components/SeoHead';
import { enquiriesApi, getApiErrorMessage } from '../../services/api';

const TAPE_CATEGORIES = [
  {
    name: 'Acrylic Foam Bonding Tape',
    code: 'AFB Series',
    specs: '0.8mm – 2.0mm | High-Shear VHB Grade',
    desc: 'Structural viscoelastic bonding for exterior claddings, roof rails, spoiler attachments, and body-side moldings.',
  },
  {
    name: 'Automotive Masking & Paint Tape',
    code: 'AMP Series',
    specs: 'Up to 160°C Bake Resistance | Clean Peel',
    desc: 'Sharp paint-line masking for OEM multi-stage paint booths, e-coat lines, and two-tone clearcoat finishing.',
  },
  {
    name: 'Wire Harness & Cloth Tape',
    code: 'WHC Series',
    specs: 'PET Fleece & Abrasion Cloth | Low-VOC',
    desc: 'Engine-bay and cabin wire loom bundling engineered for rattle dampening, flame retardancy, and fluid resistance.',
  },
  {
    name: 'Die-Cut & Emblem Mounting Tape',
    code: 'DEM Series',
    specs: 'Precision Slit 10mm – 50mm | OEM Liner',
    desc: 'Custom-converted double-coated acrylic transfer systems for badging, chrome trim, and interior bezel assembly.',
  },
  {
    name: 'Heat-Resistant Polyimide & Foil Tape',
    code: 'HPF Series',
    specs: 'Up to 260°C | Dielectric & Thermal Shield',
    desc: 'EV battery pack cell insulation, exhaust heat reflection, and solder-mask protection for automotive electronics.',
  },
  {
    name: 'Surface Protection & Transit Film',
    code: 'SPT Series',
    specs: 'UV-Stabilized Polyolefin | Residue-Free',
    desc: 'Temporary gloss-surface protection for painted fascias, instrument clusters, and stainless trim during transit.',
  },
  {
    name: 'NVH Acoustic & Foam Dampening Tape',
    code: 'NVH Series',
    specs: '1.0mm – 5.0mm Closed-Cell EPDM / PU',
    desc: 'Squeak-and-rattle elimination, HVAC gasket sealing, and cabin acoustic isolation for passenger & EV platforms.',
  },
  {
    name: 'Reflective & Safety Marking Tape',
    code: 'RSM Series',
    specs: 'ECE-104 / AIS-090 Conforming Grade',
    desc: 'High-visibility prismatic conspicuity markings for commercial fleets, chassis carriers, and utility vehicles.',
  },
];

const SOLUTIONS = [
  {
    title: 'Exterior Trim & Emblem Bonding',
    tag: 'Structural Adhesion',
    points: [
      'Replaces mechanical rivets & spot welds on composite panels',
      'Accommodates thermal expansion between steel, aluminum & ABS',
      'Weather, UV, and car-wash chemical resistant',
    ],
  },
  {
    title: 'EV Battery & Thermal Insulation',
    tag: 'Next-Gen Powertrain',
    points: [
      'High-dielectric polyimide and glass-cloth barriers',
      'Flame-retardant wire harness wrapping up to 150°C continuous',
      'Zero-halogen, low-outgassing formulations',
    ],
  },
  {
    title: 'Precision Paint & Coating Masking',
    tag: 'OEM Paint Shop',
    points: [
      'Crisp edge definition with zero adhesive transfer after oven cure',
      'Custom slit widths from 12mm to 72mm on demand',
      'Traceable batch lots with roll-level length accounting',
    ],
  },
  {
    title: 'NVH Sealing & Interior Assembly',
    tag: 'Cabin Comfort',
    points: [
      'Eliminates dashboard, door-trim, and pillar squeaks',
      'Compressible foam carriers conform to complex 3D contours',
      'Supports automated and manual floor cut-to-length kitting',
    ],
  },
];

const INDUSTRIES = [
  {
    title: 'Tier 1 Automotive Systems',
    desc: 'Cockpit modules, lighting assemblies, exterior bumper fascias, and seating sub-assemblies.',
  },
  {
    title: 'Tier 2 Precision Converters',
    desc: 'Stamping houses, injection molders, decorative stickering units, and emblem fabricators.',
  },
  {
    title: 'EV & Battery Pack OEMs',
    desc: 'Cell-to-pack thermal barriers, busbar insulation, and high-voltage harness bundling.',
  },
  {
    title: 'Commercial & Fleet Bodybuilders',
    desc: 'Panel bonding, roof seam sealing, and regulatory reflective conspicuity markings.',
  },
];

const CAPABILITIES = [
  {
    icon: Layers,
    metric: '200+ SKUs',
    title: 'Comprehensive Tape Portfolio',
    desc: 'Over 200 qualified adhesive tape specifications maintained in active inventory across 8 specialized automotive categories.',
  },
  {
    icon: Scissors,
    metric: '100% Roll Traceable',
    title: 'Precision Cut-to-Length Control',
    desc: 'Every physical roll carries a unique ID. Partial cuts return exact remaining metres to shelf inventory with zero guesswork.',
  },
  {
    icon: Factory,
    metric: 'Multi-Vendor Sourcing',
    title: 'Resilient Supply Chain',
    desc: 'Qualified multi-vendor procurement pipelines prevent line stoppages and enable transparent vendor cost comparison.',
  },
  {
    icon: Shield,
    metric: 'Zero-Defect Isolation',
    title: 'Damaged Stock Quarantine',
    desc: 'Damaged or edge-compromised rolls are flagged immediately and excluded from usable floor inventory and valuation.',
  },
];

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(TAPE_CATEGORIES[0].name);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    category: 'Acrylic Foam Bonding Tape',
    message: '',
  });

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await enquiriesApi.create(formData);
      toast.success('Enquiry submitted! Motobond Industries team will contact you shortly.');
      setSubmitted(true);
      setFormData({
        name: '',
        company: '',
        email: '',
        phone: '',
        category: 'Acrylic Foam Bonding Tape',
        message: '',
      });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit enquiry'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <SeoHead
        title="Motobond Industries | Automotive Adhesive Tapes & Inventory Systems"
        description="Motobond Industries supplies 200+ automotive adhesive tape SKUs for bonding, stickering, masking, and NVH applications to Tier 1 and Tier 2 suppliers."
      />

      {/* 1. Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a href="#top" aria-label="Motobond Industries Home">
            <BrandLogo subtitle="Automotive Adhesive Systems" />
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#about" className="hover:text-slate-950 transition">
              About Us
            </a>
            <a href="#solutions" className="hover:text-slate-950 transition">
              Solutions
            </a>
            <a href="#categories" className="hover:text-slate-950 transition">
              Categories
            </a>
            <a href="#capabilities" className="hover:text-slate-950 transition">
              Capabilities
            </a>
            <a href="#contact" className="hover:text-slate-950 transition">
              Contact
            </a>
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <Link
              to="/employee"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50 transition"
            >
              <HardHat className="h-3.5 w-3.5 text-amber-600" />
              Employee Portal
            </Link>
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0B192C] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 shadow-sm transition"
            >
              <BarChart3 className="h-3.5 w-3.5 text-blue-400" />
              Admin Portal
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="lg:hidden rounded-lg border border-slate-200 p-2 text-slate-700"
            aria-label="Toggle navigation"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen ? (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="grid grid-cols-2 gap-2 text-sm font-medium text-slate-700">
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                About Us
              </a>
              <a href="#solutions" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Solutions
              </a>
              <a href="#categories" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Categories
              </a>
              <a href="#capabilities" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Capabilities
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Contact
              </a>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
              <Link
                to="/employee"
                className="flex-1 text-center rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800"
              >
                Employee Portal
              </Link>
              <Link
                to="/admin"
                className="flex-1 text-center rounded-lg bg-[#0B192C] px-4 py-2.5 text-sm font-semibold text-white"
              >
                Admin Portal
              </Link>
            </div>
          </div>
        ) : null}
      </header>

      <main id="top">
        {/* 2. Hero Section */}
        <section className="relative overflow-hidden bg-[#0B192C] text-white">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                'radial-gradient(circle at 1px 1px, rgba(148,163,184,0.35) 1px, transparent 0)',
              backgroundSize: '28px 28px',
            }}
          />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-400/30 bg-blue-500/10 px-3.5 py-1 text-xs font-semibold tracking-wide text-blue-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  TIER 1 & TIER 2 AUTOMOTIVE TAPE SPECIALISTS
                </div>
                <h1 className="mt-6 text-3xl sm:text-5xl font-extrabold tracking-tight text-white leading-[1.12]">
                  Precision Adhesive Tape Systems Built for Automotive Scale.
                </h1>
                <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300">
                  Motobond Industries delivers over 200 engineered adhesive tape grades for
                  automotive branding, structural emblem mounting, wire harness wrapping, and
                  paint-shop masking — backed by real-time roll-level inventory control.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <Link
                    to="/employee"
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:bg-blue-500 transition"
                  >
                    Open Employee Workspace
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/15 transition"
                  >
                    Open Admin Console
                  </Link>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 px-3 py-3 text-sm font-semibold text-slate-300 hover:text-white transition"
                  >
                    Request Technical Quote
                    <ArrowRight className="h-4 w-4" />
                  </a>
                </div>

                <div className="mt-10 grid grid-cols-3 gap-6 border-t border-white/10 pt-8 max-w-xl">
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-white">200+</div>
                    <div className="mt-1 text-xs text-slate-400">Active Tape Grades</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-white">100%</div>
                    <div className="mt-1 text-xs text-slate-400">Roll-ID Traceability</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-white">260°C</div>
                    <div className="mt-1 text-xs text-slate-400">Max Thermal Rating</div>
                  </div>
                </div>
              </div>

              {/* Right visual card: Clean industrial schematic */}
              <div className="lg:col-span-5">
                <div className="rounded-2xl border border-white/15 bg-slate-900/90 p-6 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-400">
                        Live Operations Architecture
                      </p>
                      <h2 className="mt-0.5 text-base font-semibold text-white">
                        Roll-Level Cut-to-Length Traceability
                      </h2>
                    </div>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                      Zero Waste Logic
                    </span>
                  </div>

                  {/* Crisp SVG illustration of roll cutting */}
                  <div className="my-5 rounded-xl bg-[#0B192C] p-5 ring-1 ring-white/10">
                    <svg viewBox="0 0 360 135" className="w-full h-auto" aria-label="Tape Roll Traceability Diagram">
                      {/* Tape Roll */}
                      <circle cx="64" cy="68" r="42" fill="#1E293B" stroke="#3B82F6" strokeWidth="3" />
                      <circle cx="64" cy="68" r="28" fill="none" stroke="#60A5FA" strokeWidth="1.5" strokeDasharray="4 3" />
                      <circle cx="64" cy="68" r="14" fill="#0B192C" stroke="#94A3B8" strokeWidth="2" />
                      {/* Unrolled strip */}
                      <rect x="64" y="26" width="210" height="14" rx="2" fill="#3B82F6" opacity="0.9" />
                      {/* Cut marker */}
                      <line x1="200" y1="16" x2="200" y2="52" stroke="#F59E0B" strokeWidth="2.5" strokeDasharray="4 3" />
                      <rect x="200" y="26" width="74" height="14" rx="2" fill="#F59E0B" opacity="0.95" />
                      {/* Labels */}
                      <text x="128" y="64" fill="#E2E8F0" fontSize="11" fontFamily="Inter, sans-serif" fontWeight="600">
                        ROLL00042 • 100.0 m
                      </text>
                      <text x="128" y="83" fill="#FCD34D" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                        Cut Issued: -35.0 m
                      </text>
                      <text x="128" y="102" fill="#6EE7B7" fontSize="10.5" fontFamily="JetBrains Mono, monospace">
                        Shelf Balance: 65.0 m
                      </text>
                    </svg>
                  </div>

                  <div className="space-y-2.5 text-xs text-slate-300">
                    <div className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5">
                      <span>Unique Roll Identification</span>
                      <span className="font-mono text-blue-300">ROLL00001+</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5">
                      <span>Atomic Over-Cut Prevention</span>
                      <span className="font-mono text-emerald-300">Enforced</span>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-white/5 px-3.5 py-2.5">
                      <span>Multi-Vendor Purchase Ledger</span>
                      <span className="font-mono text-amber-300">Real-Time</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Company Introduction */}
        <section className="border-b border-slate-200 bg-slate-50 py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Company Introduction
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Engineered Bonding Supply for High-Velocity Manufacturing Lines.
                </h2>
              </div>
              <div className="lg:col-span-7 text-slate-600 leading-relaxed space-y-3 text-sm sm:text-base">
                <p>
                  <strong className="text-slate-900">Motobond Industries</strong> is an industrial
                  adhesive tape distributor and converting partner serving India’s leading Tier 1
                  and Tier 2 automotive component manufacturers. We bridge global adhesive
                  polymer engineering with just-in-time production floor availability.
                </p>
                <p>
                  Unlike commodity suppliers, Motobond Industries manages every incoming roll at
                  an individual metre level—enabling precise slitting, partial-roll returns,
                  multi-vendor sourcing, and uninterrupted supply continuity across 200+ tape SKUs.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 4. About Us */}
        <section id="about" className="py-16 sm:py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">About Us</p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Built on Material Discipline, Traceability, and Automotive Reliability.
                </h2>
                <p className="mt-4 text-slate-600 leading-relaxed">
                  Modern vehicles rely on lightweight composites, anodized trim, and vibration-free
                  electronics where mechanical fasteners fall short. Motobond Industries partners
                  with OEM stickering, branding, and sub-assembly lines to supply high-performance
                  tapes cut cleanly to operational lengths.
                </p>
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {[
                    {
                      icon: Award,
                      title: 'OEM Spec Alignment',
                      text: 'Consistent thickness, peel adhesion, and thermal tolerances across every batch.',
                    },
                    {
                      icon: Cpu,
                      title: 'Digital Roll Ledger',
                      text: 'Every receipt, floor cut, adjustment, and damaged roll logged in MongoDB.',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <Icon className="h-5 w-5 text-blue-600" />
                        <h3 className="mt-3 text-sm font-semibold text-slate-900">{item.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.text}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-[#0B192C] p-8 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-400">
                  Operational Guarantee
                </p>
                <h3 className="mt-2 text-xl font-bold">
                  From Bulk Master Rolls to Exact Assembly Lengths
                </h3>
                <ul className="mt-6 space-y-4 text-sm text-slate-300">
                  {[
                    'Individual roll tracking from vendor dock to cutting bench',
                    'Automated remaining-length calculation and shelf return',
                    'Minimum stock threshold monitoring to prevent line-down events',
                    'Strict exclusion of damaged or compromised rolls from dispatch',
                  ].map((point) => (
                    <li key={point} className="flex items-start gap-3">
                      <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Automotive Adhesive Tape Solutions */}
        <section id="solutions" className="border-t border-slate-200 bg-slate-50 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Automotive Adhesive Tape Solutions
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Purpose-Built Bonding for Every Vehicle Zone
              </h2>
              <p className="mt-3 text-slate-600">
                High-cohesion acrylics, clean-removal masking films, and acoustic foams tailored for
                interior, exterior, paint-shop, and EV powertrain stations.
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
              {SOLUTIONS.map((sol) => (
                <div
                  key={sol.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs hover:border-blue-300 transition"
                >
                  <span className="inline-flex rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                    {sol.tag}
                  </span>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">{sol.title}</h3>
                  <ul className="mt-4 space-y-2.5">
                    {sol.points.map((pt) => (
                      <li key={pt} className="flex items-start gap-2.5 text-sm text-slate-600">
                        <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Product Categories */}
        <section id="categories" className="py-16 sm:py-20 bg-white border-t border-slate-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Product Categories
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  8 Core Industrial Tape Families (200+ SKUs)
                </h2>
              </div>
              <Link
                to="/employee"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700"
              >
                Browse Live SKU Inventory
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {TAPE_CATEGORIES.map((cat) => {
                const active = selectedCategory === cat.name;
                return (
                  <button
                    key={cat.name}
                    type="button"
                    onClick={() => {
                      setSelectedCategory(cat.name);
                      setFormData((prev) => ({ ...prev, category: cat.name }));
                    }}
                    className={`text-left rounded-xl border p-5 transition ${
                      active
                        ? 'border-blue-600 bg-blue-50/40 ring-1 ring-blue-600'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600">
                      {cat.code}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-slate-900">{cat.name}</h3>
                    <p className="mt-1.5 text-[11px] font-medium text-slate-500">{cat.specs}</p>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600">{cat.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* 7. Industries Served */}
        <section className="bg-[#0B192C] text-white py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-400">
                Industries Served
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">
                Trusted Across the Automotive Value Chain
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {INDUSTRIES.map((ind) => (
                <div
                  key={ind.title}
                  className="rounded-xl border border-white/10 bg-white/5 p-6"
                >
                  <Truck className="h-6 w-6 text-amber-400" />
                  <h3 className="mt-4 text-base font-bold text-white">{ind.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">{ind.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 8. Company Capabilities */}
        <section id="capabilities" className="py-16 sm:py-20 bg-white border-b border-slate-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                Company Capabilities
              </p>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Operational Precision at Every Stage
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {CAPABILITIES.map((cap) => {
                const Icon = cap.icon;
                return (
                  <div
                    key={cap.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0B192C] text-white">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono text-xs font-semibold text-blue-700">
                        {cap.metric}
                      </span>
                    </div>
                    <h3 className="mt-4 text-base font-bold text-slate-900">{cap.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">{cap.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* 9. Why Choose Us */}
        <section className="bg-slate-50 py-16 sm:py-20 border-b border-slate-200">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5">
                <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Why Choose Motobond Industries
                </p>
                <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  Built to Eliminate Stock Blind Spots & Cutting Waste.
                </h2>
                <p className="mt-4 text-slate-600 leading-relaxed">
                  Generic spreadsheets fail when partially cut rolls return to inventory. Our
                  integrated inventory architecture tracks exact remaining metres per physical roll.
                </p>
              </div>
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Gauge,
                    title: 'Real-Time Stock Valuation',
                    desc: 'Live valuation computed directly from usable remaining roll lengths.',
                  },
                  {
                    icon: Shield,
                    title: 'Atomic Concurrency Guard',
                    desc: 'Database-level safeguards prevent double deductions and negative roll balances.',
                  },
                  {
                    icon: Factory,
                    title: 'Multi-Vendor Analytics',
                    desc: 'Full purchase order traceability across every qualified tape manufacturer.',
                  },
                  {
                    icon: Scissors,
                    title: 'Zero-Friction Floor UX',
                    desc: 'Dedicated Employee and Admin portals accessible directly without login delays.',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                    >
                      <Icon className="h-5 w-5 text-blue-600" />
                      <h3 className="mt-3 text-sm font-bold text-slate-900">{item.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 10 & 11. Contact Information & Enquiry Form */}
        <section id="contact" className="py-16 sm:py-20 bg-white">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              {/* Contact Details */}
              <div className="lg:col-span-5 space-y-6">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-blue-600">
                    Contact & Technical Sales
                  </p>
                  <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    Connect With Motobond Industries
                  </h2>
                  <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                    Request sample rolls, custom slitting dimensions, or OEM supply schedules from
                    our engineering desk.
                  </p>
                </div>

                <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50 p-6">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Headquarters & Converting Facility
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        Plot B-24, Chakan Automotive Industrial Zone, Phase II, Pune, Maharashtra
                        410501
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Phone className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        B2B Sales Desk
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">+91 20 6710 4800</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Mail className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Engineering & Procurement
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        sales@motobondindustries.com
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3.5">
                    <Clock className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Operating Hours
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-slate-900">
                        Monday – Saturday, 08:30 AM – 06:30 PM IST
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enquiry Form */}
              <div className="lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
                  <h3 className="text-lg font-bold text-slate-900">Send a Product Enquiry</h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Specify your tape application or SKU requirements and our team will reply
                    within one business day.
                  </p>

                  {submitted ? (
                    <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-emerald-900">
                      <div className="flex items-center gap-2 font-semibold">
                        <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                        Enquiry Recorded Successfully
                      </div>
                      <p className="mt-1 text-sm text-emerald-800">
                        Your message has been logged in our system. Our sales engineering team will
                        follow up shortly.
                      </p>
                      <button
                        type="button"
                        onClick={() => setSubmitted(false)}
                        className="mt-4 text-xs font-semibold text-emerald-700 underline"
                      >
                        Submit another enquiry
                      </button>
                    </div>
                  ) : null}

                  <form onSubmit={handleEnquirySubmit} className="mt-6 space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="e.g., Siddharth Verma"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Company Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.company}
                          onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                          placeholder="e.g., AutoComp Tier-1 Systems"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Work Email *
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="name@company.com"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          placeholder="+91 98XXX XXXXX"
                          className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Tape Category of Interest
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      >
                        {TAPE_CATEGORIES.map((cat) => (
                          <option key={cat.name} value={cat.name}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Application & Volume Details *
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Share substrate materials, required width/thickness, temperature conditions, and estimated monthly metres..."
                        className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#0B192C] px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
                    >
                      {submitting ? 'Submitting Enquiry...' : 'Submit Technical Enquiry'}
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 12. Professional Footer */}
      <footer className="border-t border-slate-200 bg-[#0B192C] text-slate-300">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2">
              <BrandLogo dark subtitle="Automotive Adhesive Systems" />
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                Motobond Industries delivers industrial-grade adhesive tape supply and precision
                roll-level inventory control for automotive branding, stickering, and OEM assembly.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Company
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <a href="#about" className="hover:text-white transition">
                    About Motobond Industries
                  </a>
                </li>
                <li>
                  <a href="#solutions" className="hover:text-white transition">
                    Automotive Solutions
                  </a>
                </li>
                <li>
                  <a href="#categories" className="hover:text-white transition">
                    Tape Categories
                  </a>
                </li>
                <li>
                  <a href="#contact" className="hover:text-white transition">
                    Technical Enquiries
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-white">
                Internal Portals
              </h4>
              <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/employee" className="hover:text-white transition">
                    Employee Inventory Workspace
                  </Link>
                </li>
                <li>
                  <Link to="/employee/receive" className="hover:text-white transition">
                    Receive Stock Rolls
                  </Link>
                </li>
                <li>
                  <Link to="/employee/cut" className="hover:text-white transition">
                    Tape Cutting Bench
                  </Link>
                </li>
                <li>
                  <Link to="/admin" className="hover:text-white transition">
                    Admin Operations Dashboard
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} Motobond Industries. All rights reserved.</p>
            <p>Motobond Inventory Management Platform • MERN Stack</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
