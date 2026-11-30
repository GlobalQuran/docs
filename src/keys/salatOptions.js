/** MuslimSalat key settings: where places are looked up, the default prayer method and Asr (MuslimSalat v5's own lists). */
export const PLACES = [
  { id: 'default', name: 'Global Quran (default)', text: 'Our place list from GeoNames, then OpenStreetMap for addresses and postcodes. Free, nothing to set up.' },
  { id: 'geonames', name: 'GeoNames, my own account', text: 'Searches use your GeoNames username and its daily allowance. Free account at geonames.org; turn on "free web services" in its settings.' },
  { id: 'google', name: 'Google Maps, my own key', text: 'Searches go to Google with your key and are billed to your Google account. The key needs the Geocoding API.' },
];
export const METHODS = [
  ['', 'By country (recommended)'],
  ['mwl', 'Muslim World League'], ['isna', 'ISNA (North America)'], ['egypt', 'Egyptian General Authority of Survey'],
  ['karachi', 'University of Islamic Sciences, Karachi'], ['umm-al-qura', 'Umm Al-Qura, Makkah'], ['dubai', 'Dubai (IACAD)'],
  ['qatar', 'Qatar'], ['kuwait', 'Kuwait'], ['moonsighting', 'Moonsighting Committee Worldwide'], ['singapore', 'Singapore (MUIS)'],
  ['jakim', 'Malaysia (JAKIM)'], ['kemenag', 'Indonesia (Kemenag)'], ['diyanet', 'Turkey (Diyanet)'], ['tehran', 'Tehran (Institute of Geophysics)'],
  ['jafari', 'Shia Ithna Ashari (Leva Institute, Qum)'], ['uoif', 'France (UOIF, 12°)'], ['france15', 'France (15°)'], ['france18', 'France (18°)'],
];
export const ASR = [['', 'By country (recommended)'], ['standard', "Standard (Shafi'i, Maliki, Hanbali)"], ['hanafi', 'Hanafi']];

export const placesLabel = (id) => (PLACES.find((p) => p.id === (id || 'default')) || PLACES[0]).name.replace(' (default)', '');
export const methodLabel = (id) => (METHODS.find(([v]) => v === (id || '')) || METHODS[0])[1].replace(' (recommended)', '');
