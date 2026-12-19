import {
  travelPlaces,
  visitedCountryIds,
  type TravelPlace,
} from "@/lib/travelData";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
  Archive,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  Network,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import austriaFlag from "flag-icons/flags/4x3/at.svg";
import australiaFlag from "flag-icons/flags/4x3/au.svg";
import botswanaFlag from "flag-icons/flags/4x3/bw.svg";
import chinaFlag from "flag-icons/flags/4x3/cn.svg";
import czechiaFlag from "flag-icons/flags/4x3/cz.svg";
import germanyFlag from "flag-icons/flags/4x3/de.svg";
import hungaryFlag from "flag-icons/flags/4x3/hu.svg";
import indonesiaFlag from "flag-icons/flags/4x3/id.svg";
import japanFlag from "flag-icons/flags/4x3/jp.svg";
import malaysiaFlag from "flag-icons/flags/4x3/my.svg";
import mexicoFlag from "flag-icons/flags/4x3/mx.svg";
import mozambiqueFlag from "flag-icons/flags/4x3/mz.svg";
import netherlandsFlag from "flag-icons/flags/4x3/nl.svg";
import unitedArabEmiratesFlag from "flag-icons/flags/4x3/ae.svg";
import unitedStatesFlag from "flag-icons/flags/4x3/us.svg";
import uzbekistanFlag from "flag-icons/flags/4x3/uz.svg";
import vietnamFlag from "flag-icons/flags/4x3/vn.svg";
import zambiaFlag from "flag-icons/flags/4x3/zm.svg";
import {
  ComposableMap,
  Geographies,
  Geography,
  Marker,
} from "react-simple-maps";

const mapUrl = "/maps/countries-110m.json";

interface CountryCollection {
  countryId: string;
  countryCode: string;
  flag: string;
  continent: string;
  country: string;
  places: TravelPlace[];
  photoCount: number;
  cover?: string;
}

const countryCodeById: Record<string, string> = {
  "040": "at",
  "036": "au",
  "072": "bw",
  "156": "cn",
  "203": "cz",
  "276": "de",
  "348": "hu",
  "360": "id",
  "392": "jp",
  "458": "my",
  "484": "mx",
  "508": "mz",
  "528": "nl",
  "704": "vn",
  "784": "ae",
  "840": "us",
  "860": "uz",
  "894": "zm",
};

const countryFlagById: Record<string, string> = {
  "040": austriaFlag,
  "036": australiaFlag,
  "072": botswanaFlag,
  "156": chinaFlag,
  "203": czechiaFlag,
  "276": germanyFlag,
  "348": hungaryFlag,
  "360": indonesiaFlag,
  "392": japanFlag,
  "458": malaysiaFlag,
  "484": mexicoFlag,
  "508": mozambiqueFlag,
  "528": netherlandsFlag,
  "704": vietnamFlag,
  "784": unitedArabEmiratesFlag,
  "840": unitedStatesFlag,
  "860": uzbekistanFlag,
  "894": zambiaFlag,
};

const continentByCountryId: Record<string, string> = {
  "040": "Europe",
  "036": "Oceania",
  "072": "Africa",
  "156": "Asia",
  "203": "Europe",
  "276": "Europe",
  "348": "Europe",
  "360": "Asia",
  "392": "Asia",
  "458": "Asia",
  "484": "North America",
  "508": "Africa",
  "528": "Europe",
  "704": "Asia",
  "784": "Asia",
  "840": "North America",
  "860": "Asia",
  "894": "Africa",
};

const countryCoverById: Record<string, string> = {
  "156": "/images/travel/ulanqab/3.png",
};

const countryCollections = Array.from(
  travelPlaces
    .reduce((collections, place) => {
      const collection = collections.get(place.countryId);
      const countryCover = countryCoverById[place.countryId];

      if (collection) {
        collection.places.push(place);
        collection.photoCount += place.photos.length;
        collection.cover ??= countryCover ?? place.cover ?? place.photos[0];
      } else {
        collections.set(place.countryId, {
          countryId: place.countryId,
          countryCode: countryCodeById[place.countryId],
          flag: countryFlagById[place.countryId],
          continent: continentByCountryId[place.countryId],
          country: place.country,
          places: [place],
          photoCount: place.photos.length,
          cover: countryCover ?? place.cover ?? place.photos[0],
        });
      }

      return collections;
    }, new Map<string, CountryCollection>())
    .values(),
);

