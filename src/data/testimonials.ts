export interface CustomerExperienceSlot {
  id: string;
  customerName: string;
  location: string;
  category: 'Residential Solar' | 'Commercial Solar' | 'Industrial Solar';
  systemScope: string;
  quote: string;
  isPlaceholder: boolean;
}

/**
 * Customer experience slots.
 * CITY SOLAR publishes verified customer feedback only with explicit permission.
 * Replace these structured slots with approved customer testimonials and photos.
 */
export const CUSTOMER_EXPERIENCES: CustomerExperienceSlot[] = [
  {
    id: 'residential-slot',
    customerName: 'Verified Residential Client Slot',
    location: 'Location confirmed upon publication',
    category: 'Residential Solar',
    systemScope: 'Rooftop PV & Hybrid Storage Assessment',
    quote:
      'CITY SOLAR publishes verified homeowner feedback only after installation handover and explicit client consent. This editorial slot is reserved for a commissioned residential story detailing roof integration, energy independence, and post-installation support.',
    isPlaceholder: true,
  },
  {
    id: 'commercial-slot',
    customerName: 'Verified Commercial Partner Slot',
    location: 'Location confirmed upon publication',
    category: 'Commercial Solar',
    systemScope: 'Commercial Rooftop Array & Load Offset',
    quote:
      'Reserved for a verified commercial facilities director or business owner review covering engineering transparency, zero-disruption rooftop construction, and alignment with daytime operational electricity loads.',
    isPlaceholder: true,
  },
  {
    id: 'industrial-slot',
    customerName: 'Verified Industrial Client Slot',
    location: 'Location confirmed upon publication',
    category: 'Industrial Solar',
    systemScope: 'Large-Scale Industrial Solar Infrastructure',
    quote:
      'Reserved for an approved industrial partner case reflection documenting structural assessment, three-phase grid commissioning, and long-term operations and maintenance handover.',
    isPlaceholder: true,
  },
];
