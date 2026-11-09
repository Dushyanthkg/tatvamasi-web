// Which particle shapes each page shows, with the caption for each shape.
// Kept free of three.js so the GSAP side can import it without the lazy 3D chunk.
// Service routes mirror the `services` list in main.jsx.

const SERVICE_SHAPES = [
  { route: '/facility-management-services', shape: 'tower', caption: 'Facility management' },
  { route: '/deep-cleaning-services', shape: 'spray', caption: 'Deep cleaning' },
  { route: '/housekeeping-services', shape: 'bucket', caption: 'Housekeeping' },
  { route: '/pest-control-services', shape: 'bug', caption: 'Pest control' },
  { route: '/landscaping-services', shape: 'tree', caption: 'Landscaping' },
  { route: '/carpet-shampooing-services', shape: 'carpet', caption: 'Carpet shampooing' },
  { route: '/waste-management-services', shape: 'bin', caption: 'Waste management' },
];

const PAGES = {
  '/': [
    ['globe', 'Pan-India reach'], ['tower', 'Facility management'], ['leaf', 'Eco-certified care'], ['shield', 'Safety & pest control'],
  ],
  '/services': SERVICE_SHAPES.map(s => [s.shape, s.caption]),
  '/about': [
    ['sprout', 'Founded 2025 · growing'], ['target', 'Our mission'], ['eye', 'Our vision'], ['team', '2,000+ professionals'],
  ],
  '/clients': [
    ['cross', 'Healthcare'], ['cap', 'Education'], ['bag', 'Retail & hospitality'], ['factory', 'Manufacturing'], ['tower', 'IT & corporate'],
  ],
  '/contact': [
    ['pin', 'Visit us · Bengaluru'], ['envelope', 'Write to us'], ['chat', 'Talk to our team'],
  ],
};
SERVICE_SHAPES.forEach(s => { PAGES[s.route] = [[s.shape, s.caption]]; });

export function sequenceFor(pathname) {
  const list = PAGES[pathname] || PAGES['/'];
  return { shapes: list.map(([s]) => s), captions: list.map(([, c], i) => ({ n: String(i + 1).padStart(2, '0'), text: c })) };
}
