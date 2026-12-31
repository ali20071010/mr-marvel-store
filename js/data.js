/* MR MARVEL — product data. Photos: real product shots, background removed. */
window.PRODUCTS = [
  {
    id: '08', name: 'Emerald Heavy Tee', code: 'C1025', cat: 'T-Shirts',
    price: 890, was: 1250, sizes: ['S', 'M', 'L', 'XL', '2XL'], defaultSize: 'L',
    blurb: 'Heavyweight 240gsm cotton, boxy shoulder, ribbed collar that keeps its shape.',
    theme: { bg: '#E6EBE0', ink: '#12281C', muted: '#5C6B5F', line: 'rgba(18,40,28,.14)', plate: 'rgba(255,255,255,.34)', swatch: '#1F5A43' }
  },
  {
    id: '29', name: 'Trendy Black Tee', code: 'V4360', cat: 'T-Shirts',
    price: 790, was: 990, sizes: ['S', 'M', 'L', 'XL', '2XL'], defaultSize: 'M',
    blurb: 'Washed black, soft-hand print, cut long so it sits right over denim.',
    theme: { bg: '#1B1B1B', ink: '#F3EFE6', muted: '#9C978C', line: 'rgba(243,239,230,.17)', plate: 'rgba(255,255,255,.06)', swatch: '#0D0D0D' }
  },
  {
    id: '10', name: 'Bone Tie-Dye Tee', code: 'C1135', cat: 'T-Shirts',
    price: 850, was: 1100, sizes: ['S', 'M', 'L', 'XL'], defaultSize: 'M',
    blurb: 'Hand-dyed in small batches, so no two pieces land the same.',
    theme: { bg: '#EFE9DB', ink: '#241F17', muted: '#6E6555', line: 'rgba(36,31,23,.14)', plate: 'rgba(255,255,255,.4)', swatch: '#E4DCC8' }
  },
  {
    id: '11', name: 'Cocoa Heavy Tee', code: 'C1079', cat: 'T-Shirts',
    price: 890, was: 1200, sizes: ['M', 'L', 'XL', '2XL'], defaultSize: 'L',
    blurb: 'Garment-dyed cocoa, garment-washed for a broken-in feel from day one.',
    theme: { bg: '#E4D1BC', ink: '#3A2517', muted: '#7C5D46', line: 'rgba(58,37,23,.17)', plate: 'rgba(255,255,255,.3)', swatch: '#6B4326' }
  },
  {
    id: '05', name: 'SO Grey Sweatshirt', code: 'S1024', cat: 'Sweatshirts',
    price: 1290, was: 1650, sizes: ['S', 'M', 'L', 'XL'], defaultSize: 'L',
    blurb: 'Brushed loopback fleece, dropped sleeve, a weight that holds its line.',
    theme: { bg: '#DCDEE0', ink: '#16181A', muted: '#5E6469', line: 'rgba(22,24,26,.15)', plate: 'rgba(255,255,255,.42)', swatch: '#9EA4A8' }
  },
  {
    id: '30', name: 'Indigo Denim Shorts', code: 'T0311', cat: 'Bottoms',
    price: 990, was: 1350, sizes: ['30', '32', '34', '36'], defaultSize: '32',
    blurb: 'Rigid indigo, raw hem, cut just above the knee.',
    theme: { bg: '#DDE2EC', ink: '#17203A', muted: '#5A6480', line: 'rgba(23,32,58,.15)', plate: 'rgba(255,255,255,.4)', swatch: '#2C3E63' }
  },
  {
    id: '04', name: 'Sato Rown Hoodie', code: 'H1102', cat: 'Hoodies',
    price: 1490, was: 1890, sizes: ['S', 'M', 'L', 'XL'], defaultSize: 'L',
    blurb: 'Heavy fleece, double-layer hood, the eagle printed large across the back.',
    theme: { bg: '#E8DEDC', ink: '#2A1215', muted: '#7A5A55', line: 'rgba(42,18,21,.14)', plate: 'rgba(255,255,255,.34)', swatch: '#1A0B0D' }
  },
  {
    id: '20', name: 'Forest Rown Hoodie', code: 'H2207', cat: 'Hoodies',
    price: 1390, was: 1750, sizes: ['S', 'M', 'L', 'XL'], defaultSize: 'M',
    blurb: 'Forest green with a matte puff print, soft enough to live in.',
    theme: { bg: '#E2E8DF', ink: '#12281C', muted: '#566B5C', line: 'rgba(18,40,28,.13)', plate: 'rgba(255,255,255,.34)', swatch: '#1E4A33' }
  },
  {
    id: '21', name: 'Bone Rown Hoodie', code: 'H2208', cat: 'Hoodies',
    price: 1390, was: 1750, sizes: ['S', 'M', 'L', 'XL'], defaultSize: 'L',
    blurb: 'Bone fleece, red eagle, the loudest quiet piece in the drop.',
    theme: { bg: '#EDE8DE', ink: '#26221B', muted: '#6E6656', line: 'rgba(38,34,27,.13)', plate: 'rgba(255,255,255,.42)', swatch: '#E9E3D6' }
  },
  {
    id: '27', name: 'Oat Crewneck', code: 'S1025', cat: 'Sweatshirts',
    price: 1190, was: 1490, sizes: ['S', 'M', 'L', 'XL'], defaultSize: 'M',
    blurb: 'Oat melange, raglan shoulder, a crew that reads clean under a jacket.',
    theme: { bg: '#EDE7DC', ink: '#28231C', muted: '#6F6657', line: 'rgba(40,35,28,.13)', plate: 'rgba(255,255,255,.4)', swatch: '#DED6C6' }
  },
  {
    id: '07', name: 'Black Track Pant', code: 'P5971', cat: 'Bottoms',
    price: 950, was: 1250, sizes: ['30', '32', '34', '36'], defaultSize: '32',
    blurb: 'Tapered track pant, elastic cuff, side tape that catches the light.',
    theme: { bg: '#E6E6E4', ink: '#171717', muted: '#5F5F5F', line: 'rgba(23,23,23,.13)', plate: 'rgba(255,255,255,.42)', swatch: '#101010' }
  },
  {
    id: '14', name: 'Studio Green Tee', code: 'C1032', cat: 'T-Shirts',
    price: 850, was: 1090, sizes: ['S', 'M', 'L', 'XL'], defaultSize: 'L',
    blurb: 'Screen-printed front, green on green, washed for softness.',
    theme: { bg: '#E4E9E0', ink: '#12281C', muted: '#576B5D', line: 'rgba(18,40,28,.13)', plate: 'rgba(255,255,255,.34)', swatch: '#2F5C43' }
  }
];

window.LOOKBOOK = [
  { img: '01', caption: 'Stripe knit, worn loose' },
  { img: '06', caption: 'Collar sweat, cocoa' },
  { img: '19', caption: 'The set, on the rack' },
  { img: '23', caption: 'Quilted, for the cold mornings' },
  { img: '25', caption: 'Grey on grey' },
  { img: '26', caption: 'Rail study' }
];
