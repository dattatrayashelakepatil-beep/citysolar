export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'how-rooftop-solar-works',
    question: 'How does rooftop solar work?',
    answer:
      'Photovoltaic solar panels absorb daylight and generate direct current (DC) electricity. An inverter converts that DC power into alternating current (AC) electricity compatible with your building switchboard and appliances. Any surplus energy can charge an optional battery system or be exported to the electricity grid depending on local utility rules.',
  },
  {
    id: 'installation-cost',
    question: 'How much does solar installation cost?',
    answer:
      'Total investment depends on system capacity (kW), roof structure and access, equipment tier, electrical switchboard condition, and whether battery storage is included. Use our Solar Savings Calculator for an indicative range, then request a site-specific CITY SOLAR assessment for an itemised fixed-price proposal.',
  },
  {
    id: 'potential-savings',
    question: 'How much can I save with solar?',
    answer:
      'Savings depend on your electricity tariff, how much of your solar generation you consume directly during daylight hours, roof orientation and shading, and local export credit structures. Because every property load profile differs, CITY SOLAR models expected generation against your actual utility bills during assessment rather than promising generic guarantees.',
  },
  {
    id: 'cloudy-days',
    question: 'Do solar panels work on cloudy days?',
    answer:
      'Yes. Solar panels respond to daylight irradiance rather than heat or direct sunshine alone. Output drops under heavy overcast skies compared to clear midday conditions, typically generating between 15% and 40% of rated capacity depending on cloud density, while cooler ambient temperatures actually improve silicon cell conversion efficiency.',
  },
  {
    id: 'nighttime-operation',
    question: 'What happens during the night?',
    answer:
      'Solar panels do not generate electricity in darkness. At night, your property seamlessly draws stored energy from a paired battery system (if installed) or automatically imports power from the utility grid with zero interruption to your lighting or appliances.',
  },
  {
    id: 'battery-storage-need',
    question: 'Do I need battery storage?',
    answer:
      'Battery storage is optional. A grid-connected solar array without a battery already lowers daytime electricity costs and typically achieves the shortest payback period. Adding a battery makes strong sense if most of your consumption occurs in the evening, if you face steep time-of-use evening tariffs, or if you want resilient backup power during grid outages.',
  },
  {
    id: 'installation-duration',
    question: 'How long does installation take?',
    answer:
      'On-site installation for a standard residential rooftop system typically takes 1 to 3 days once design approvals and grid-connection permissions are secured. Commercial and industrial installations are scheduled in phased engineering windows spanning 1 to several weeks depending on roof area and electrical interconnection scope. Confirm exact regional lead times with CITY SOLAR.',
  },
  {
    id: 'maintenance-required',
    question: 'What maintenance is required?',
    answer:
      'Rooftop solar systems contain no moving parts and require minimal routine maintenance. Periodic visual checks, keeping panels clear of accumulated dust or leaf debris where rainfall is infrequent, and reviewing monitoring alerts keep output healthy. Commercial and industrial sites benefit from scheduled annual electrical and thermographic inspections.',
  },
  {
    id: 'warranties-included',
    question: 'What warranties are included?',
    answer:
      'Installations carry separate coverage for hardware and workmanship: solar modules include manufacturer product and linear performance warranties, inverters and batteries carry manufacturer hardware warranties, and CITY SOLAR provides a workmanship installation warranty. Exact warranty durations are confirmed in writing on your formal quotation based on selected equipment.',
  },
  {
    id: 'request-quotation',
    question: 'How can I get an installation quotation?',
    answer:
      'Start with our Solar Savings Calculator or submit an enquiry through our Contact page with your property type, location, and recent electricity usage. Our engineering team conducts a technical roof and load assessment and delivers a transparent, itemised system proposal with projected generation and equipment specifications.',
  },
];
