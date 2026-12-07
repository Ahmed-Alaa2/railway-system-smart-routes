// Schematic (not geographic) SVG positions, north to south, keyed by station city.
export const LAYOUT_VIEWBOX = { width: 600, height: 920 };

export const egyptStationsLayout = {
  Alexandria: { x: 150, y: 60, labelSide: 'left' },
  Mansoura: { x: 450, y: 60, labelSide: 'right' },
  Tanta: { x: 300, y: 140, labelSide: 'right' },
  Cairo: { x: 330, y: 250, labelSide: 'right' },
  Giza: { x: 265, y: 305, labelSide: 'left' },
  'Beni Suef': { x: 300, y: 400, labelSide: 'right' },
  Minya: { x: 270, y: 495, labelSide: 'left' },
  Asyut: { x: 305, y: 590, labelSide: 'right' },
  Sohag: { x: 335, y: 675, labelSide: 'right' },
  Luxor: { x: 375, y: 780, labelSide: 'right' },
  Aswan: { x: 355, y: 875, labelSide: 'right' },
};
