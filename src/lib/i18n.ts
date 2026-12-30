export const LOCALE = 'ro-RO';
export const TIME_ZONE = 'Europe/Bucharest';

export const i18n = {
  app: {
    title: 'AgriDrone CV',
  },
  nav: {
    label: 'Navigare principală',
    farms: 'Ferme',
    parcels: 'Parcele',
    flights: 'Zboruri',
    analyses: 'Analize',
    reports: 'Rapoarte',
  },
  layout: {
    openMenu: 'Deschide meniul',
    closeMenu: 'Închide meniul',
    farmSelectorLabel: 'Fermă selectată',
    farmSelectorPlaceholder: 'Alege ferma',
    farmSelectorLoading: 'Se încarcă fermele…',
  },
  common: {
    loading: 'Se încarcă…',
    cancel: 'Anulează',
    confirm: 'Confirmă',
    close: 'Închide',
  },
  map: {
    regionLabel: 'Hartă interactivă',
    loadError: 'Harta nu a putut fi încărcată.',
    invalidTileJson: 'Răspunsul tilejson nu conține tile-uri valide.',
    legendLabel: 'Legenda claselor',
    legendLoading: 'Se încarcă legenda…',
    legendEmpty: 'Nu există clase vizibile.',
  },
  errors: {
    boundaryTitle: 'Ceva a mers greșit',
    boundaryDescription: 'Reîncarcă pagina pentru a încerca din nou.',
    routeTitle: 'Pagina nu a putut fi încărcată',
    network: 'Nu s-a putut contacta API-ul.',
    networkTitle: 'Eroare de rețea',
    unexpectedTitle: 'Eroare neașteptată',
    emptyResponseTitle: 'Răspuns gol',
    emptyResponseDetail: 'API-ul a răspuns cu succes, dar fără date.',
  },
  empty: {
    noFarmsTitle: 'Nu există ferme',
    noFarmsDescription: 'Nu există nicio fermă disponibilă pentru afișare.',
  },
  farmMap: {
    metricLabel: 'Indicator afișat',
    metrics: {
      water: 'Apă',
      gap: 'Goluri',
    },
    columns: {
      name: 'Nume',
      area: 'Suprafață',
      kpi: 'KPI',
      lastFlight: 'Ultimul zbor',
    },
    legendLabel: 'Scala de culori KPI',
    buckets: {
      low: '0–2%',
      medium: '2–5%',
      high: '5–10%',
      critical: '> 10%',
      noAnalysis: 'Fără analiză',
    },
    popupLabel: 'Detalii parcelă',
    popup: {
      crop: 'Cultură',
      area: 'Suprafață',
      lastFlight: 'Ultimul zbor',
    },
    openParcel: 'Deschide parcela',
    noValue: '—',
    emptyTitle: 'Ferma nu are parcele',
    emptyDescription: 'Adaugă parcele pentru a le vedea pe hartă.',
    importAction: 'Importă parcele',
  },
  pages: {
    farmMap: {
      title: 'Hartă fermă',
      description: 'Harta parcelelor fermei și indicatorii lor.',
    },
    parcels: {
      title: 'Parcele',
      description: 'Lista parcelelor fermei selectate.',
    },
    flights: {
      title: 'Zboruri',
      description: 'Zborurile și încărcările fermei selectate.',
    },
    parcelDetail: {
      title: 'Detaliu parcelă',
      description: 'Detaliile și analizele unei parcele.',
    },
    parcelImport: {
      title: 'Import parcele',
      description: 'Importă parcele din GeoJSON, KML sau Shapefile.',
    },
    compare: {
      title: 'Comparație',
      description: 'Compară două zboruri ale aceleiași parcele.',
    },
    upload: {
      title: 'Upload zbor',
      description: 'Încarcă fotografiile unui zbor.',
    },
    gallery: {
      title: 'Galerie media',
      description: 'Galerie de poze și video pentru un zbor.',
    },
    analyses: {
      title: 'Analize',
      description: 'Analizele în curs și istoricul lor.',
    },
    reports: {
      title: 'Rapoarte',
      description: 'Rapoarte și exporturi.',
    },
    planner: {
      title: 'Planificator misiuni',
      description: 'Planifică o misiune de zbor.',
    },
    login: {
      title: 'Autentificare',
      description: 'Autentificarea va fi disponibilă în pasul W19.',
    },
    notFound: {
      title: 'Pagina nu a fost găsită',
      description: 'Adresa cerută nu există.',
    },
    devMap: {
      title: 'Hartă (test intern)',
      description:
        'Ortomozaic și strat de apă din fixture-uri, pentru testarea componentei de hartă.',
    },
  },
} as const;

function formatNumber(value: number, fractionDigits: number): string {
  return new Intl.NumberFormat(LOCALE, {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(value);
}

export function formatPct(value: number, fractionDigits = 1): string {
  return `${formatNumber(value, fractionDigits)}%`;
}

export function formatM2(value: number, fractionDigits = 0): string {
  return `${formatNumber(value, fractionDigits)} m²`;
}

export function formatHa(value: number, fractionDigits = 2): string {
  return `${formatNumber(value, fractionDigits)} ha`;
}

export function formatArea(areaM2: number): string {
  return Math.abs(areaM2) >= 10_000 ? formatHa(areaM2 / 10_000) : formatM2(areaM2);
}

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  dateStyle: 'short',
  timeStyle: 'short',
});

const dateFormatter = new Intl.DateTimeFormat(LOCALE, {
  timeZone: TIME_ZONE,
  dateStyle: 'short',
});

export function formatDateTime(value: string | Date): string {
  return dateTimeFormatter.format(value instanceof Date ? value : new Date(value));
}

export function formatDate(value: string | Date): string {
  return dateFormatter.format(value instanceof Date ? value : new Date(value));
}
