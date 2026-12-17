const paint = (name, color, light, metal) => ({ name, color, light, metal });
const silver = paint('Satin Silver', '#a5aab1', '#dce8ff', .8);
const black = paint('Carbon Black', '#242731', '#68788e', .7);
const white = paint('Porcelain White', '#e7e8e2', '#f7faff', .25);
const red = paint('Signal Red', '#ba192a', '#ff556e', .45);
const yellow = paint('Solar Yellow', '#e9af19', '#ffdc68', .55);
const green = paint('Apex Green', '#326748', '#7effa7', .65);
const blue = paint('Shark Blue', '#1766be', '#58aaff', .55);
const bronze = paint('Burnished Bronze', '#8d5844', '#ffac86', .85);

// Figures refer to these specific variants. Power is metric horsepower (PS).
// Paints are concept palettes, not official factory options.
export const cars = [
  { id: 'i8', maker: 'BMW', name: 'i8 Coupé', line: 'A plug-in hybrid with a carbon-fibre passenger cell.', power: 374, sprint: 4.4, topSpeed: 250, paints: [silver, blue, white, black, bronze] },
  { id: 'm2', maker: 'BMW', name: 'M2 Competition', line: 'A compact rear-drive coupé with a twin-turbo straight six.', power: 410, sprint: 4.4, topSpeed: 250, variant: '6-speed manual', paints: [blue, white, black, silver, red] },
  { id: '911', maker: 'Porsche', name: '911 GT3', line: 'A naturally aspirated flat six built to rev.', power: 510, sprint: 3.4, topSpeed: 318, variant: '992.1 · PDK', paints: [blue, silver, yellow, white, black] },
  { id: '458', maker: 'Ferrari', name: '458 Italia', line: 'A mid-engine coupe with a naturally aspirated V8.', power: 570, sprint: 3.4, topSpeed: 325, paints: [red, yellow, silver, black, white] },
  { id: 'chiron', maker: 'Bugatti', name: 'Chiron', line: 'Four turbos feed a sixteen-cylinder engine.', power: 1500, sprint: 2.4, topSpeed: 420, paints: [black, blue, silver, bronze, white] },
  { id: 'huracan', maker: 'Lamborghini', name: 'Huracán EVO', line: 'A naturally aspirated V10 drives all four wheels.', power: 640, sprint: 2.9, topSpeed: 325, paints: [yellow, green, white, black, red] },
  { id: 'gt2', maker: 'Porsche', name: '911 GT2 RS', line: 'Twin turbos and rear-wheel drive in a track-focused 911.', power: 700, sprint: 2.8, topSpeed: 340, variant: '991.2', paints: [green, silver, red, bronze] },
];
