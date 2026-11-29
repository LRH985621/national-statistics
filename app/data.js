// America in Numbers — the figures behind the site.
// Every figure carries its year and its source. Values are rounded for display;
// the source named beside each figure publishes the exact value.
const STATS = {
  meta: {
    country: "United States of America",
    updated: "Figures as published in 2024–2025",
    sources: ["U.S. Bureau of Economic Analysis (BEA)", "U.S. Bureau of Labor Statistics (BLS)", "U.S. Census Bureau", "U.S. Department of the Treasury", "Centers for Disease Control and Prevention (CDC)", "U.S. Energy Information Administration (EIA)"]
  },

  // Headline indicators shown on the dashboard.
  headline: [
    { label: "Population", value: "340.1M", note: "2024 estimate", source: "U.S. Census Bureau" },
    { label: "GDP (nominal)", value: "$29.72T", note: "2024", source: "BEA" },
    { label: "Unemployment rate", value: "4.0%", note: "Dec 2024", source: "BLS" },
    { label: "Inflation (CPI, YoY)", value: "2.9%", note: "Dec 2024", source: "BLS" },
    { label: "Median household income", value: "$80,610", note: "2023", source: "U.S. Census Bureau" },
    { label: "Life expectancy", value: "78.4 yrs", note: "2023", source: "CDC" }
  ],

  // Nominal GDP, $ trillion, and real growth, % — BEA.
  gdp: [
    { year: 2019, nominal: 21.54, growth: 2.6, cpi: 2.3, unemployment: 3.7 },
    { year: 2020, nominal: 21.32, growth: -2.2, cpi: 1.4, unemployment: 8.1 },
    { year: 2021, nominal: 23.32, growth: 6.1, cpi: 7.0, unemployment: 5.4 },
    { year: 2022, nominal: 26.01, growth: 2.5, cpi: 6.5, unemployment: 3.6 },
    { year: 2023, nominal: 27.72, growth: 2.9, cpi: 3.4, unemployment: 3.6 },
    { year: 2024, nominal: 29.72, growth: 2.8, cpi: 2.9, unemployment: 4.0 }
  ],
  gdpPerCapita2024: 87300,
  federalDebt: { value: 36.2, unit: "$ trillion", when: "Dec 2024", source: "U.S. Department of the Treasury", debtToGdp: 121 },

  // Resident population, millions — U.S. Census Bureau (2020 is the decennial census).
  population: [
    { year: 2015, value: 321.4 }, { year: 2016, value: 323.1 },
    { year: 2017, value: 325.1 }, { year: 2018, value: 327.2 },
    { year: 2019, value: 328.3 }, { year: 2020, value: 331.4 },
    { year: 2021, value: 332.0 }, { year: 2022, value: 333.3 },
    { year: 2023, value: 334.9 }, { year: 2024, value: 340.1 }
  ],
  populationNote: "2024 reflects updated migration estimates (Census Bureau, Vintage 2024).",
  ageStructure: [
    { group: "Under 18", share: 21.7 },
    { group: "18 to 64", share: 61.2 },
    { group: "65 and over", share: 17.1 }
  ],
  medianAge: { value: 38.9, when: "2023", source: "U.S. Census Bureau" },
  fertilityRate: { value: 1.62, when: "2023", source: "CDC" },

  // Largest states, millions, 2024 Census Bureau estimates.
  states: [
    { state: "California", pop: 39.4, capital: "Sacramento" },
    { state: "Texas", pop: 31.3, capital: "Austin" },
    { state: "Florida", pop: 23.4, capital: "Tallahassee" },
    { state: "New York", pop: 19.9, capital: "Albany" },
    { state: "Pennsylvania", pop: 13.1, capital: "Harrisburg" },
    { state: "Illinois", pop: 12.7, capital: "Springfield" },
    { state: "Ohio", pop: 11.8, capital: "Columbus" },
    { state: "Georgia", pop: 11.1, capital: "Atlanta" },
    { state: "North Carolina", pop: 11.0, capital: "Raleigh" },
    { state: "Michigan", pop: 10.1, capital: "Lansing" }
  ],

  // Largest metro areas, millions, 2024 Census Bureau estimates.
  metros: [
    { metro: "New York–Newark–Jersey City", pop: 19.5 },
    { metro: "Los Angeles–Long Beach–Anaheim", pop: 12.5 },
    { metro: "Chicago–Naperville–Elgin", pop: 9.4 },
    { metro: "Dallas–Fort Worth–Arlington", pop: 8.3 },
    { metro: "Houston–The Woodlands–Sugar Land", pop: 7.7 },
    { metro: "Miami–Fort Lauderdale–Pompano Beach", pop: 6.5 },
    { metro: "Washington–Arlington–Alexandria", pop: 6.4 },
    { metro: "Atlanta–Sandy Springs–Alpharetta", pop: 6.4 },
    { metro: "Philadelphia–Camden–Wilmington", pop: 6.3 },
    { metro: "Boston–Cambridge–Newton", pop: 5.0 }
  ],

  // Labor market — BLS, annual averages unless noted.
  labor: {
    participation: { value: 62.5, when: "2024", source: "BLS" },
    federalMinimumWage: { value: 7.25, when: "since 2009", source: "U.S. Department of Labor" },
    highestMinimumWage: { place: "Washington, D.C.", value: 17.50, when: "2024", source: "D.C. Department of Employment Services" },
    povertyRate: { value: 11.1, when: "2023", source: "U.S. Census Bureau" }
  },
  // Employment by sector, millions, approx., 2024 — BLS.
  sectors: [
    { sector: "Health care & social assistance", jobs: 23.0 },
    { sector: "Professional & business services", jobs: 23.0 },
    { sector: "Government", jobs: 23.0 },
    { sector: "Leisure & hospitality", jobs: 17.0 },
    { sector: "Retail trade", jobs: 15.6 },
    { sector: "Manufacturing", jobs: 12.8 },
    { sector: "Construction", jobs: 8.2 },
    { sector: "Transportation & warehousing", jobs: 6.6 }
  ],

  // Median household income, selected states, 2023 — Census Bureau, ACS 1-year.
  incomeByState: [
    { state: "California", income: 95521 },
    { state: "New York", income: 84235 },
    { state: "Texas", income: 79566 },
    { state: "Florida", income: 75355 },
    { state: "Ohio", income: 69435 },
    { state: "West Virginia", income: 57762 },
    { state: "Arkansas", income: 57700 },
    { state: "Mississippi", income: 54203 }
  ],

  // Trade in goods and services, $ trillion, 2024 — BEA / Census Bureau.
  trade: {
    exports: 3.19, imports: 4.11, deficit: 0.92,
    goodsExports: 2.08, servicesExports: 1.11,
    goodsImports: 3.27, servicesImports: 0.84,
    when: "2024", source: "BEA / U.S. Census Bureau"
  },
  // Total goods trade with the U.S., $ billion, 2024 — U.S. Census Bureau.
  partners: [
    { partner: "Mexico", total: 839, exports: 334, imports: 505 },
    { partner: "Canada", total: 762, exports: 349, imports: 413 },
    { partner: "China", total: 582, exports: 144, imports: 438 },
    { partner: "Germany", total: 236, exports: 75, imports: 161 },
    { partner: "Japan", total: 228, exports: 80, imports: 148 },
    { partner: "South Korea", total: 198, exports: 65, imports: 133 },
    { partner: "United Kingdom", total: 148, exports: 80, imports: 68 },
    { partner: "India", total: 129, exports: 41, imports: 88 }
  ],
  topExports: ["Machinery & equipment", "Electrical machinery", "Vehicles & parts", "Aircraft & spacecraft", "Mineral fuels & oils"],
  topImports: ["Electrical machinery", "Machinery & equipment", "Vehicles & parts", "Pharmaceuticals", "Mineral fuels & oils"],

  // Energy, 2024 — EIA.
  energy: {
    crudeOil: { value: 13.2, unit: "million barrels/day", note: "world's largest producer" },
    naturalGas: { value: 104, unit: "billion cu ft/day" },
    renewablesShare: { value: 23, unit: "% of electricity generation" },
    source: "U.S. Energy Information Administration (EIA)"
  }
};
