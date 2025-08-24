const PALETTES = {
  rose: {
    name: 'Rose Quartz',
    colors: ['#f7e6e8', '#f4d7da', '#f0c8cc', '#ecb9be', '#e8aab0', '#d49ba7', '#c08c9e', '#ac7d95']
  },
  sage: {
    name: 'Sage Green',
    colors: ['#e8f2e8', '#d9e8d9', '#cadfca', '#bbd6bb', '#a8cca8', '#95c295', '#82b882', '#6fae6f']
  },
  lavender: {
    name: 'Lavender',
    colors: ['#f2e8f7', '#e8d9f0', '#dec9e8', '#d4bae1', '#caabda', '#c09cd3', '#b68dcc', '#ac7ec5']
  },
  ocean: {
    name: 'Ocean Blue',
    colors: ['#e8f2ff', '#d9e8ff', '#cadfff', '#bbd6ff', '#abccff', '#9bc2ff', '#8bb8ff', '#7baeff']
  }
};

const getRandomColor = (palette, colorVar = 50) => {
  if (!palette || !Array.isArray(palette)) {
    palette = PALETTES.rose.colors;
  }
  
  const colorVarRatio = colorVar / 100;
  const baseIndex = Math.floor(Math.random() * palette.length);
  let color = palette[baseIndex];
  
  // Add slight variation (same logic as frontend)
  if (colorVarRatio > 0 && Math.random() < colorVarRatio) {
    const nearbyIndex = Math.max(0, Math.min(palette.length - 1, 
      baseIndex + (Math.random() > 0.5 ? 1 : -1)));
    color = palette[nearbyIndex];
  }
  
  return color;
};

module.exports = {
  PALETTES,
  getRandomColor
}; 