// ============================================================
// MG FLOORING WIN: everything the owner edits is in this file.
// Empty string / null / false = not confirmed, so the site hides it.
// ============================================================

export const company = {
  name: 'MG Flooring Win',
  city: 'Winnipeg',
  region: 'Manitoba',
  phone: '(204) 995-1308', // from the Facebook page
  email: 'mgflooringwin@gmail.com',
  address: '',          // leave empty if there is no public office
  hours: 'Monday to Sunday, 8:00 AM - 6:00 PM',
  serviceArea: 'Winnipeg, Manitoba',
  freeEstimates: false, // true -> buttons say "Get a Free Quote"
  instagram: 'https://www.instagram.com/mgflooringwin/',
  facebook: 'https://www.facebook.com/share/1GFWTxTWSm/',
  messenger: 'https://m.me/100039615025208',
  googleReviews: 'https://www.google.com/search?q=mg+flooring+win+reviews',
  googleRating: '',     // e.g. '4.9' only after checking Google
  facebookRating: '100% recommend (6 reviews)', // as of 2026-12-07; update when it changes
};

export const seo = {
  siteUrl: '',             // e.g. 'https://www.yourdomain.ca' (or set SITE_URL on Vercel)
  googleVerification: '',  // Search Console meta tag value
  analyticsId: '',         // GA4 id, 'G-XXXXXXX'
};

// Main page slider (3-5 photos, use the slug from src/images.json)
export const heroSlides = [
  'hero-oak-living-room',
  'hero-kitchen-wood-floor',
  'hero-oak-lounge',
];
// Descriptions for slider images that are not project photos
export const heroAlt: Record<string, string> = {
  'hero-oak-living-room': 'Bright living room with wide light oak plank flooring',
  'hero-kitchen-wood-floor': 'Open kitchen and living room with warm wood plank flooring',
  'hero-oak-lounge': 'Lounge with tall windows and light oak plank flooring',
};

export const ownerPhoto = ''; // slug of an owner/team photo for the About page

export type Service = {
  slug: string; name: string; confirmed: boolean; photo?: string; hero?: string; examples?: { slug: string; alt: string }[];
  summary: string; details: string[]; keywords: string;
};

