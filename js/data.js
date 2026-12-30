/**
 * Configurable reference data for CIN & LLPIN format validation.
 * Note: This data supports structural format checking only and does not
 * represent live MCA registry records.
 */

export const MAX_BATCH_LINES = 1000;

export const STATE_CODES = Object.freeze({
  AN: 'Andaman and Nicobar Islands',
  AP: 'Andhra Pradesh',
  AR: 'Arunachal Pradesh',
  AS: 'Assam',
  BR: 'Bihar',
  CG: 'Chhattisgarh (Legacy/Variant)',
  CH: 'Chandigarh',
  CT: 'Chhattisgarh',
  DD: 'Daman and Diu',
  DL: 'Delhi',
  DN: 'Dadra and Nagar Haveli',
  GA: 'Goa',
  GJ: 'Gujarat',
  HP: 'Himachal Pradesh',
  HR: 'Haryana',
  JH: 'Jharkhand',
  JK: 'Jammu and Kashmir',
  KA: 'Karnataka',
  KL: 'Kerala',
  LA: 'Ladakh',
  LD: 'Lakshadweep',
  MH: 'Maharashtra',
  ML: 'Meghalaya',
  MN: 'Manipur',
  MP: 'Madhya Pradesh',
  MZ: 'Mizoram',
  NL: 'Nagaland',
  OD: 'Odisha',
  OR: 'Odisha (Legacy)',
  PB: 'Punjab',
  PY: 'Puducherry',
  RJ: 'Rajasthan',
  SK: 'Sikkim',
  TG: 'Telangana',
  TN: 'Tamil Nadu',
  TR: 'Tripura',
  TS: 'Telangana (Variant)',
  UA: 'Uttarakhand (Legacy)',
  UK: 'Uttarakhand',
  UP: 'Uttar Pradesh',
  UR: 'Uttarakhand (Legacy)',
  WB: 'West Bengal'
});

export const COMPANY_TYPES = Object.freeze({
  PLC: {
    code: 'PLC',
    label: 'Public Limited Company',
    note: null
  },
  PTC: {
    code: 'PTC',
    label: 'Private Limited Company',
    note: null
  },
  OPC: {
    code: 'OPC',
    label: 'One Person Company',
    note: null
  },
  GOI: {
    code: 'GOI',
    label: 'Union Government Company',
    note: null
  },
  SGC: {
    code: 'SGC',
    label: 'State Government Company',
    note: null
  },
  NPL: {
    code: 'NPL',
    label: 'Section 25 / not-for-profit company',
    note: null
  },
  FTC: {
    code: 'FTC',
    label: 'Foreign-linked private company',
    note: null
  },
  FLC: {
    code: 'FLC',
    label: 'Foreign-linked public company',
    note: 'Terminology for FLC varies across reference materials; treated as foreign-linked public company in this checker.'
  },
  ULL: {
    code: 'ULL',
    label: 'Unlimited Liability Public Company',
    note: null
  },
  ULT: {
    code: 'ULT',
    label: 'Unlimited Liability Private Company',
    note: null
  },
  GAP: {
    code: 'GAP',
    label: 'Guarantee and Association Public Company',
    note: null
  },
  GAT: {
    code: 'GAT',
    label: 'Guarantee and Association Private Company',
    note: null
  }
});

export const EXAMPLE_IDENTIFIERS = [
  'L17110MH1973PLC019786',
  'U72900KA2018PTC112345',
  'AAB-1234',
  'l17110mh1973plc019786',
  'U12345XX2020XYZ12345',
  'AB-12345'
].join('\n');