const collectionByCountryId = new Map(
  countryCollections.map(collection => [collection.countryId, collection]),
);

const CONTINENTS = ["Asia", "Africa", "Europe", "North America", "Oceania"] as const;

const continentCollections = CONTINENTS.map(continent => ({
  continent,
  countries: countryCollections.filter(
    collection => collection.continent === continent,
  ),
}));

const totalPhotoCount = countryCollections.reduce(
  (sum, item) => sum + item.photoCount,
  0,
);

const mapGeographyIdsByCountryId: Record<string, string[]> = {
  "156": ["156", "158"],
};

const countryIdByMapGeographyId = Object.fromEntries(
  Object.entries(mapGeographyIdsByCountryId).flatMap(([countryId, geographyIds]) =>
    geographyIds.map(geographyId => [geographyId, countryId]),
  ),
);

function CollectionMap({
  selectedCollection,
  onSelect,
}: {
  selectedCollection: CountryCollection;
  onSelect: (countryId: string) => void;
}) {
  const selectedGeographyIds = new Set(
    mapGeographyIdsByCountryId[selectedCollection.countryId] ?? [selectedCollection.countryId],
  );
  const visitedGeographyIds = new Set(
    Array.from(visitedCountryIds).flatMap(
      countryId => mapGeographyIdsByCountryId[countryId] ?? [countryId],
    ),
  );
  const selectedMarkers = Array.from(
    new Map(
      selectedCollection.places.flatMap(place =>
        place.markers.map(marker => [
          `${marker.label}-${marker.coordinates.join(",")}`,
          marker,
        ]),
      ),
    ).values(),
  );

  return (
    <div className="drafting-surface relative h-[300px] overflow-hidden bg-background/55 md:h-[360px]">
      <ComposableMap
        width={800}
        height={360}
        projectionConfig={{ rotate: [-10, 0, 0], scale: 132 }}
        className="h-full w-full"
        aria-label="Map of countries and places I have visited"
      >
        <Geographies geography={mapUrl}>
          {({ geographies }) =>
            geographies.map(geo => {
              const geographyId = String(geo.id).padStart(3, "0");
              const countryId = countryIdByMapGeographyId[geographyId] ?? geographyId;
              const isVisited = visitedGeographyIds.has(geographyId);
              const isSelected = selectedGeographyIds.has(geographyId);

              const fillDefault = isSelected
                ? "var(--primary)"
                : isVisited
                  ? "color-mix(in oklch, var(--foreground) 34%, var(--background))"
                  : "color-mix(in oklch, var(--foreground) 11%, var(--background))";

              const fillHover = isVisited
                ? "var(--primary)"
                : "color-mix(in oklch, var(--foreground) 11%, var(--background))";

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  onClick={() => {
                    if (collectionByCountryId.has(countryId)) onSelect(countryId);
                  }}
                  tabIndex={isVisited ? 0 : -1}
                  aria-label={geo.properties.name}
                  style={{
                    default: {
                      fill: fillDefault,
                      stroke: "var(--background)",
                      strokeWidth: 0.7,
                      outline: "none",
                      cursor: isVisited ? "pointer" : "default",
                      transition: "fill 220ms ease",
                    },
                    hover: {
                      fill: fillHover,
                      stroke: "var(--background)",
                      strokeWidth: 0.7,
                      outline: "none",
                      cursor: isVisited ? "pointer" : "default",
                    },
                    pressed: {
                      fill: fillHover,
                      outline: "none",
                    },
                  }}
                />
              );
            })
          }
        </Geographies>

        {selectedMarkers.map(marker => (
          <Marker key={marker.label} coordinates={marker.coordinates}>
            <circle r={9} fill="var(--primary)" opacity={0.18} />
            <circle
              r={3.4}
              fill="var(--card)"
              stroke="var(--primary)"
              strokeWidth={1.8}
            >
              <title>{marker.label}</title>
            </circle>
            <text
              textAnchor="middle"
              y={-10}
              className="pointer-events-none fill-foreground font-mono text-[7px] font-semibold"
            >
              {marker.label}
            </text>
          </Marker>
        ))}
      </ComposableMap>

      {/* Active Country Coordinate Callout */}
      <div className="pointer-events-none absolute left-4 top-3.5 flex items-center gap-2 rounded border border-border/80 bg-card/85 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-foreground backdrop-blur-sm">
        <span className="size-1.5 rounded-full bg-primary" />
        <span>{selectedCollection.country}</span>
        <span className="text-muted-foreground">· {selectedCollection.continent}</span>
      </div>

      {/* Map Legend */}
      <div className="absolute bottom-3.5 right-4 hidden items-center gap-4 rounded border border-border/75 bg-card/80 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted-foreground backdrop-blur-sm sm:flex">
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-[2px] bg-primary" /> Selected
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2 rounded-[2px] bg-foreground/35" /> Visited
        </span>
      </div>
    </div>
  );
}

