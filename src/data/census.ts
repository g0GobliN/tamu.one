/**
 * Census figures, kept apart from the prose so the numbers can be checked
 * against the reports they came from. Only published counts are stored here;
 * nothing is interpolated and no year without a figure is invented.
 *
 * Sources:
 * - Census 2011, Table 12 (population by caste/ethnic group) and mother tongue.
 * - Census 2021, caste/ethnicity, language and religion report.
 * - Language in Nepal (NPHC 2021), mother-tongue retention 1991–2021.
 */
export interface CensusTotal {
  year: number;
  population: number;
  speakers: number;
}

/** Gurung population and Gurung mother-tongue speakers, Nepal. */
export const censusTotals: CensusTotal[] = [
  { year: 2011, population: 522641, speakers: 325622 },
  { year: 2021, population: 543790, speakers: 328074 },
];

/**
 * The share of people who identify as Gurung and report Gurung as their mother
 * tongue, as published in Language in Nepal (NPHC 2021).
 */
export const retention: { year: number; rate: number }[] = [
  { year: 1991, rate: 50.7 },
  { year: 2001, rate: 62.4 },
  { year: 2011, rate: 62.3 },
  { year: 2021, rate: 60.3 },
];

export const censusSources = [
  {
    id: "census-2011",
    label: "Census 2011, Table 12: population by caste/ethnic group",
    url: "https://docs.censusnepal.cbs.gov.np/Documents/96e38252-de5e-4ed2-a4c8-9091c37f172a__Volume05Part02.pdf",
  },
  {
    id: "census-2021",
    label: "Census 2021: caste/ethnicity, language and religion",
    url: "https://censusnepal.cbs.gov.np/results/files/result-folder/Caste%20Ethnicity_report_NPHC_2021.pdf",
  },
  {
    id: "language-nepal",
    label: "Language in Nepal (NPHC 2021): mother-tongue retention",
    url: "https://censusnepal.cbs.gov.np/results/files/result-folder/Language%20in%20Nepal.pdf",
  },
] as const;