// Only services with confirmed: true are shown and get their own page.
export const services: Service[] = [
  { slug: 'carpet', name: 'Carpet Installation', confirmed: true, photo: 'carpet-installation-open-room',
    summary: 'Soft, warm carpet for bedrooms, living rooms and lower levels.',
    details: ['Carpet suits rooms where comfort, quiet and warmth underfoot matter most.', 'Fibre type and pile height decide how it wears, so tell us about pets, children and traffic when you ask for a quote.', 'Transitions to hard surfaces are planned so doorways and curved edges finish neatly.'],
    keywords: 'Carpet Installation Winnipeg' },
  { slug: 'carpet-tile', name: 'Carpet Tile Installation', confirmed: true, photo: 'office-suite-carpet-tile',
    summary: 'Modular carpet tile for offices and open commercial floors.',
    details: ['Carpet tile covers large areas in a consistent pattern, including herringbone layouts.', 'A damaged tile can be lifted and replaced without redoing the room.', 'It is a common choice for offices because it softens noise.'],
    keywords: 'Carpet Tile Installation Winnipeg' },
  { slug: 'plank-flooring', name: 'Plank Flooring Installation', confirmed: true, photo: 'room-grey-plank-flooring-patio-door', hero: 'plank-ex-1',
    // stock photos from Unsplash (Dima, 8 Dec 2026); the page labels them as not our projects
    examples: [2, 3, 4].map((i) => ({ slug: `plank-ex-${i}`, alt: 'Room with wood-look plank flooring (stock photo)' })),
    summary: 'Wood-look plank floors for kitchens, rooms and hallways.',
    details: ['Wood-look planks give the appearance of timber with simple day-to-day care.', 'Plank direction and seam stagger are planned around the room and its doorways.', 'Ask which product fits your space. Moisture resistance differs between products.'],
    keywords: 'Plank Flooring Installation Winnipeg' },
  { slug: 'tile', name: 'Tile Installation', confirmed: true, photo: 'tile-grey-kitchen-backsplash',
    summary: 'Wall tile for kitchen backsplashes.',
    details: ['A tile backsplash gives the kitchen wall a surface that is easy to wipe clean.', 'Brick, stacked and vertical layouts change the look of the same tile.', 'Send us photos and measurements of the kitchen wall you want tiled.'],
    keywords: 'Kitchen Backsplash Tile Installation Winnipeg',
    // supplier/style pictures, not company jobs: replace with real project photos when available
    examples: [
      { slug: 'tile-grey-kitchen-backsplash', alt: 'Grey rectangular wall tile behind a kitchen sink' },
      { slug: 'tile-white-kitchen-range-wall', alt: 'Glossy white tile wall behind a kitchen range' },
    ] },
  { slug: 'bathroom-flooring', name: 'Bathroom Flooring', confirmed: true, photo: 'bathroom-marble-look-flooring-installation', hero: 'bath-grey-1',
    // stock photos from Unsplash (Dima, 8 Dec 2026); the page labels them as not our projects
    examples: [2, 3, 4].map((i) => ({ slug: `bath-grey-${i}`, alt: 'Bathroom with a grey floor (stock photo)' })),
    summary: 'Wood, stone and marble looks for bathrooms.',
    details: ['Bathrooms need a surface and edge details that cope with water.', 'Layouts are cut around tubs, shower bases, toilet flanges and heaters.', 'Choose from wood-look planks or stone and marble looks.'],
    keywords: 'Bathroom Flooring Winnipeg' },
  { slug: 'commercial-flooring', name: 'Commercial Flooring', confirmed: true, photo: 'commercial-herringbone-carpet-tile-open-space',
    summary: 'Flooring for offices, corridors and care settings.',
    details: ['Our project photos include open office floors, office suites and a care facility corridor.', 'Tell us your opening date and whether people will be using the building during the work.', 'Carpet tile and plank flooring are both options, depending on traffic and cleaning needs.'],
    keywords: 'Commercial Flooring Winnipeg' },
  // ---- Turn on only after the owner confirms ----
  { slug: 'hardwood', name: 'Hardwood Flooring Installation', confirmed: false, summary: 'Solid hardwood floors.', details: ['Solid wood that can be sanded and refinished.'], keywords: 'Hardwood Flooring Winnipeg' },
  { slug: 'engineered-hardwood', name: 'Engineered Hardwood', confirmed: false, summary: 'A real wood surface on a layered core.', details: ['More dimensionally stable than solid wood.'], keywords: 'Engineered Hardwood Winnipeg' },
  { slug: 'vinyl', name: 'Luxury Vinyl & SPC Flooring', confirmed: false, summary: 'Water-resistant vinyl plank and tile.', details: ['A practical choice for kitchens and basements.'], keywords: 'Vinyl Flooring Winnipeg' },
  { slug: 'stairs', name: 'Staircase Renovation', confirmed: false, summary: 'New surfaces for stairs.', details: ['Treads, risers and nosing.'], keywords: 'Stair Flooring Winnipeg' },
  { slug: 'refinishing', name: 'Hardwood Sanding & Refinishing', confirmed: false, summary: 'Restore existing hardwood.', details: ['Sanding, staining and sealing.'], keywords: 'Hardwood Refinishing Winnipeg' },
  { slug: 'removal-subfloor', name: 'Floor Removal & Subfloor Preparation', confirmed: false, summary: 'Removal, repairs and levelling.', details: ['A flat, sound base for the new floor.'], keywords: 'Subfloor Levelling Winnipeg' },
];

// "Floor Replacement" page. Keep only what the company really replaces.
export const replacement: [string, string][] = [
  ['Carpet Replacement', 'Swap worn or stained carpet for new carpet. Tell us which rooms, the approximate size and whether stairs are included.'],
  ['Hardwood and Parquet Floor Replacement', 'Replace an old or damaged wood floor. Photos of the current floor and the room size help us understand the job.'],
  ['Kitchen Backsplash Tile Replacement', 'Replace the tile on your kitchen wall with a new colour or layout. Send photos and measurements of the wall.'],
];

export type Room = 'Rooms' | 'Bathrooms' | 'Hallways' | 'Commercial';
export type Material = 'Carpet' | 'Carpet Tile' | 'Plank' | 'Sheet / Tile Look';
export type Photo = { slug: string; alt: string; room: Room };
export type Project = {
  slug: string; name: string; material: Material; location: string;
  description: string; inProgress?: boolean; photos: Photo[];
  before?: boolean; // true -> shows the before/after slider
};