function CountryPlate({
  collection,
  index,
  isSelected,
  onSelect,
}: {
  collection: CountryCollection;
  index: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <motion.button
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
      type="button"
      onClick={onSelect}
      className={cn(
        "drafting-card group flex flex-col overflow-hidden rounded-lg p-3.5 text-left transition-all hover:border-primary/50",
        isSelected && "border-primary ring-1 ring-primary/40",
      )}
      aria-pressed={isSelected}
      aria-label={`Open the ${collection.country} collection`}
    >
      <div className="mb-2.5 flex items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-0.5 font-semibold text-primary">
            {String(index + 1).padStart(2, "0")}
          </span>
          <span>{collection.continent}</span>
        </span>
        <span>{collection.photoCount} imgs</span>
      </div>

      <div className="relative aspect-[4/3] w-full overflow-hidden rounded border border-border/60 bg-muted/40">
        {collection.cover ? (
          <img
            src={collection.cover}
            alt={`${collection.country} collection cover`}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover saturate-[0.9] transition-transform duration-500 group-hover:scale-105 group-hover:saturate-100"
          />
        ) : (
          <div className="drafting-surface flex h-full items-center justify-center bg-muted/50">
            <Archive className="size-6 text-muted-foreground" />
          </div>
        )}
        <span
          className={cn(
            "absolute bottom-0 left-0 h-[2px] bg-primary transition-all duration-300",
            isSelected ? "w-full" : "w-0 group-hover:w-full",
          )}
        />
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-base font-semibold leading-tight text-foreground transition-colors group-hover:text-primary">
            {collection.country}
          </p>
          <p className="mt-1 font-mono text-[10px] text-muted-foreground">
            {collection.places.length}{" "}
            {collection.places.length === 1 ? "location" : "locations"}
          </p>
        </div>
        <img
          src={collection.flag}
          alt={`${collection.country} flag`}
          className="h-4 w-6 shrink-0 rounded-[2px] border border-border/70 object-cover opacity-85 transition-opacity group-hover:opacity-100"
        />
      </div>
    </motion.button>
  );
}

