import type { Lesson, Place, PlaceCategory, PlaceMedia } from "../types";

const PLACE_QUERY_HINTS: Record<string, string> = {
  nile: "Nile River Egypt",
  nasser: "Lake Nasser Egypt",
  highdam: "Aswan High Dam Egypt",
  med: "Mediterranean coast Egypt",
  redsea: "Red Sea Egypt coral reef",
  bardawil: "Lake Bardawil Egypt",
  "hamam-plant": "Al Hammam treatment plant Egypt",
  "bahr-baqar": "Bahr El Baqar treatment plant Egypt",
  "qarun-lake": "Lake Qarun Egypt",
  "siwa-oasis": "Siwa Oasis Egypt",
  "alamein-desalination": "Alamein desalination plant Egypt",
  "salam-canal": "El Salam Canal Egypt",
  "rayan-valley": "Wadi El Rayan Egypt",
  "delta-nile": "Nile Delta Egypt",
  "burullus-lake": "Lake Burullus Egypt",
  "bahariya-iron": "Bahariya iron ore Egypt",
  "sukari-gold": "Sukari gold mine Egypt",
  "abu-tartur": "Abu Tartur phosphate Egypt",
  "benban-solar": "Benban Solar Park Egypt",
  "zafarana-wind": "Zafarana wind farm Egypt",
  "zohr-gas": "Zohr gas field Egypt",
  "umm-bogma": "Umm Bogma manganese Sinai",
  "maghara-coal": "Maghara coal mine Sinai",
  "black-sand": "Black Sand project Egypt",
  "gabaly-copper": "Copper mines Eastern Desert Egypt",
  "white-sand": "Silica white sand Sinai Egypt",
  "granite-aswan": "Aswan granite quarries Egypt",
  "new-delta": "New Delta Project Egypt",
  "capital-city": "New Administrative Capital Egypt",
  toshka: "Toshka project Egypt",
  "east-owinat": "East Oweinat project Egypt",
  "alamein-new": "New Alamein City Egypt",
  "galala-city": "Galala City Egypt",
  "ghallaba-aqua": "Ghalioun fish farming Egypt",
  "monorail-track": "Cairo monorail Egypt",
  "electric-train": "Egypt electric high speed rail",
  "suez-axis": "Suez Canal Economic Zone Egypt",
  "million-green": "100000 greenhouses project Egypt",
  "farafra-rev": "1.5 million feddan Farafra Egypt",
};

const CATEGORY_HINTS: Record<PlaceCategory, string> = {
  fresh: "river lake Egypt",
  salty: "sea coast Egypt",
  project: "mega project Egypt",
  problem: "environment Egypt",
  energy: "energy Egypt",
  renewable: "renewable energy Egypt",
  mineral: "mining Egypt",
  agri: "agriculture Egypt",
  transport: "transport Egypt",
  urban: "modern city Egypt",
  aquaculture: "fish farm Egypt",
  waterway: "waterway Egypt",
  mega: "national project Egypt",
};

function makeYoutubeSearchEmbed(query: string): string {
  const params = new URLSearchParams({
    listType: "search",
    list: query,
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
  });
  return `https://www.youtube.com/embed?${params.toString()}`;
}

function makeUnsplashSearchImage(query: string, seed: string): string {
  const encoded = encodeURIComponent(query);
  const sig = Math.abs(
    Array.from(seed).reduce((acc, ch, idx) => acc + ch.charCodeAt(0) * (idx + 1), 0)
  );
  return `https://source.unsplash.com/featured/1200x675/?${encoded}&sig=${sig}`;
}

function makeStaticMapImage(place: Place): string {
  const lat = place.lat.toFixed(4);
  const lng = place.lng.toFixed(4);
  const zoom =
    place.category === "urban" || place.category === "transport" || place.category === "project"
      ? 7
      : 6;
  return `https://staticmap.openstreetmap.de/staticmap.php?center=${lat},${lng}&zoom=${zoom}&size=1200x675&maptype=mapnik&markers=${lat},${lng},red-pushpin`;
}

function uniqueUrls(urls: Array<string | undefined>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const raw of urls) {
    const url = (raw ?? "").trim();
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

function resolveMedia(place: Place): PlaceMedia {
  const existing = place.media ?? {};
  const query =
    PLACE_QUERY_HINTS[place.id] ?? `${place.title} ${CATEGORY_HINTS[place.category] ?? "Egypt"}`;
  const staticMap = makeStaticMapImage(place);
  const photoFromSearch = makeUnsplashSearchImage(`${query},egypt,geography`, place.id);
  const images = uniqueUrls([...(existing.images ?? []), existing.image, photoFromSearch, staticMap]);
  const videoQuery = `${query} documentary for kids`;
  const video = existing.video ?? makeYoutubeSearchEmbed(videoQuery);
  const sourceQuery = encodeURIComponent(`${query} Egypt`);

  return {
    image: existing.image ?? staticMap,
    images,
    video,
    source:
      existing.source ??
      `https://www.youtube.com/results?search_query=${sourceQuery}`,
    attribution:
      existing.attribution ??
      "Photo search: Unsplash, map preview: OpenStreetMap, videos: YouTube search.",
  };
}

export function withLessonMedia(lesson: Lesson): Lesson {
  return {
    ...lesson,
    places: lesson.places.map((place) => ({
      ...place,
      media: resolveMedia(place),
    })),
  };
}