export const projects: Project[] = [
  { slug: 'office-suite', name: 'Office Suite Carpet Tile', material: 'Carpet Tile', location: '',
    description: 'Patterned carpet tile running through an open office area and the private offices around it.',
    photos: [
      { slug: 'office-carpet-tile-installation', alt: 'Open office with patterned grey carpet tile and five office doorways', room: 'Commercial' },
      { slug: 'office-suite-carpet-tile', alt: 'Office suite with carpet tile flowing into private offices', room: 'Commercial' },
    ] },
  { slug: 'care-corridor', name: 'Care Facility Corridor', material: 'Plank', location: '', before: true,
    description: 'A corridor and desk area taken from bare subfloor to dark wood-look planks.',
    photos: [
      { slug: 'care-corridor-after-plank-flooring', alt: 'Long care facility corridor with new dark wood-look plank flooring', room: 'Commercial' },
      { slug: 'care-corridor-before-flooring', alt: 'The same corridor with bare subfloor before installation', room: 'Commercial' },
    ] },
  { slug: 'herringbone-open-floor', name: 'Herringbone Carpet Tile Floor', material: 'Carpet Tile', location: '', inProgress: true,
    description: 'Grey carpet tile laid in a herringbone pattern across a large open commercial floor.',
    photos: [{ slug: 'commercial-herringbone-carpet-tile-open-space', alt: 'Grey carpet tile in a herringbone pattern in a commercial space under construction', room: 'Commercial' }] },
  { slug: 'mezzanine', name: 'Mezzanine Carpet Tile', material: 'Carpet Tile', location: '', inProgress: true,
    description: 'Striped carpet tile on an upper commercial level.',
    photos: [{ slug: 'commercial-carpet-tile-mezzanine', alt: 'Striped carpet tile on a mezzanine under circular light fixtures', room: 'Commercial' }] },
  { slug: 'grey-plank-suite', name: 'Grey Plank Rooms & Hallway', material: 'Plank', location: '',
    description: 'Grey wood-look planks carried through two rooms and a hallway.',
    photos: [
      { slug: 'room-grey-plank-flooring-patio-door', alt: 'Room with grey wood-look plank flooring beside a patio door', room: 'Rooms' },
      { slug: 'bedroom-light-grey-plank-flooring', alt: 'Bright room with light grey plank flooring and baseboard heaters', room: 'Rooms' },
      { slug: 'hallway-grey-plank-flooring', alt: 'Hallway and doorway with grey plank flooring', room: 'Hallways' },
    ] },
  { slug: 'kitchen-plank', name: 'Kitchen Plank Floor', material: 'Plank', location: '',
    description: 'Weathered wood-look planks fitted between white cabinets and appliances.',
    photos: [{ slug: 'kitchen-wood-look-plank-flooring', alt: 'Kitchen floor with weathered wood-look planks and white cabinets', room: 'Rooms' }] },
  { slug: 'carpeted-living-space', name: 'Warm Brown Carpet', material: 'Carpet', location: '',
    description: 'Warm brown carpet through a fireplace room and the adjoining open area.',
    photos: [
      { slug: 'carpet-installation-room-white-fireplace', alt: 'Room with new brown carpet and a white brick fireplace', room: 'Rooms' },
      { slug: 'carpet-installation-open-room', alt: 'Open area with new brown carpet and doorways', room: 'Rooms' },
    ] },
  { slug: 'fireplace-room', name: 'Fireplace Room Carpet', material: 'Carpet', location: '',
    description: 'Plush grey carpet fitted around a tiled hearth and built-in shelving.',
    photos: [{ slug: 'living-room-carpet-fireplace', alt: 'Living room with plush grey carpet in front of a fireplace', room: 'Rooms' }] },
  { slug: 'entry-transition', name: 'Entry with Curved Transition', material: 'Carpet', location: '',
    description: 'Carpet cut to a curved edge where it meets the hard floor.',
    photos: [{ slug: 'entry-carpet-curved-transition', alt: 'Entry carpet with a curved transition strip', room: 'Hallways' }] },
  { slug: 'bathroom-plank', name: 'Wood-Look Bathroom', material: 'Plank', location: '',
    description: 'Wood-look planks in a compact bathroom.',
    photos: [{ slug: 'bathroom-wood-look-plank-flooring', alt: 'Small bathroom with wood-look plank flooring', room: 'Bathrooms' }] },
  { slug: 'bathroom-stone', name: 'Stone-Look Bathroom', material: 'Sheet / Tile Look', location: '', inProgress: true,
    description: 'Grey stone-look flooring fitted along a tub, photographed before the fixtures went back.',
    photos: [{ slug: 'bathroom-stone-look-flooring', alt: 'Bathroom with grey stone-look flooring beside a bathtub', room: 'Bathrooms' }] },
  { slug: 'bathroom-marble', name: 'Marble-Look Bathroom', material: 'Sheet / Tile Look', location: '', inProgress: true,
    description: 'White marble-look flooring during installation, ahead of the transition strip and fixtures.',
    photos: [{ slug: 'bathroom-marble-look-flooring-installation', alt: 'White marble-look bathroom floor during installation', room: 'Bathrooms' }] },
];

