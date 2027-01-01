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
  parcelDetail: {
    layers: {
      title: 'Straturi',
      water: 'Apă',
      wetSoil: 'Sol ud',
      gap: 'Goluri',
      weed: 'Buruieni',
      dsm: 'Depresiuni (DSM)',
      outline: 'Contur parcelă',
      opacity: 'Opacitate',
      noAnalysis: 'Nu există analiză pentru acest zbor.',
    },
    timeline: {
      title: 'Zboruri',
      label: 'Cronologie zboruri',
      count: 'zboruri',
      noAnalysis: 'Fără analiză',
      selectLabel: 'Selectează zborul',
      flightTypes: {
        reference_dry: 'Referință uscat',
        post_rain: 'După ploaie',
      },
    },
    kpi: {
      title: 'Indicatori analiză',
      previous: 'față de zborul anterior',
      noPrevious: 'fără zbor anterior',
      pp: 'pp',
      values: {
        water_pct: 'Apă',
        water_area_m2: 'Suprafață apă',
        water_zones: 'Zone apă',
        gap_pct: 'Goluri',
        veg_cover_pct: 'Acoperire vegetală',
        weed_pct: 'Buruieni',
      },
      emptyTitle: 'Fără analiză',
      emptyDescription: 'Zborul selectat nu are încă o analiză finalizată.',
      processingTitle: 'Analiză în procesare',
      processingDescription: 'Zborul are ortomozaic, dar analiza este încă în procesare.',
      failedTitle: 'Analiza a eșuat',
      failedDescription: 'Nu există indicatori pentru analiza acestui zbor.',
    },
    popup: {
      label: 'Detalii detecție',
      className: 'Clasă',
      area: 'Suprafață',
      confidence: 'Încredere',
    },
    actions: {
      compare: 'Compară',
      gallery: 'Galerie',
      export: 'Export',
      newFlight: 'Zbor nou',
    },
    map: {
      regionLabel: 'Harta parcelei',
      noOrtho: 'Ortomozaicul nu este încă disponibil pentru acest zbor.',
      detectionsLoading: 'Se încarcă detecțiile…',
    },
    emptyTitle: 'Parcela nu are zboruri',
    emptyDescription: 'Nu există zboruri înregistrate pentru această parcelă.',
    invalidTimeline: 'Răspunsul timeline nu este valid.',
    invalidDetections: 'Răspunsul detecțiilor nu este valid.',
  },
  charts: {
    sectionLabel: 'Grafice',
    loading: 'Se încarcă graficele…',
    loadError: 'Graficul nu a putut fi încărcat.',
    missing: '—',
    invalidStats: 'Răspunsul statisticilor nu este valid.',
    invalidWeather: 'Răspunsul datelor meteo nu este valid.',
    evolution: {
      title: 'Evoluție în timp',
      description:
        'Procentul de apă și de goluri pe zboruri, cu precipitațiile pe axa secundară (mm).',
      tableCaption: 'Date evoluție: apă, goluri și precipitații',
      waterPct: 'Apă (%)',
      gapPct: 'Goluri (%)',
      rainfall: 'Precipitații (mm)',
      kpiAxis: 'KPI (%)',
      rainfallAxis: 'Precipitații (mm)',
      timeColumn: 'Data',
      waterColumn: 'Apă (%)',
      gapColumn: 'Goluri (%)',
      rainfallColumn: 'Precipitații (mm)',
    },
    retreat: {
      title: 'Curba de retragere după ploaie',
      description:
        'Procentul de apă în funcție de orele scurse de la ultima ploaie, pentru zborurile post-ploaie.',
      tableCaption: 'Date curbă de retragere: ore de la ploaie și apă',
      waterPct: 'Apă (%)',
      hoursAxis: 'Ore de la ploaie',
      hoursUnit: 'h',
      hoursColumn: 'Ore de la ploaie',
      waterColumn: 'Apă (%)',
      emptyTitle: 'Nu există zboruri post-ploaie',
      emptyDescription: 'Curba de retragere apare după zborurile efectuate după ploaie.',
    },
    zoneHistogram: {
      title: 'Distribuția suprafețelor zonelor',
      description: 'Numărul de zone detectate pe intervale de suprafață.',
      tableCaption: 'Distribuție zone pe intervale de suprafață',
      areaAxis: 'Suprafață (m²)',
      countAxis: 'Număr de zone',
      areaUnit: 'm²',
      intervalColumn: 'Interval',
      unknownClass: 'Clasă',
    },
    comparison: {
      title: 'Comparație parcele',
      description: 'Valoarea indicatorului selectat pe toate parcelele fermei.',
      tableCaption: 'Comparație KPI pe parcele',
      kpiAxis: 'KPI (%)',
      water: 'Apă (%)',
      gap: 'Goluri (%)',
      parcelColumn: 'Parcela',
      valueColumn: 'KPI (%)',
    },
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

// Păstrează toate zecimalele primite de la API (fără rotunjire ascunsă), folosit în tooltipuri
// și în tabelele alternative ale graficelor.
export function formatRawNumber(value: number): string {
  return new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 20 }).format(value);
}

export function formatSignedNumber(value: number, fractionDigits = 1): string {
  const formatted = formatNumber(Math.abs(value), fractionDigits);
  if (value > 0) {
    return `+${formatted}`;
  }
  if (value < 0) {
    return `-${formatted}`;
  }
  return formatted;
}

export function formatSignedPctPoints(value: number, fractionDigits = 1): string {
  return `${formatSignedNumber(value, fractionDigits)} pp`;
}

export function formatSignedM2(value: number, fractionDigits = 1): string {
  return `${formatSignedNumber(value, fractionDigits)} m²`;
}

export function formatInteger(value: number): string {
  return formatNumber(value, 0);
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
