/* Cutaway: 3D colors for both themes. The building is a monochrome model: drafting paper by day,
   blueprint by night. Props stay desaturated so that clothes (hierarchy) and flows (magenta) carry the color. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  OS.PALETTES = {
    light: {
      // structure
      sky: '#E6ECF1', skyTop: '#C9D8E6', skyline: '#D8E0E7', tree: '#8DB596', tree2: '#A5C3A0', cloud: '#FFFFFF', eye: '#1E2630', ground: '#DCE3E9', groundLine: '#C9D3DB', slab: '#F7F9FB', slabEdge: '#C5CFD8', gridLine: '#DDE5EC',
      wall: '#E9EEF2', wallTop: '#22384C', glassWall: '#A9CBE0', core: '#CBD5DE', stair: '#D9E0E6', stairNose: '#7F92A4', stairUnder: '#EEF1F4', rail: '#22384C', rail2: '#5F7589', well: '#465869', ceil: '#EDF1F4', ceilLine: '#D3DBE2', ceilLight: '#FFFFFF',
      zoneA: '#F7F9FB', zoneB: '#EFF3F7', zoneC: '#F4F1EA', line: '#22384C', supergraphic: '#E3E9EF',
      // props
      white: '#FBFCFD', light: '#E2E8ED', mid: '#B5C0CA', dark: '#5A6978', black: '#1E2C39',
      wood: '#DAC6A8', woodDark: '#A98A64', metal: '#C3CBD3', steel: '#8EA2B4', rubber: '#2B343E',
      fabric: '#9DAFBF', fabric2: '#C8B9A7', paper: '#FFFFFF', plant: '#7DAC8A', pot: '#CBB7A0',
      screen: '#A9DBFA', glass: '#BBD7E9', water: '#8CC3DF', safety: '#E7D36A', hazard: '#C98774', medical: '#A3D2CB',
      brand: '#6F8FAF', brand2: '#D8B872',
      paint1: '#C8CDD2', paint2: '#4B5661', paint3: '#F3F3F1', paint4: '#5F7B99',
      cont1: '#B4745C', cont2: '#608C8A', cont3: '#C8A460', cardboard: '#CDB08A',
      asphalt: '#9CA5AD', grass: '#C0D4B8', concrete: '#D4D9DE', brick: '#C8A693', roofing: '#8995A1', lamp: '#FFE9B0',
      // people (non-hierarchy parts)
      skinA: '#F2C9A5', skinB: '#D9A17A', skinC: '#A87452', skinD: '#6E4A35', pants: '#2F3D4A', pantsB: '#4A5866', shoe: '#1D2730',
      hairA: '#2A2320', hairB: '#5B3F2B', hairC: '#B98B4E', hairD: '#8C8F94', hairE: '#141414'
    },
    dark: {
      sky: '#08141F', skyTop: '#030A12', skyline: '#0D2233', tree: '#2F5E4A', tree2: '#26503F', cloud: '#1B3550', eye: '#0B1118', ground: '#0B1B29', groundLine: '#15304A', slab: '#11283C', slabEdge: '#3E617F', gridLine: '#1B3A56',
      wall: '#1B3850', wallTop: '#CFE6F7', glassWall: '#5E9CC4', core: '#1F3F5A', stair: '#25475F', stairNose: '#8FB4CF', stairUnder: '#2A4C66', rail: '#CFE6F7', rail2: '#6F93AE', well: '#081522', ceil: '#16293A', ceilLine: '#20394F', ceilLight: '#DCEFFD',
      zoneA: '#11283C', zoneB: '#142E45', zoneC: '#182F3F', line: '#CFE6F7', supergraphic: '#19364F',
      white: '#DCE8F2', light: '#9DB3C5', mid: '#5E7A92', dark: '#2F485E', black: '#0E1C29',
      wood: '#8B7963', woodDark: '#5D4E3D', metal: '#7E93A6', steel: '#56718B', rubber: '#0D151C',
      fabric: '#4D6780', fabric2: '#6D6457', paper: '#E7EFF5', plant: '#4E8366', pot: '#6A5A4A',
      screen: '#7FD4FF', glass: '#6CA6CB', water: '#2E6D8E', safety: '#C8B14B', hazard: '#B46B58', medical: '#5EA69D',
      brand: '#4F79A1', brand2: '#A78A4B',
      paint1: '#8D99A5', paint2: '#2B3641', paint3: '#C8D2DB', paint4: '#3F6081',
      cont1: '#8B5644', cont2: '#3F6B6A', cont3: '#957840', cardboard: '#8A7353',
      asphalt: '#1A2B3A', grass: '#244235', concrete: '#293F52', brick: '#6D5448', roofing: '#32485C', lamp: '#FFE2A0',
      skinA: '#F2C9A5', skinB: '#D9A17A', skinC: '#A87452', skinD: '#6E4A35', pants: '#22303D', pantsB: '#3A4A5A', shoe: '#0E161D',
      hairA: '#2A2320', hairB: '#5B3F2B', hairC: '#B98B4E', hairD: '#9A9DA2', hairE: '#141414'
    }
  };

  /* a muted livery per organization type: signage, vehicles, uniforms of things (never of people) */
  OS.BRANDS = {
    insurance: ['#5B7FA6', '#D9B56A'], bank: ['#3F6C5E', '#C9B27A'], hospital: ['#5FA3A8', '#E2C9A0'], software: ['#7B74B8', '#E0B36B'],
    lawfirm: ['#6B5A4E', '#B9A27A'], consulting: ['#4F7A8C', '#D6B580'], manufacturer: ['#56738F', '#D9A05B'], retailer: ['#A8785F', '#8FAF97'],
    logistics: ['#4E7F8A', '#D8A24F'], carrental: ['#C28A45', '#5E7F95'], _sample: ['#5B7FA6', '#D9B56A']
  };

  OS.palette = function (theme, orgId) {
    var p = Object.assign({}, OS.PALETTES[theme === 'dark' ? 'dark' : 'light']);
    var b = OS.BRANDS[orgId];
    if (b) { p.brand = b[0]; p.brand2 = b[1]; }
    return p;
  };
})(typeof window !== 'undefined' ? window : globalThis);