// Real reviews only. Copy the customer's words exactly.
export const reviews: { name: string; text: string; stars: number; source: 'Google' | 'Facebook' }[] = [];

// Calculator rates in CAD. null = "price on request" (never guess).
export const pricing = {
  types: [
    { id: 'carpet', label: 'Carpet', materialPerSqft: null as number | null, labourPerSqft: null as number | null },
    { id: 'carpet-tile', label: 'Carpet Tile', materialPerSqft: null as number | null, labourPerSqft: null as number | null },
    { id: 'plank', label: 'Plank Flooring', materialPerSqft: null as number | null, labourPerSqft: null as number | null },
    { id: 'tile', label: 'Tile', materialPerSqft: null as number | null, labourPerSqft: null as number | null },
  ],
  removalPerSqft: null as number | null,
  subfloorPerSqft: null as number | null,
  perStair: null as number | null,
};

export const faq: [string, string][] = [
  ['How much does flooring installation cost in Winnipeg?', 'It depends on the material, the area, what has to be removed and the condition of the subfloor. Send us the details and photos and we will prepare a quote for your project.'],
  ['What flooring is best for basements?', 'Basements can take on moisture, so water-resistant products such as vinyl are often chosen. Carpet can work in a dry basement. The slab should be checked for moisture first.'],
  ['What is the difference between hardwood and engineered hardwood?', 'Solid hardwood is one piece of wood. Engineered hardwood has a real wood top layer over a layered core, which moves less with changes in humidity.'],
  ['How long does flooring installation take?', 'It depends on the size of the area, the material and the preparation needed. We will talk about timing when we know your project.'],
  ['Can you remove existing flooring?', 'Mention your current floor when you request a quote and we will confirm what removal and preparation your project needs.'],
  ['Do you install flooring on stairs?', 'Stairs differ from flat floors, so include them in your request with the number of steps and we will confirm.'],
  ['Do you provide materials?', 'Tell us whether you already have material or need it supplied, and your quote will state what is included.'],
  ['How can I request an estimate?', 'Call (204) 995-1308, email mgflooringwin@gmail.com or use the Request a Quote form. Photos of the room and the approximate square footage help.'],
];

// Brands shown in the moving strip on the home page. Add only brands the company really works with.
// logo = file name in public/img/brands/ (get it from the supplier). While the list is empty, floor types are shown.
export const brands: { name: string; logo?: string }[] = [];

// Financing page. It stays a draft (preview only) until enabled is true AND partner and applyUrl are filled in.
// Before enabling, replace every "to be confirmed" text with the lender's real terms.
export const financing = {
  enabled: false,
  partner: '',   // lender's name
  applyUrl: '',  // MG Flooring Win's own application link from the lender
  highlights: ['Application: to be confirmed', 'Decision time: to be confirmed', 'Credit check: to be confirmed', 'Lender: to be confirmed'],
  schedule: 'Payment frequency and term lengths: to be confirmed.',
  applying: 'How and where to apply: to be confirmed.',
  fees: 'Interest rates, fees and early repayment: to be confirmed.',
  faq: [
    ['Does applying affect my credit score?', 'To be confirmed with the financing partner.'],
    ['How much can I finance?', 'To be confirmed with the financing partner.'],
    ['What are the interest rates?', 'To be confirmed with the financing partner.'],
    ['Can I pay the balance off early?', 'To be confirmed with the financing partner.'],
    ['What if my application is declined?', 'Contact us and we can talk about your project.'],
  ] as [string, string][],
};