export default function Travel() {
  const [selectedCountryId, setSelectedCountryId] = useState(
    countryCollections[0].countryId,
  );
  const [activeContinent, setActiveContinent] = useState<string>("all");
  const [openCountryId, setOpenCountryId] = useState<string | null>(null);
  const [activePlaceId, setActivePlaceId] = useState<string | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  const selectedCollection =
    collectionByCountryId.get(selectedCountryId) ?? countryCollections[0];
  const activePlace =
    selectedCollection.places.find(place => place.id === activePlaceId) ??
    selectedCollection.places[0];
  const activePhoto = activePlace.photos[activePhotoIndex] ?? activePlace.photos[0];

  const isArchiveOpen = openCountryId === selectedCountryId;

  const visibleCollections = useMemo(() => {
    if (activeContinent === "all") return countryCollections;
    return countryCollections.filter(c => c.continent === activeContinent);
  }, [activeContinent]);

  const selectCountry = (countryId: string, openLightbox = true) => {
    setSelectedCountryId(countryId);
    const nextCollection = collectionByCountryId.get(countryId);
    if (nextCollection) {
      setActivePlaceId(nextCollection.places[0]?.id ?? null);
      setActivePhotoIndex(0);
    }
    if (openLightbox) {
      setOpenCountryId(countryId);
    }
  };

  const closeCollection = () => setOpenCountryId(null);

  useEffect(() => {
    if (!isArchiveOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeCollection();
      } else if (event.key === "ArrowLeft") {
        setActivePhotoIndex(idx => Math.max(0, idx - 1));
      } else if (event.key === "ArrowRight") {
        setActivePhotoIndex(idx =>
          Math.min(activePlace.photos.length - 1, idx + 1),
        );
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isArchiveOpen, activePlace.photos.length]);

  const collectionYears = Array.from(
    new Set(selectedCollection.places.map(place => place.period.slice(0, 4))),
  ).join(" / ");
  const selectedCollectionIndex = countryCollections.findIndex(
    item => item.countryId === selectedCountryId,
  );
  const activePlaceIndex = selectedCollection.places.findIndex(
    place => place.id === activePlace.id,
  );

  const stats = [
    { label: "Countries", value: String(countryCollections.length).padStart(2, "0") },
    { label: "Locations", value: String(travelPlaces.length).padStart(2, "0") },
    { label: "Photographs", value: String(totalPhotoCount) },
    { label: "Continents", value: String(CONTINENTS.length).padStart(2, "0") },
  ];

  const continentTabs = [
    { id: "all", label: "All", count: countryCollections.length },
    ...continentCollections.map(g => ({
      id: g.continent,
      label: g.continent,
      count: g.countries.length,
    })),
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-5 py-8 sm:px-8 lg:px-12 lg:py-10">
      {/* Header */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 pb-3">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            <Compass className="size-3.5 text-primary" />
            <span>Sheet 03 / Field &amp; Spatial Photography Archive</span>
          </div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground transition-colors hover:text-primary"
          >
            <Network className="size-3" />
            Back to Overview
          </Link>
        </div>

        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Travel Archive</h2>
          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            Photographic field notes of architecture, urban fabric, light, and landscape documented across five continents.
          </p>
        </div>

        {/* Metric Strip */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          {stats.map(stat => (
            <div
              key={stat.label}
              className="rounded-md border border-border/75 bg-card/75 px-3.5 py-2.5 backdrop-blur-sm"
            >
              <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground">
                {stat.label}
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground">{stat.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive Drafting Atlas Plate */}
      <section className="drafting-card overflow-hidden rounded-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/80 bg-card/90 px-4 py-2.5 sm:px-5">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
            Interactive Spatial Atlas · Click any highlighted country to open archive
          </span>
          <span className="font-mono text-[10px] text-primary">
            {selectedCollection.country} ({selectedCollection.photoCount} photos)
          </span>
        </div>

        <div className="grid xl:grid-cols-[minmax(0,1fr)_420px]">
          <CollectionMap
            selectedCollection={selectedCollection}
            onSelect={countryId => selectCountry(countryId, true)}
          />

          <div className="hidden h-[360px] overflow-y-auto border-l border-border/80 bg-card/85 px-6 py-4 xl:block">
            <div className="flex items-end justify-between border-b border-border/70 pb-2.5">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Visited Index
              </p>
              <p className="font-mono text-[10px] text-muted-foreground">
                {String(countryCollections.length).padStart(2, "0")} Regions
              </p>
            </div>

            <div className="mt-2 divide-y divide-border/60">
              {continentCollections.map(group => (
                <div
                  key={group.continent}
                  className="grid min-h-[54px] grid-cols-[96px_1fr] items-center gap-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setActiveContinent(prev =>
                        prev === group.continent ? "all" : group.continent,
                      )
                    }
                    className={cn(
                      "text-left font-mono text-[9px] uppercase tracking-[0.14em] transition-colors",
                      activeContinent === group.continent
                        ? "font-semibold text-primary"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {group.continent}
                  </button>
                  <div className="flex flex-wrap items-center gap-2.5">
                    {group.countries.map(collection => {
                      const isSelected = collection.countryId === selectedCountryId;
                      return (
                        <button
                          type="button"
                          key={collection.countryId}
                          onClick={() => selectCountry(collection.countryId, true)}
                          onMouseEnter={() => setSelectedCountryId(collection.countryId)}
                          title={collection.country}
                          aria-label={`Open the ${collection.country} collection`}
                          aria-pressed={isSelected}
                          className="group"
                        >
                          <img
                            src={collection.flag}
                            alt={`${collection.country} flag`}
                            className={cn(
                              "h-5 w-7 rounded-[2px] border border-border/60 object-cover transition duration-200",
                              isSelected
                                ? "ring-2 ring-primary ring-offset-2 ring-offset-card"
                                : "opacity-75 group-hover:scale-105 group-hover:opacity-100",
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Continent Filter & Country Plates */}
      <section aria-label="Country collections" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 pb-3">
          <div>
            <p className="tech-label">Catalog Plates</p>
            <h3 className="mt-0.5 text-xl font-semibold tracking-tight">
              Photographic Collections
            </h3>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {continentTabs.map(tab => {
              const active = activeContinent === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveContinent(tab.id)}
                  className={cn(
                    "relative inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors",
                    active
                      ? "border-primary/40 text-primary-foreground"
                      : "border-border/80 bg-card/70 text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="travel-continent-pill"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      className="absolute inset-0 -z-10 rounded-md bg-primary"
                    />
                  )}
                  <span>{tab.label}</span>
                  <span className="font-mono text-[10px] opacity-80">{tab.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <motion.div
          layout
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleCollections.map(collection => {
              const originalIndex = countryCollections.findIndex(
                c => c.countryId === collection.countryId,
              );
              return (
                <CountryPlate
                  key={collection.countryId}
                  collection={collection}
                  index={originalIndex}
                  isSelected={
                    selectedCountryId === collection.countryId && isArchiveOpen
                  }
                  onSelect={() => selectCountry(collection.countryId, true)}
                />
              );
            })}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* Drafting Lightbox Modal */}
      <AnimatePresence>
        {isArchiveOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeCollection}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/75 p-4 backdrop-blur-md sm:p-6 lg:left-[300px] lg:p-8"
          >
            <motion.section
              initial={{ opacity: 0, scale: 0.97, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={e => e.stopPropagation()}
              aria-label={`${selectedCollection.country} photographic collection`}
              className="drafting-card flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-lg bg-card/95 shadow-2xl"
            >
              {/* Modal Header */}
              <div className="border-b border-border/80 bg-card px-5 py-4 sm:px-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-primary">
                      <span>
                        Plate {String(selectedCollectionIndex + 1).padStart(2, "0")}
                      </span>
                      <span>·</span>
                      <span>{selectedCollection.continent}</span>
                    </div>
                    <div className="mt-1 flex items-center gap-2.5">
                      <h2 className="text-xl font-bold leading-none sm:text-2xl">
                        {selectedCollection.country}
                      </h2>
                      <img
                        src={selectedCollection.flag}
                        alt={`${selectedCollection.country} flag`}
                        className="h-4 w-6 rounded-[2px] border border-border object-cover"
                      />
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
                      <span>{collectionYears}</span>
                      <span>·</span>
                      <span>{selectedCollection.photoCount} images</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={closeCollection}
                    className="rounded-md border border-border bg-background/80 p-1.5 text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
                    aria-label="Close collection"
                  >
                    <X className="size-4" />
                  </button>
                </div>

                {/* Location Selector Strip */}
                <div className="mt-3 flex flex-wrap gap-1.5 border-t border-border/60 pt-3">
                  {selectedCollection.places.map(place => (
                    <button
                      type="button"
                      key={place.id}
                      onClick={() => {
                        setActivePlaceId(place.id);
                        setActivePhotoIndex(0);
                      }}
                      className={cn(
                        "rounded border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-colors",
                        activePlace.id === place.id
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border/80 bg-background/70 text-muted-foreground hover:border-primary/50 hover:text-foreground",
                      )}
                    >
                      {place.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Modal Body */}
              <div className="overflow-y-auto px-5 py-4 sm:px-6">
                <article key={activePlace.id} className="space-y-4">
                  <header className="flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-3">
                    <div>
                      <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-muted-foreground">
                        Location {String(activePlaceIndex + 1).padStart(2, "0")}
                      </p>
                      <h3 className="mt-0.5 text-lg font-semibold sm:text-xl">
                        {activePlace.label}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                      <span>{activePlace.period}</span>
                      <span className="flex items-center gap-1.5">
                        <MapPin className="size-3 text-primary" />
                        {activePlace.markers.map(marker => marker.label).join(" / ")}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Camera className="size-3 text-primary" />
                        {activePlace.photos.length} photos
                      </span>
                    </div>
                  </header>

                  {activePlace.photos.length > 0 ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                        <span>
                          Frame {String(activePhotoIndex + 1).padStart(3, "0")} /{" "}
                          {String(activePlace.photos.length).padStart(3, "0")}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setActivePhotoIndex(index => Math.max(0, index - 1))
                            }
                            disabled={activePhotoIndex === 0}
                            className="rounded border border-border bg-background/80 p-1.5 text-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label="Previous photograph"
                          >
                            <ChevronLeft className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setActivePhotoIndex(index =>
                                Math.min(activePlace.photos.length - 1, index + 1),
                              )
                            }
                            disabled={activePhotoIndex === activePlace.photos.length - 1}
                            className="rounded border border-border bg-background/80 p-1.5 text-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label="Next photograph"
                          >
                            <ChevronRight className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      <figure className="space-y-2.5">
                        <div className="aspect-[4/3] overflow-hidden rounded-md border border-border/80 bg-muted/40">
                          <AnimatePresence mode="wait">
                            <motion.img
                              key={activePhoto}
                              src={activePhoto}
                              alt={`${activePlace.label} travel photograph ${activePhotoIndex + 1}`}
                              initial={{ opacity: 0.4, scale: 1.01 }}
                              animate={{ opacity: 1, scale: 1 }}
                              exit={{ opacity: 0.4 }}
                              transition={{ duration: 0.2 }}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover"
                            />
                          </AnimatePresence>
                        </div>

                        {/* Quick frame jump dots */}
                        {activePlace.photos.length > 1 && (
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2">
                            <div className="flex flex-wrap items-center gap-1">
                              {activePlace.photos.map((photo, idx) => (
                                <button
                                  key={photo}
                                  type="button"
                                  onClick={() => setActivePhotoIndex(idx)}
                                  aria-label={`View photo ${idx + 1}`}
                                  className={cn(
                                    "h-1.5 rounded-full transition-all",
                                    idx === activePhotoIndex
                                      ? "w-5 bg-primary"
                                      : "w-1.5 bg-border hover:bg-muted-foreground",
                                  )}
                                />
                              ))}
                            </div>
                            <span className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted-foreground">
                              {activePlace.id.replaceAll("-", " ")} · ← / → keys
                            </span>
                          </div>
                        )}
                      </figure>
                    </div>
                  ) : (
                    <div className="drafting-surface flex min-h-52 items-center justify-center rounded-md border border-dashed border-border text-center">
                      <div>
                        <Archive className="mx-auto size-6 text-muted-foreground" />
                        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                          No photographs in the current selection
                        </p>
                      </div>
                    </div>
                  )}
                </article>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pb-6 pt-6 font-mono text-[11px] text-muted-foreground">
        <span>&copy; {new Date().getFullYear()} Yihui Li</span>
        <span>
          Sheet 03 · {visibleCollections.length} Displayed Country Plates
        </span>
      </footer>
    </main>
  );
}
