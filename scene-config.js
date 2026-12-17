// Bespoke Diorama & Facility Spatial Configuration for Komorippo Ver.0.3 α (Ver.4.0)
// Aligns all 5 districts and 15 facilities to their painted WebP backgrounds so every building,
// character, landmark, and furniture fixture sits organically on the illustrated ground plane.

export const DISTRICT_NAV_EMBLEMS = {
  square: { type: 'building', key: 'home' },
  market: { type: 'play', key: 'letter' },
  meadow: { type: 'play', key: 'flower' },
  stationwalk: { type: 'play', key: 'train' },
  grove: { type: 'play', key: 'book' },
}

export const BUILDING_SIGN_EMBLEMS = {
  home: { type: 'play', key: 'heart' },
  bakery: { type: 'bread', key: 'croissant' },
  shop: { type: 'furniture', key: 'chair' },
  post: { type: 'play', key: 'letter' },
  toys: { type: 'play', key: 'blocks' },
  clothes: { type: 'play', key: 'shirt' },
  farm: { type: 'play', key: 'carrot' },
  florist: { type: 'play', key: 'flower' },
  park: { type: 'play', key: 'slide' },
  station: { type: 'play', key: 'train' },
  diner: { type: 'play', key: 'plate' },
  care: { type: 'play', key: 'blanket' },
  music: { type: 'play', key: 'bells' },
  library: { type: 'play', key: 'book' },
  theater: { type: 'play', key: 'curtain' },
}

// Per-district ground-plane diorama geometry matched to each painted bg_town_*.webp
export const DISTRICT_SCENES = {
  square: {
    // Circular central lawn + stone bridge over stream at upper-right
    buildings: {
      home:   { left: 18, bottom: 29, scale: 1.0,  walkX: 20, walkB: 25 },
      bakery: { left: 49, bottom: 44, scale: 0.96, walkX: 49, walkB: 39 },
      shop:   { left: 81, bottom: 28, scale: 1.0,  walkX: 79, walkB: 24 },
    },
    neighbor: { kind: 'bear', name: 'くまさん', left: 66, bottom: 13 },
    avatar:   { left: 49, bottom: 5 },
    seat:     { left: 32, bottom: 14 },
    landmarks: {
      oak:   { left: 10, bottom: 10, scale: 0.96 },
      bloom: { left: 22, bottom: 7,  scale: 0.9  },
      bench: { left: 32, bottom: 11, scale: 0.92 },
    },
  },
  market: {
    // Horizontal sandy shopping street across middle (buildings open directly onto the street)
    buildings: {
      post:    { left: 19, bottom: 39, scale: 0.98, walkX: 20, walkB: 31 },
      toys:    { left: 50, bottom: 41, scale: 0.98, walkX: 50, walkB: 33 },
      clothes: { left: 81, bottom: 39, scale: 0.98, walkX: 80, walkB: 31 },
    },
    neighbor: { kind: 'squirrel', name: 'りすさん', left: 34, bottom: 20 },
    avatar:   { left: 50, bottom: 13 },
    seat:     { left: 73, bottom: 14 },
    landmarks: {
      oak:   null,
      bloom: { left: 17, bottom: 9,  scale: 0.94 },
      bench: { left: 73, bottom: 11, scale: 0.96 },
    },
  },
  meadow: {
    // Wide sunlit rolling hills and pastoral open meadow
    buildings: {
      farm:    { left: 21, bottom: 34, scale: 1.0,  walkX: 22, walkB: 28 },
      florist: { left: 52, bottom: 44, scale: 0.96, walkX: 52, walkB: 38 },
      park:    { left: 80, bottom: 28, scale: 0.98, walkX: 79, walkB: 23 },
    },
    neighbor: { kind: 'rabbit', name: 'うさぎさん', left: 36, bottom: 17 },
    avatar:   { left: 50, bottom: 6 },
    seat:     { left: 69, bottom: 14 },
    landmarks: {
      oak:   { left: 9,  bottom: 14, scale: 0.92 },
      bloom: { left: 22, bottom: 8,  scale: 0.98 },
      bench: { left: 69, bottom: 11, scale: 0.92 },
    },
  },
  stationwalk: {
    // Warm brick-paved station plaza with wooden fence behind
    buildings: {
      station: { left: 50, bottom: 43, scale: 1.05, walkX: 50, walkB: 37 },
      diner:   { left: 18, bottom: 29, scale: 0.98, walkX: 20, walkB: 25 },
      care:    { left: 82, bottom: 29, scale: 0.98, walkX: 80, walkB: 25 },
    },
    neighbor: { kind: 'dog', name: 'いぬさん', left: 34, bottom: 18 },
    avatar:   { left: 50, bottom: 6 },
    seat:     { left: 68, bottom: 17 },
    landmarks: {
      oak:   null,
      bloom: { left: 15, bottom: 8,  scale: 0.88 },
      bench: { left: 68, bottom: 14, scale: 0.94 },
    },
  },
  grove: {
    // Enchanted woodland glade with sandy circular clearing framed by forest trees
    buildings: {
      music:   { left: 24, bottom: 30, scale: 0.95, walkX: 26, walkB: 25 },
      library: { left: 50, bottom: 43, scale: 0.98, walkX: 50, walkB: 37 },
      theater: { left: 76, bottom: 30, scale: 0.95, walkX: 74, walkB: 25 },
    },
    neighbor: { kind: 'owl', name: 'ふくろうさん', left: 65, bottom: 16 },
    avatar:   { left: 50, bottom: 6 },
    seat:     { left: 34, bottom: 16 },
    landmarks: {
      oak:   null,
      bloom: { left: 20, bottom: 8,  scale: 0.9 },
      bench: { left: 34, bottom: 13, scale: 0.92 },
    },
  },
}
