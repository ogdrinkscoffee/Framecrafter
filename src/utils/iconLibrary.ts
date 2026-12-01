export type VectorIconCategory =
  | 'Navigation'
  | 'UI'
  | 'Media'
  | 'Commerce'
  | 'Data'
  | 'Status';

export interface VectorIconDef {
  id: string;
  name: string;
  category: VectorIconCategory;
  tags: string;
  bodySvg: string;
}

export const VECTOR_ICON_CATEGORIES: VectorIconCategory[] = [
  'Navigation',
  'UI',
  'Media',
  'Commerce',
  'Data',
  'Status',
];

export const VECTOR_ICONS: VectorIconDef[] = [
  // Navigation
  { id: 'arrow-right', name: 'Arrow Right', category: 'Navigation', tags: 'next forward go', bodySvg: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>' },
  { id: 'arrow-left', name: 'Arrow Left', category: 'Navigation', tags: 'back previous', bodySvg: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>' },
  { id: 'arrow-up-right', name: 'External Arrow', category: 'Navigation', tags: 'link launch', bodySvg: '<path d="M7 17 17 7"/><path d="M7 7h10v10"/>' },
  { id: 'chevron-down', name: 'Chevron Down', category: 'Navigation', tags: 'dropdown expand', bodySvg: '<path d="m6 9 6 6 6-6"/>' },
  { id: 'chevron-right', name: 'Chevron Right', category: 'Navigation', tags: 'next breadcrumb', bodySvg: '<path d="m9 18 6-6-6-6"/>' },
  { id: 'menu', name: 'Menu Bars', category: 'Navigation', tags: 'hamburger nav', bodySvg: '<line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="18" y2="18"/>' },
  { id: 'home', name: 'Home', category: 'Navigation', tags: 'house index', bodySvg: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>' },
  { id: 'compass', name: 'Compass', category: 'Navigation', tags: 'explore discover', bodySvg: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>' },
  { id: 'map-pin', name: 'Map Pin', category: 'Navigation', tags: 'location place', bodySvg: '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>' },
  { id: 'globe', name: 'Globe', category: 'Navigation', tags: 'web world international', bodySvg: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>' },
  { id: 'send', name: 'Send Paper Plane', category: 'Navigation', tags: 'submit share', bodySvg: '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>' },
  { id: 'external-link', name: 'External Link', category: 'Navigation', tags: 'open window', bodySvg: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>' },
  { id: 'bookmark', name: 'Bookmark', category: 'Navigation', tags: 'save flag', bodySvg: '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"/>' },
  { id: 'layers', name: 'Layers', category: 'Navigation', tags: 'stack levels', bodySvg: '<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m2 12 8.58 3.91a2 2 0 0 0 1.66 0L21 12"/><path d="m2 17 8.58 3.91a2 2 0 0 0 1.66 0L21 17"/>' },

  // UI
  { id: 'search', name: 'Search', category: 'UI', tags: 'find filter glass', bodySvg: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>' },
  { id: 'plus', name: 'Plus Add', category: 'UI', tags: 'create new', bodySvg: '<path d="M5 12h14"/><path d="M12 5v14"/>' },
  { id: 'x-close', name: 'Close X', category: 'UI', tags: 'cancel dismiss', bodySvg: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>' },
  { id: 'check', name: 'Checkmark', category: 'UI', tags: 'done confirm', bodySvg: '<path d="M20 6 9 17l-5-5"/>' },
  { id: 'settings', name: 'Settings Gear', category: 'UI', tags: 'preferences config', bodySvg: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/>' },
  { id: 'sliders', name: 'Sliders Control', category: 'UI', tags: 'adjust tune', bodySvg: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>' },
  { id: 'user', name: 'User Profile', category: 'UI', tags: 'account avatar', bodySvg: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>' },
  { id: 'users', name: 'Users Team', category: 'UI', tags: 'group collaboration', bodySvg: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>' },
  { id: 'mail', name: 'Mail Envelope', category: 'UI', tags: 'email contact message', bodySvg: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>' },
  { id: 'phone', name: 'Phone Call', category: 'UI', tags: 'support contact', bodySvg: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>' },
  { id: 'calendar', name: 'Calendar', category: 'UI', tags: 'date event schedule', bodySvg: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>' },
  { id: 'clock', name: 'Clock Time', category: 'UI', tags: 'hours timer', bodySvg: '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>' },
  { id: 'lock', name: 'Security Lock', category: 'UI', tags: 'privacy auth password', bodySvg: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>' },
  { id: 'key', name: 'Access Key', category: 'UI', tags: 'api token secret', bodySvg: '<path d="m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4"/><path d="m21 2-9.6 9.6"/><circle cx="7.5" cy="15.5" r="5.5"/>' },
  { id: 'copy', name: 'Copy Clipboard', category: 'UI', tags: 'duplicate', bodySvg: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>' },
  { id: 'trash', name: 'Trash Delete', category: 'UI', tags: 'remove bin', bodySvg: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>' },

  // Media
  { id: 'image', name: 'Image Photo', category: 'Media', tags: 'picture gallery', bodySvg: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>' },
  { id: 'camera', name: 'Camera', category: 'Media', tags: 'snapshot lens', bodySvg: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>' },
  { id: 'play', name: 'Play Video', category: 'Media', tags: 'start audio watch', bodySvg: '<polygon points="6 3 20 12 6 21 6 3"/>' },
  { id: 'pause', name: 'Pause', category: 'Media', tags: 'stop hold', bodySvg: '<rect x="14" y="4" width="4" height="16" rx="1"/><rect x="6" y="4" width="4" height="16" rx="1"/>' },
  { id: 'volume', name: 'Volume Speaker', category: 'Media', tags: 'audio sound', bodySvg: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>' },
  { id: 'mic', name: 'Microphone', category: 'Media', tags: 'voice podcast record', bodySvg: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" x2="12" y1="19" y2="22"/>' },
  { id: 'music', name: 'Music Note', category: 'Media', tags: 'track song playlist', bodySvg: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>' },
  { id: 'film', name: 'Film Strip', category: 'Media', tags: 'cinema reel movie', bodySvg: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/>' },
  { id: 'monitor', name: 'Monitor Screen', category: 'Media', tags: 'desktop display', bodySvg: '<rect width="20" height="14" x="2" y="3" rx="2"/><line x1="8" x2="16" y1="21" y2="21"/><line x1="12" x2="12" y1="17" y2="21"/>' },
  { id: 'smartphone', name: 'Smartphone', category: 'Media', tags: 'mobile phone device', bodySvg: '<rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/>' },
  { id: 'headphones', name: 'Headphones', category: 'Media', tags: 'listen music support', bodySvg: '<path d="M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"/>' },
  { id: 'download', name: 'Download Cloud', category: 'Media', tags: 'save export file', bodySvg: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>' },
  { id: 'upload', name: 'Upload', category: 'Media', tags: 'import push', bodySvg: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>' },

  // Commerce
  { id: 'shopping-bag', name: 'Shopping Bag', category: 'Commerce', tags: 'store checkout', bodySvg: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>' },
  { id: 'shopping-cart', name: 'Shopping Cart', category: 'Commerce', tags: 'buy basket', bodySvg: '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>' },
  { id: 'credit-card', name: 'Credit Card', category: 'Commerce', tags: 'payment billing stripe', bodySvg: '<rect width="20" height="14" x="2" y="5" rx="2"/><line x1="2" x2="22" y1="10" y2="10"/>' },
  { id: 'tag', name: 'Price Tag', category: 'Commerce', tags: 'discount label sale', bodySvg: '<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>' },
  { id: 'wallet', name: 'Wallet', category: 'Commerce', tags: 'money cash balance', bodySvg: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>' },
  { id: 'truck', name: 'Shipping Truck', category: 'Commerce', tags: 'delivery order package', bodySvg: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>' },
  { id: 'package', name: 'Package Box', category: 'Commerce', tags: 'parcel product', bodySvg: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>' },
  { id: 'receipt', name: 'Receipt Invoice', category: 'Commerce', tags: 'bill order tax', bodySvg: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H8"/><path d="M12 17.5v-11"/>' },
  { id: 'gift', name: 'Gift Reward', category: 'Commerce', tags: 'bonus promo present', bodySvg: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>' },
  { id: 'dollar', name: 'Currency Dollar', category: 'Commerce', tags: 'price pricing usd', bodySvg: '<line x1="12" x2="12" y1="2" y2="22"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>' },
  { id: 'percent', name: 'Discount Percent', category: 'Commerce', tags: 'sale margin fee', bodySvg: '<line x1="19" x2="5" y1="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>' },
  { id: 'building', name: 'Enterprise Office', category: 'Commerce', tags: 'company org agency', bodySvg: '<rect width="16" height="20" x="4" y="2" rx="2" ry="2"/><path d="M9 22v-4h6v4"/><path d="M8 6h.01"/><path d="M16 6h.01"/><path d="M12 6h.01"/><path d="M12 10h.01"/><path d="M12 14h.01"/><path d="M16 10h.01"/><path d="M16 14h.01"/><path d="M8 10h.01"/><path d="M8 14h.01"/>' },

  // Data
  { id: 'bar-chart', name: 'Bar Chart', category: 'Data', tags: 'analytics metrics stats', bodySvg: '<line x1="12" x2="12" y1="20" y2="10"/><line x1="18" x2="18" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="16"/>' },
  { id: 'trending-up', name: 'Trending Up', category: 'Data', tags: 'growth revenue roi', bodySvg: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>' },
  { id: 'pie-chart', name: 'Pie Chart', category: 'Data', tags: 'ratio breakdown report', bodySvg: '<path d="M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"/><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/>' },
  { id: 'activity', name: 'Activity Pulse', category: 'Data', tags: 'health telemetry heartbeat', bodySvg: '<path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/>' },
  { id: 'database', name: 'Database Stack', category: 'Data', tags: 'sql storage server', bodySvg: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5V19A9 3 0 0 0 21 19V5"/><path d="M3 12A9 3 0 0 0 21 12"/>' },
  { id: 'cpu', name: 'CPU Processor', category: 'Data', tags: 'compute hardware node', bodySvg: '<rect width="16" height="16" x="4" y="4" rx="2"/><rect width="6" height="6" x="9" y="9" rx="1"/><path d="M15 2v2"/><path d="M15 20v2"/><path d="M2 15h2"/><path d="M2 9h2"/><path d="M20 15h2"/><path d="M20 9h2"/><path d="M9 2v2"/><path d="M9 20v2"/>' },
  { id: 'server', name: 'Server Rack', category: 'Data', tags: 'cloud hosting infra', bodySvg: '<rect width="20" height="8" x="2" y="2" rx="2" ry="2"/><rect width="20" height="8" x="2" y="14" rx="2" ry="2"/><line x1="6" x2="6.01" y1="6" y2="6"/><line x1="6" x2="6.01" y1="18" y2="18"/>' },
  { id: 'code', name: 'Code Brackets', category: 'Data', tags: 'developer api script', bodySvg: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>' },
  { id: 'terminal', name: 'Terminal CLI', category: 'Data', tags: 'shell command prompt', bodySvg: '<polyline points="4 17 10 11 4 5"/><line x1="12" x2="20" y1="19" y2="19"/>' },
  { id: 'folder', name: 'Folder Directory', category: 'Data', tags: 'files storage', bodySvg: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>' },
  { id: 'file-text', name: 'Document File', category: 'Data', tags: 'page doc notes', bodySvg: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>' },
  { id: 'grid-layout', name: 'Grid Bento', category: 'Data', tags: 'dashboard widgets', bodySvg: '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>' },

  // Status
  { id: 'check-circle', name: 'Verified Circle', category: 'Status', tags: 'success ok valid', bodySvg: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>' },
  { id: 'alert-triangle', name: 'Warning Alert', category: 'Status', tags: 'caution error', bodySvg: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>' },
  { id: 'info', name: 'Info Circle', category: 'Status', tags: 'help details tooltip', bodySvg: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>' },
  { id: 'shield-check', name: 'Shield Verified', category: 'Status', tags: 'security trust protect', bodySvg: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>' },
  { id: 'bell', name: 'Notification Bell', category: 'Status', tags: 'alert inbox', bodySvg: '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326"/>' },
  { id: 'zap', name: 'Lightning Zap', category: 'Status', tags: 'fast speed energy flash', bodySvg: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>' },
  { id: 'sparkles', name: 'Sparkles Magic', category: 'Status', tags: 'new highlight shine', bodySvg: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>' },
  { id: 'star', name: 'Star Rating', category: 'Status', tags: 'favorite review award', bodySvg: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
  { id: 'heart', name: 'Heart Favorite', category: 'Status', tags: 'like love save', bodySvg: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>' },
  { id: 'award', name: 'Award Badge', category: 'Status', tags: 'medal trophy prize', bodySvg: '<path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"/><circle cx="12" cy="8" r="6"/>' },
  { id: 'sun', name: 'Sun Light', category: 'Status', tags: 'day theme bright', bodySvg: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>' },
  { id: 'moon', name: 'Moon Dark', category: 'Status', tags: 'night sleep theme', bodySvg: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>' },
  { id: 'rocket', name: 'Rocket Launch', category: 'Status', tags: 'deploy ship startup', bodySvg: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>' },
  { id: 'thumbs-up', name: 'Thumbs Up', category: 'Status', tags: 'approve like vote', bodySvg: '<path d="M7 10v12"/><path d="M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>' },
  { id: 'flame', name: 'Flame Hot', category: 'Status', tags: 'trending popular fire', bodySvg: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>' },
  { id: 'flag', name: 'Flag Milestone', category: 'Status', tags: 'goal report', bodySvg: '<path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/>' },
  { id: 'message-square', name: 'Chat Bubble', category: 'UI', tags: 'comment support talk', bodySvg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>' },
  { id: 'eye', name: 'Eye Preview', category: 'UI', tags: 'view show visible', bodySvg: '<path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/>' },
  { id: 'share', name: 'Share Network', category: 'Navigation', tags: 'social forward', bodySvg: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/>' },
  { id: 'filter', name: 'Funnel Filter', category: 'Data', tags: 'sort query', bodySvg: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>' },
  { id: 'refresh', name: 'Refresh Sync', category: 'UI', tags: 'reload update', bodySvg: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>' },
  { id: 'target', name: 'Target Focus', category: 'Status', tags: 'aim precision goal', bodySvg: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>' },
  { id: 'layout', name: 'Panel Sidebar', category: 'Navigation', tags: 'drawer frame', bodySvg: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/>' },
  { id: 'palette', name: 'Color Palette', category: 'Media', tags: 'design paint art', bodySvg: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>' },
  { id: 'credit-check', name: 'Badge Check', category: 'Status', tags: 'pro verified', bodySvg: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m9 12 2 2 4-4"/>' },
  { id: 'cpu-spark', name: 'Workflow Node', category: 'Data', tags: 'automation pipeline', bodySvg: '<rect x="16" y="16" width="6" height="6" rx="1"/><rect x="2" y="16" width="6" height="6" rx="1"/><rect x="9" y="2" width="6" height="6" rx="1"/><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"/><path d="M12 12V8"/>' },
];

export function buildIconSvgMarkup(
  icon: VectorIconDef,
  options: { sizePx?: number; strokeWidth?: number; color?: string } = {}
): string {
  const size = Math.max(12, Math.min(128, Math.round(options.sizePx ?? 24)));
  const strokeW = Math.max(1, Math.min(4, options.strokeWidth ?? 1.8));
  const color = (options.color || 'currentColor').replace(/"/g, '&quot;');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="${color}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" data-ve-shape="icon" aria-label="${icon.name}" style="display: inline-block; vertical-align: middle; flex-shrink: 0;">${icon.bodySvg}</svg>`;
}

export function searchVectorIcons(
  query: string,
  category: VectorIconCategory | 'All' = 'All'
): VectorIconDef[] {
  const q = query.trim().toLowerCase();
  return VECTOR_ICONS.filter((icon) => {
    if (category !== 'All' && icon.category !== category) return false;
    if (!q) return true;
    return (
      icon.name.toLowerCase().includes(q) ||
      icon.id.toLowerCase().includes(q) ||
      icon.tags.toLowerCase().includes(q) ||
      icon.category.toLowerCase().includes(q)
    );
  });
}

export interface CuratedMediaAsset {
  id: string;
  name: string;
  category: 'Illustrations' | 'Backdrops';
  description: string;
  insertHtml: string;
  svgPreviewMarkup: string;
}

export const CURATED_MEDIA_ASSETS: CuratedMediaAsset[] = [
  {
    id: 'media-aurora-cobalt',
    name: 'Nordic Mesh Card',
    category: 'Backdrops',
    description: 'Clean cobalt radial backdrop container',
    svgPreviewMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0f172a"/><stop offset="55%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0284c7"/></linearGradient><radialGradient id="r1" cx="78%" cy="22%" r="55%"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/><stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/></radialGradient></defs><rect width="320" height="180" rx="12" fill="url(#g1)"/><rect width="320" height="180" rx="12" fill="url(#r1)"/><circle cx="248" cy="48" r="46" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/></svg>`,
    insertHtml: `<div style="position: relative; overflow: hidden; border-radius: 16px; padding: 36px 28px; background: radial-gradient(circle at 80% 18%, rgba(56, 189, 248, 0.35), transparent 52%), linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0369a1 100%); color: #ffffff; margin: 12px 0;"><h3 style="font-size: 20px; font-weight: 700; margin: 0 0 8px 0;">Nordic Mesh Banner</h3><p style="font-size: 14px; color: rgba(255,255,255,0.82); margin: 0;">Self-contained gradient container ready for copy or actions.</p></div>`,
  },
  {
    id: 'media-emerald-horizon',
    name: 'Emerald Horizon',
    category: 'Backdrops',
    description: 'Crisp emerald architectural gradient banner',
    svgPreviewMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><defs><linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#064e3b"/><stop offset="100%" stop-color="#0f766e"/></linearGradient></defs><rect width="320" height="180" rx="12" fill="url(#g2)"/><path d="M0 132 Q80 96 168 124 T320 96 L320 180 L0 180 Z" fill="rgba(52,211,153,0.18)"/></svg>`,
    insertHtml: `<div style="border-radius: 16px; padding: 34px 28px; background: linear-gradient(135deg, #064e3b 0%, #0d9488 100%); color: #ffffff; margin: 12px 0;"><h3 style="font-size: 20px; font-weight: 700; margin: 0 0 8px 0;">Emerald Surface</h3><p style="font-size: 14px; color: rgba(236,253,245,0.88); margin: 0;">Clean gradient showcase block.</p></div>`,
  },
  {
    id: 'media-analytics-card',
    name: 'Geometric Growth Graphic',
    category: 'Illustrations',
    description: 'Vector metric chart & dashboard illustration',
    svgPreviewMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" rx="12" fill="#f8fafc"/><rect x="28" y="28" width="264" height="124" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/><rect x="48" y="96" width="26" height="36" rx="4" fill="#cbd5e1"/><rect x="86" y="76" width="26" height="56" rx="4" fill="#94a3b8"/><rect x="124" y="62" width="26" height="70" rx="4" fill="#6366f1"/><rect x="162" y="48" width="26" height="84" rx="4" fill="#4f46e5"/><circle cx="242" cy="84" r="24" fill="none" stroke="#e2e8f0" stroke-width="8"/><circle cx="242" cy="84" r="24" fill="none" stroke="#10b981" stroke-width="8" stroke-dasharray="105 150" stroke-linecap="round"/></svg>`,
    insertHtml: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" style="width: 320px; max-width: 100%; height: auto; display: block; border-radius: 12px; border: 1px solid #e2e8f0; margin: 12px 0;"><rect width="320" height="180" fill="#f8fafc"/><rect x="24" y="24" width="272" height="132" rx="10" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.5"/><rect x="46" y="94" width="26" height="40" rx="4" fill="#cbd5e1"/><rect x="84" y="74" width="26" height="60" rx="4" fill="#94a3b8"/><rect x="122" y="58" width="26" height="76" rx="4" fill="#6366f1"/><rect x="160" y="44" width="26" height="90" rx="4" fill="#4f46e5"/><circle cx="242" cy="88" r="26" fill="none" stroke="#e2e8f0" stroke-width="8"/><circle cx="242" cy="88" r="26" fill="none" stroke="#10b981" stroke-width="8" stroke-dasharray="112 164" stroke-linecap="round"/></svg>`,
  },
  {
    id: 'media-blueprint-grid',
    name: 'Studio Wireframe Visual',
    category: 'Illustrations',
    description: 'Modular grid layout artwork',
    svgPreviewMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180"><rect width="320" height="180" rx="12" fill="#0b1120"/><g stroke="rgba(148,163,184,0.16)" stroke-width="1"><path d="M0 45h320M0 90h320M0 135h320M80 0v180M160 0v180M240 0v180"/></g><rect x="52" y="34" width="126" height="112" rx="10" fill="rgba(79,70,229,0.22)" stroke="#6366f1" stroke-width="1.5"/><rect x="194" y="34" width="74" height="50" rx="8" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="1.5"/><rect x="194" y="96" width="74" height="50" rx="8" fill="rgba(16,185,129,0.18)" stroke="#10b981" stroke-width="1.5"/></svg>`,
    insertHtml: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180" style="width: 320px; max-width: 100%; height: auto; display: block; border-radius: 12px; margin: 12px 0;"><rect width="320" height="180" rx="12" fill="#0b1120"/><g stroke="rgba(148,163,184,0.16)" stroke-width="1"><path d="M0 45h320M0 90h320M0 135h320M80 0v180M160 0v180M240 0v180"/></g><rect x="52" y="34" width="126" height="112" rx="10" fill="rgba(79,70,229,0.22)" stroke="#6366f1" stroke-width="1.5"/><rect x="194" y="34" width="74" height="50" rx="8" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" stroke-width="1.5"/><rect x="194" y="96" width="74" height="50" rx="8" fill="rgba(16,185,129,0.18)" stroke="#10b981" stroke-width="1.5"/></svg>`,
  },
];
