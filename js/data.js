/* MR MARVEL — product data. Photos: the real shop shots, background removed.
   Codes marked with * are printed on the garment photos; the rest are placeholders. */
(function () {
  'use strict';

  const RAW = [
    // id, name, cat, price, was, swatch, bg, ink, sizes
    ['08', 'Emerald Heavy Tee',   'T-Shirts',   890, 1250, '#1F5A43', '#E6EBE0', '#12281C'],
    ['29', 'Trendy Black Tee',    'T-Shirts',   790,  990, '#0D0D0D', '#1B1B1B', '#F3EFE6'],
    ['10', 'Bone Tie-Dye Tee',    'T-Shirts',   850, 1100, '#E4DCC8', '#EFE9DB', '#241F17'],
    ['11', 'Cocoa Can Tee',       'T-Shirts',   890, 1200, '#6B4326', '#E4D1BC', '#3A2517'],
    ['12', 'Ink Graphic Tee',     'T-Shirts',   820, 1050, '#1B1B1D', '#E2E2E4', '#151517'],
    ['13', 'Jet Pocket Tee',      'T-Shirts',   750,  950, '#101012', '#E8E8E6', '#131315'],
    ['14', 'Studio Green Tee',    'T-Shirts',   850, 1090, '#2F5C43', '#E4E9E0', '#12281C'],
    ['15', 'Olive Logo Tee',      'T-Shirts',   830, 1050, '#4A5A44', '#E7EADF', '#1B2618'],
    ['16', 'Sand Emblem Tee',     'T-Shirts',   840, 1080, '#9C7A5E', '#EDE4D8', '#2E2018'],
    ['17', 'Forest Crest Tee',    'T-Shirts',   860, 1100, '#26332B', '#E5E9E3', '#131E17'],
    ['09', 'Washed Black Tee',    'T-Shirts',   790,  990, '#232323', '#E3E3E0', '#141414'],

    ['05', 'SO Grey Sweatshirt',  'Sweatshirts', 1290, 1650, '#9EA4A8', '#DCDEE0', '#16181A'],
    ['27', 'Oat Crewneck',        'Sweatshirts', 1190, 1490, '#DED6C6', '#EDE7DC', '#28231C'],
    ['06', 'Cocoa Collar Sweat',  'Sweatshirts', 1350, 1700, '#5C3B2A', '#E7DAD1', '#2B1A12'],
    ['25', 'Grey Stripe Polo',    'Sweatshirts', 1320, 1690, '#B7B3AC', '#EAE7E1', '#26231E'],
    ['01', 'Striped Knit Polo',   'Sweatshirts', 1290, 1650, '#2E4A55', '#E3E8EA', '#14232A'],
    ['19', 'Grey Polo Set',       'Sweatshirts', 1490, 1890, '#8D9095', '#E2E3E1', '#17191A'],
    ['28', 'Collar Trio',         'Sweatshirts', 1590, 1990, '#3A4A63', '#E4E6EA', '#1A2130'],

    ['04', 'Sato Rown Hoodie',    'Hoodies', 1490, 1890, '#1A0B0D', '#E8DEDC', '#2A1215'],
    ['20', 'Forest Rown Hoodie',  'Hoodies', 1390, 1750, '#1E4A33', '#E2E8DF', '#12281C'],
    ['21', 'Bone Rown Hoodie',    'Hoodies', 1390, 1750, '#E9E3D6', '#EDE8DE', '#26221B'],
    ['22', 'Rown Green Hoodie',   'Hoodies', 1420, 1790, '#24503C', '#E3E9E2', '#13251C'],

    ['18', 'Plaid Hooded Jacket', 'Jackets', 1890, 2390, '#4A4A4C', '#E5E4E2', '#1B1B1C'],
    ['23', 'Quilted Bomber',      'Jackets', 2190, 2690, '#8A6A44', '#EDE3D4', '#33230F'],

    ['07', 'Black Track Pant',    'Pants',  950, 1250, '#101010', '#E6E6E4', '#171717'],
    ['26', 'Grey Denim',          'Pants', 1090, 1390, '#7C7F84', '#E4E5E7', '#1D1F22'],
    ['02', 'Cocoa Tracksuit',     'Pants', 1690, 2100, '#4B3B2E', '#E7DFD6', '#2A2118'],

    ['30', 'Indigo Denim Shorts', 'Shorts', 990, 1350, '#2C3E63', '#DDE2EC', '#17203A']
  ];

  const TOPS = ['S', 'M', 'L', 'XL', '2XL'];
  const WAIST = ['30', '32', '34', '36'];
  const CATS = ['T-Shirts', 'Pants', 'Hoodies', 'Jackets', 'Sweatshirts', 'Shorts'];

  function rgb(hex) {
    const h = hex.replace('#', '');
    const n = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
  }
  function rgba(hex, a) { const c = rgb(hex); return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; }
  function mix(a, b, t) {
    const x = rgb(a), y = rgb(b);
    const f = i => Math.round(x[i] + (y[i] - x[i]) * t);
    return '#' + [f(0), f(1), f(2)].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  const BLURBS = {
    'T-Shirts': 'Heavyweight 240gsm cotton, boxy shoulder, ribbed collar that keeps its shape.',
    'Sweatshirts': 'Brushed loopback fleece, dropped sleeve, a weight that holds its line.',
    'Hoodies': 'Heavy fleece, double-layer hood, cut roomy through the body.',
    'Jackets': 'Built for the cold mornings — lined, snapped, finished with a metal badge.',
    'Pants': 'Cut to sit right over a sneaker, with a waistband that stays where you put it.',
    'Shorts': 'Rigid denim, raw hem, cut just above the knee.'
  };

  window.PRODUCT_CATS = CATS;
  window.HERO_IDS = ['08', '04', '29', '23', '10', '05'];

  window.PRODUCTS = RAW.map(function (r) {
    const id = r[0], name = r[1], cat = r[2], price = r[3], was = r[4], sw = r[5], bg = r[6], ink = r[7];
    const bottom = (cat === 'Pants' || cat === 'Shorts');
    return {
      id: id, name: name, cat: cat, code: 'MM-' + id + '0' + (cat === 'T-Shirts' ? '2' : cat === 'Hoodies' ? '4' : cat === 'Jackets' ? '5' : cat === 'Pants' ? '7' : cat === 'Shorts' ? '9' : '1'),
      price: price, was: was,
      sizes: bottom ? WAIST : TOPS,
      defaultSize: bottom ? '32' : 'L',
      blurb: BLURBS[cat],
      theme: {
        bg: bg, ink: ink, muted: mix(ink, bg, 0.42), line: rgba(ink, 0.15),
        plate: 'rgba(255,255,255,.34)', swatch: sw
      }
    };
  });

  window.LOOKBOOK = [
    { img: '01', caption: 'Stripe knit, worn loose' },
    { img: '06', caption: 'Collar sweat, cocoa' },
    { img: '19', caption: 'The set, on the rack' },
    { img: '23', caption: 'Quilted, for the cold mornings' },
    { img: '03', caption: 'Houndstooth, close up' },
    { img: '24', caption: 'The badge, in hand' },
    { img: '25', caption: 'Grey on grey' },
    { img: '26', caption: 'Denim study' }
  ];
})();
