/* Cutaway: 3D colors for both themes. By day a bright office of oak, glass and plants, by night the same place under warm lamps
   with the blue evening outside. Every company has its own mood. Furniture stays softer than the clothes of the people
   (hierarchy) and the documents (magenta), which carry the strong colors. */
(function (root) {
  'use strict';
  var OS = (root.OS = root.OS || {});

  OS.PALETTES = {
    light: {
      // structure
      sky: '#E8EDEF', skyTop: '#C7D8E6', skyline: '#D7DFE5', tree: '#86B08C', tree2: '#A3C29C', cloud: '#FFFFFF', eye: '#1E2630', ground: '#DDE1E2', groundLine: '#CBD2D6', slab: '#EDE8DF', slabEdge: '#A8A39A', gridLine: '#DDE5EC',
      wall: '#F5F1EA', wallTop: '#30343A', glassWall: '#B4D2DB', core: '#D9CDBB', stair: '#ECE5DA', stairNose: '#6B6257', stairUnder: '#F1ECE4', rail: '#2B2E32', rail2: '#7B7D80', well: '#4A4B4E', ceil: '#F6F3ED', ceilLine: '#E4DFD5', ceilLight: '#FFFFFF',
      zoneA: '#E6D0AA', zoneB: '#D3D6D4', zoneC: '#ECE6DC', line: '#2B3036', supergraphic: '#FFFFFF',
      // props
      white: '#FCFBF8', light: '#EAE7E1', mid: '#BFBCB6', dark: '#5B6066', black: '#24272B',
      wood: '#DFC297', woodDark: '#9C7750', metal: '#CBCECF', steel: '#93A0A8', rubber: '#2C2F33',
      fabric: '#93A6AA', fabric2: '#D6C6AF', paper: '#FFFFFF', plant: '#5F9A6C', pot: '#F0EBE2',
      screen: '#A6DDF7', glass: '#C2DCE4', water: '#8CC3DF', safety: '#EBCF5E', hazard: '#D4806A', medical: '#A3D2CB',
      brand: '#6F8FAF', brand2: '#D8B872',
      paint1: '#D3D6D6', paint2: '#434A51', paint3: '#F6F4EF', paint4: '#5F8290',
      cont1: '#B4745C', cont2: '#608C8A', cont3: '#C8A460', cardboard: '#CDB08A',
      asphalt: '#9BA2A7', grass: '#BFD4B4', concrete: '#BFC2C0', brick: '#C8A693', roofing: '#8C949A', lamp: '#FFE9B8',
      // people (non-hierarchy parts)
      skinA: '#F2C9A5', skinB: '#D9A17A', skinC: '#A87452', skinD: '#6E4A35', pants: '#2F3D4A', pantsB: '#4A5866', shoe: '#1D2730',
      hairA: '#2A2320', hairB: '#5B3F2B', hairC: '#B98B4E', hairD: '#8C8F94', hairE: '#141414'
    },
    dark: {
      sky: '#0A1727', skyTop: '#040B15', skyline: '#10273D', tree: '#2F5E4A', tree2: '#26503F', cloud: '#1B3550', eye: '#0B1118', ground: '#0C1D2E', groundLine: '#17334D', slab: '#34475F', slabEdge: '#4F6C8C', gridLine: '#1B3A56',
      wall: '#42586F', wallTop: '#D2E5F6', glassWall: '#8EC4E6', core: '#3B5270', stair: '#4A6079', stairNose: '#FFE2A8', stairUnder: '#344C6A', rail: '#D2E5F6', rail2: '#86A3BF', well: '#0A1624', ceil: '#22354F', ceilLine: '#2C4260', ceilLight: '#FFF3DC',
      zoneA: '#A98B63', zoneB: '#5B6E88', zoneC: '#485E78', line: '#DDEBF8', supergraphic: '#DDEBF8',
      white: '#E9EDF1', light: '#BBC6D1', mid: '#7D90A4', dark: '#3A4D63', black: '#121C28',
      wood: '#BB986A', woodDark: '#7A5B3F', metal: '#9DACBA', steel: '#687F96', rubber: '#0D151C',
      fabric: '#64809A', fabric2: '#A18F78', paper: '#F6F8FA', plant: '#5C9A70', pot: '#A7AEB4',
      screen: '#93DEFF', glass: '#7FB6D8', water: '#3E86A8', safety: '#D8BD4E', hazard: '#CB7560', medical: '#78B9B0',
      brand: '#4F79A1', brand2: '#C2A05A',
      paint1: '#A3AEBA', paint2: '#2D3947', paint3: '#DDE3E8', paint4: '#4C7090',
      cont1: '#9B614D', cont2: '#4A7B7A', cont3: '#A98946', cardboard: '#A78B65',
      asphalt: '#1D2F42', grass: '#2A4A3B', concrete: '#435974', brick: '#7B5E50', roofing: '#364C63', lamp: '#FFE2A6',
      skinA: '#F2C9A5', skinB: '#D9A17A', skinC: '#A87452', skinD: '#6E4A35', pants: '#22303D', pantsB: '#3A4A5A', shoe: '#0E161D',
      hairA: '#2A2320', hairB: '#5B3F2B', hairC: '#B98B4E', hairD: '#9A9DA2', hairE: '#141414'
    }
  };

  /* the keys the furniture and the rooms add to the ones above. Every company fills them in its own way (OS.MOODS below);
     these are the neutral values. seat, seat2: chair shells. sofa, sofa2: soft seating. rug, rug2: rugs and their edge.
     top: desk and table tops. leg: their legs. felt: soft screens and panels. slat: wooden slats. cab: low cabinets.
     lock1 to lock3: locker doors. leaf to leaf4: four kinds of leaves. planter, planter2: what they grow in.
     stone: counters. frame: slim dark metal. shade: lamp shades. led, led2: strips of light. holo: the glowing model.
     path: the corridor. zoneA is painted under the first department of a floor, zoneB under the second, and so on in turn. */
  var MORE = {
    light: { top: '#FAF7F1', leg: '#3A3E43', seat: '#D9B9A2', seat2: '#EFEAE1', sofa: '#8AA0A2', sofa2: '#E4D3BC', cushion: '#D6A78F', rug: '#C3CFCB', rug2: '#A5B7B2', felt: '#A9B8B2', slat: '#D8B487',
      cab: '#F3EEE5', lock1: '#8AA0A2', lock2: '#D9B9A2', lock3: '#F1ECE3', leaf: '#5F9A6C', leaf2: '#7FB07C', leaf3: '#4C7F62', leaf4: '#A8BF7E', planter: '#F2EDE4', planter2: '#4A4E52', soil: '#5B4636',
      stone: '#EFEBE4', frame: '#2B2E32', shade: '#33373B', led: '#FFF0C8', led2: '#C9F0E4', holo: '#8FD8EE', path: '#E7E2D9', band: '#E3DDD2', chip1: '#B9A48C', chip2: '#8D9A98', chip3: '#FFFFFF', edge: '#FFFFFF' },
    dark: { top: '#E4E7EA', leg: '#1B2735', seat: '#C09A80', seat2: '#D5D6D5', sofa: '#6F8A98', sofa2: '#C2B096', cushion: '#CE967C', rug: '#8F9DA6', rug2: '#6D7F8C', felt: '#7B8EA3', slat: '#B08758',
      cab: '#CDD2D6', lock1: '#6F8A98', lock2: '#C09A80', lock3: '#D3D5D6', leaf: '#5C9A70', leaf2: '#79A970', leaf3: '#43785A', leaf4: '#A0B56E', planter: '#C9CFD4', planter2: '#22303F', soil: '#3B2C22',
      stone: '#CCD3DA', frame: '#111D2A', shade: '#152231', led: '#FFDDA0', led2: '#9AF0DC', holo: '#8BE8FF', path: '#374C66', band: '#42586F', chip1: '#C9A47A', chip2: '#6F8FAF', chip3: '#A9C0D6', edge: '#D9F0FF' }
  };

  /* The mood of a company: floors, wood, textiles and accents, by day. Night colors are worked out from them (night), except
     where a mood has its own under `dark`. finish says what a floor or a wall is made of (js/render.js draws the pattern):
     oak, chevron, terrazzo, concrete, carpet, vinyl, slat, plain. The clothes of the people carry the strong colors, so
     nothing here is as bright as they are. */
  OS.MOODS = {
    _sample: { finish: {} },
    // plywood, concrete, lavender and a dash of lime
    software: { slab: '#D8D5CE', path: '#D8D5CE', zoneA: '#E6CFA8', zoneB: '#CFCBDD', zoneC: '#EAE5DC', core: '#DDBE90', slat: '#DDBE90', wood: '#E3C798', woodDark: '#B98F5E', seat: '#D9DE8C', seat2: '#F1EDE5', sofa: '#8D88BE', sofa2: '#E9D9BF', cushion: '#D9DE8C',
      rug: '#A9A4D2', rug2: '#8A84BC', felt: '#A39EC9', cab: '#E9D3AC', lock1: '#8D88BE', lock2: '#D9DE8C', lock3: '#F1EDE5', led2: '#D8F08A', chip1: '#A7A2CC', chip2: '#B7B2A8', chip3: '#FFFFFF', finish: { slab: 'concrete', path: 'concrete', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'slat' } },
    // navy, coral and light oak
    insurance: { slab: '#E7E1D7', path: '#E7E1D7', zoneA: '#E3CBA3', zoneB: '#C6D0DB', zoneC: '#ECE6DC', core: '#3F5876', slat: '#D9B88A', wood: '#DDBE90', woodDark: '#9C7349', seat: '#E2A692', seat2: '#F2EEE6', sofa: '#4A6382', sofa2: '#E7D6BF', cushion: '#E2A692',
      rug: '#B7C5D6', rug2: '#7F95AF', felt: '#8FA3BB', cab: '#F4EFE6', lock1: '#4A6382', lock2: '#E2A692', lock3: '#F2EEE6', led2: '#FFCFBD', chip1: '#D9A392', chip2: '#7E90A6', finish: { slab: 'terrazzo', path: 'terrazzo', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'felt' } },
    // deep green, walnut and brass
    bank: { slab: '#EAE4D8', path: '#EAE4D8', zoneA: '#D8BC92', zoneB: '#B9C9BC', zoneC: '#EFE9DD', core: '#355A4B', slat: '#8F6847', wood: '#A67C55', woodDark: '#6B4A33', top: '#F3ECE0', leg: '#A98A52', seat: '#5F8573', seat2: '#EFE7DA', sofa: '#3D6354', sofa2: '#D9C4A0', cushion: '#C7A461',
      rug: '#A9BFB0', rug2: '#C7A461', felt: '#7C9A8A', cab: '#9A7250', lock1: '#3D6354', lock2: '#C7A461', lock3: '#EFE7DA', frame: '#4A3F2E', stone: '#F1ECE2', shade: '#B8934E', led2: '#FFE3A6', planter: '#C7A461', chip1: '#C7A461', chip2: '#7C9A8A', finish: { slab: 'terrazzo', path: 'terrazzo', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'felt' } },
    // sand, light oak and clay
    consulting: { slab: '#EDE5D8', path: '#EDE5D8', zoneA: '#E9D3AD', zoneB: '#DBCFBC', zoneC: '#EFE9DE', core: '#D8C3A2', slat: '#E0C396', wood: '#E5CA9D', woodDark: '#AF8759', seat: '#C99F86', seat2: '#F4EFE6', sofa: '#B9A98F', sofa2: '#E9DDCA', cushion: '#7E979C',
      rug: '#DCC8A8', rug2: '#C2A57D', felt: '#B8B59F', cab: '#EFE3CF', lock1: '#C99F86', lock2: '#7E979C', lock3: '#F1E9DC', led2: '#FFE7BF', chip1: '#C99F86', chip2: '#A8A590', finish: { slab: 'concrete', path: 'concrete', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'slat' } },
    // dark oak, leather and bottle green
    lawfirm: { slab: '#C9AE89', path: '#C9AE89', zoneA: '#C9AE89', zoneB: '#B5B9A6', zoneC: '#E6DECF', core: '#6A4C36', slat: '#6F503A', wood: '#94694A', woodDark: '#5F4230', top: '#A9805C', leg: '#3B322B', seat: '#A2694A', seat2: '#E6DCCB', sofa: '#9A623F', sofa2: '#D9CBB4', cushion: '#5A7566',
      rug: '#CFC4AE', rug2: '#7F8F7C', felt: '#6F8576', cab: '#7D583F', lock1: '#5A7566', lock2: '#9A623F', lock3: '#D9CBB4', frame: '#2C2723', stone: '#EAE3D6', planter: '#D9CBB4', shade: '#5A7566', led2: '#FFDDA0', chip1: '#A98C6C', chip2: '#8E9484', finish: { slab: 'chevron', path: 'chevron', zoneA: 'chevron', zoneB: 'carpet', zoneC: 'terrazzo', core: 'slat' } },
    // white, light wood and mint
    hospital: { air: 'clear', slab: '#E9ECE6', path: '#CFE6DB', zoneA: '#EAD9BC', zoneB: '#D3E5DC', zoneC: '#EFE8DB', core: '#CFE3DA', slat: '#E2CBA3', wood: '#E6D0A9', woodDark: '#B8946A', seat: '#9CCBBC', seat2: '#F5F3EE', sofa: '#9CC4B8', sofa2: '#EADFCB', cushion: '#E7C9A0', medical: '#9FD3C5',
      rug: '#CDE3DA', rug2: '#9CCBBC', felt: '#B4D3C8', cab: '#F6F3EC', lock1: '#9CCBBC', lock2: '#E6D0A9', lock3: '#F5F3EE', led2: '#B9F3E1', chip1: '#A8CFC2', chip2: '#C9CFC9', finish: { slab: 'vinyl', path: 'vinyl', zoneA: 'oak', zoneB: 'vinyl', zoneC: 'terrazzo', core: 'plain' } },
    // a flagship store: terrazzo, blush, black frames
    retailer: { slab: '#EBE4DA', path: '#EBE4DA', zoneA: '#E6CDA6', zoneB: '#DDCCC1', zoneC: '#F0E8DE', core: '#C98F78', slat: '#D8B083', wood: '#DDBC8F', woodDark: '#8E6A4C', seat: '#D79C86', seat2: '#F4EEE6', sofa: '#C9917B', sofa2: '#EADCCB', cushion: '#8FAF97',
      rug: '#E0C2B4', rug2: '#C9917B', felt: '#CDAFA2', cab: '#F3ECE2', lock1: '#C9917B', lock2: '#8FAF97', lock3: '#F4EEE6', led2: '#FFD9C7', chip1: '#C9917B', chip2: '#8FAF97', finish: { slab: 'terrazzo', path: 'terrazzo', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'felt' } },
    // white machines, slate and a warm signal color
    manufacturer: { air: 'clear', slab: '#CDCDC9', path: '#CDCDC9', zoneA: '#E3CCA5', zoneB: '#CAD1D5', zoneC: '#E9E5DD', concrete: '#A9B2B5', core: '#5F7482', slat: '#D6B68A', wood: '#DDBF93', woodDark: '#94704C', seat: '#DDAF7C', seat2: '#F2EFE9', sofa: '#6D8494', sofa2: '#E6D8C3', cushion: '#DDAF7C',
      rug: '#BCC8CF', rug2: '#8096A4', felt: '#97A8B2', cab: '#F2EEE6', lock1: '#6D8494', lock2: '#DDAF7C', lock3: '#F2EFE9', led2: '#8CF0C4', chip1: '#C9A67F', chip2: '#8096A4', finish: { slab: 'concrete', path: 'concrete', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'felt' } },
    // clean aisles, teal and light
    logistics: { air: 'clear', slab: '#CBCEC9', path: '#CBCEC9', zoneA: '#E4CEA8', zoneB: '#C3D3D3', zoneC: '#EAE6DE', concrete: '#A5B1B1', core: '#3F6F78', slat: '#D8B98C', wood: '#DFC297', woodDark: '#96724D', seat: '#8FB7B8', seat2: '#F2F0EA', sofa: '#4F8089', sofa2: '#E7DAC5', cushion: '#E0B577',
      rug: '#B6CFD0', rug2: '#7BA3A8', felt: '#8FB0B2', cab: '#F1EFE8', lock1: '#4F8089', lock2: '#E0B577', lock3: '#F2F0EA', led2: '#8DF0E4', chip1: '#7BA3A8', chip2: '#C9B48F', finish: { slab: 'concrete', path: 'concrete', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'felt' } },
    // charging bays: graphite, sand and electric green
    carrental: { air: 'clear', slab: '#CDCAC3', path: '#CDCAC3', zoneA: '#E5CEA6', zoneB: '#CDD2CB', zoneC: '#ECE7DD', concrete: '#B0B5B3', core: '#50585C', slat: '#D9B98B', wood: '#DDBE91', woodDark: '#8D6B49', seat: '#D9B07A', seat2: '#F2EEE7', sofa: '#6A767B', sofa2: '#E6D7BF', cushion: '#D9B07A',
      rug: '#C4CBC4', rug2: '#93A096', felt: '#98A49D', cab: '#F2EDE4', lock1: '#6A767B', lock2: '#D9B07A', lock3: '#F2EEE7', led2: '#A6F2B4', chip1: '#B89B72', chip2: '#8B9691', finish: { slab: 'concrete', path: 'concrete', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', core: 'felt' } }
  };

  /* a color of the day in the evening: darker. Wood turns a little redder under the lamps, everything else keeps its color */
  var AIR = { wood: [1.04, 0.95, 0.84], cloth: [0.98, 0.98, 1.0] };
  function night(hex, k, air) {
    var n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255], w = air ? AIR.wood : AIR.cloth, out = '#';
    for (var i = 0; i < 3; i++) { var v = Math.round(Math.max(0, Math.min(255, c[i] * (k || 0.66) * w[i]))); out += (v < 16 ? '0' : '') + v.toString(16); }
    return out;
  }
  /* In the evening the building itself is navy, as Cutaway has always been: outside, walls, corridors, halls. Wood, carpets, soft
     things and lamps are the warm islands in it. Wards, halls and garages (air: 'clear') have white light, offices warm light */
  var WOOD = { wood: 1, woodDark: 1, slat: 1 };
  var NAVY = { slab: 1, path: 1, concrete: 1, zoneC: 1, stone: 1, frame: 1, shade: 1, planter: 1, top: 1, leg: 1, chip1: 1, chip2: 1, chip3: 1 };
  var CLEAR = { ceilLight: '#FFFFFF', led: '#FFF1D2', lamp: '#FFF6E2', white: '#EEF2F5', top: '#EAEEF1' };
  /* how much a lamp adds to red, green and blue: [without, with] for things and for floors, and the light from all sides */
  var EVENING = {
    warm: { box: [[0.79, 0.42], [0.8, 0.36], [0.84, 0.23]], floor: [[0.62, 0.61], [0.64, 0.52], [0.74, 0.37]], sky: '#F1F4FA', earth: '#5A6A80' },
    clear: { box: [[0.82, 0.42], [0.83, 0.41], [0.86, 0.33]], floor: [[0.7, 0.82], [0.72, 0.77], [0.79, 0.62]], sky: '#F4F8FC', earth: '#5E6F84' }
  };
  var NIGHT = { zoneA: 0.76, zoneB: 0.68, core: 0.8, led2: 0, leaf: 0.8, wood: 0.82, woodDark: 0.85, slat: 0.82, cab: 0.84 };

  /* a livery per organization type: signage, vehicles, uniforms of things (never of people), and a third color for small accents */
  OS.BRANDS = {
    insurance: ['#4E6F99', '#E2A07F', '#F0D9A8'], bank: ['#3D6A59', '#C7A461', '#8F6847'], hospital: ['#5BA59B', '#E2C9A0', '#F2A48E'], software: ['#7D77BE', '#D6DC7C', '#EFA08B'],
    lawfirm: ['#6B4F3D', '#B99A66', '#5A7566'], consulting: ['#4F7A8C', '#D6B580', '#C99F86'], manufacturer: ['#56738F', '#DB9E5C', '#8CC7B0'], retailer: ['#B97C64', '#8FAF97', '#E8C9A2'],
    logistics: ['#3F7D88', '#DDA252', '#A9D0C9'], carrental: ['#C28A45', '#55707C', '#93CFA0'], _sample: ['#5B7FA6', '#D9B56A', '#E2A07F']
  };

  function lum(h) { var c = OS.hexToRgb(h).map(function (v) { return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
  function contrast(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function blend(a, b, t) { var p = OS.hexToRgb(a), q = OS.hexToRgb(b); return '#' + [0, 1, 2].map(function (i) { var v = Math.round((p[i] + (q[i] - p[i]) * t) * 255); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  /* base moved toward another colour until the two differ by this contrast */
  function apart(base, to, ratio) { for (var t = 0.05; t < 1; t += 0.05) { var c = blend(base, to, t); if (contrast(base, c) >= ratio) return c; } return to; }
  function own2(b) { return b ? blend(b[0], '#2A2622', 0.45) : '#2A2622'; }      // the colour of the house, darkened
  OS.palette = function (theme, orgId) {
    var dark = theme === 'dark', name = dark ? 'dark' : 'light', p = Object.assign({}, OS.PALETTES[name], MORE[name]), b = OS.BRANDS[orgId], m = OS.MOODS[orgId], k, own;
    var air = m && m.air || 'warm'; if (dark && air === 'clear') Object.assign(p, CLEAR);
    if (m) {
      own = m.dark || {};
      for (k in m) if (typeof m[k] === 'string' && k !== 'air') p[k] = !dark ? m[k] : own[k] || (NIGHT[k] === 0 ? m[k] : NAVY[k] ? p[k] : night(m[k], NIGHT[k] || 0.8, WOOD[k] || /oak|chevron|slat/.test(m.finish[k])));
      if (!dark && m.light) Object.assign(p, m.light);
    }
    if (b) { p.brand = dark ? night(b[0], 0.94) : b[0]; p.brand2 = dark ? night(b[1], 0.94) : b[1]; p.brand3 = dark ? night(b[2] || b[1], 0.94) : b[2] || b[1]; }
    p.evening = EVENING[air];
    p.rugO = p.rug;                                                 // the same rug, round
    p.mat = blend(p.lock1, dark ? '#101C2C' : '#2C2F33', 0.3);      // the mat behind the entrance: the colour of the house, not a black hole
    if (!p.dado) p.dado = blend(p.wall, p.felt, 0.55);              // inner walls up to the shoulder
    // the names of the departments lie on the floor of the corridor: its own colour, moved far enough to be read
    p.supergraphic = dark ? apart(p.path || p.slab, '#F2F8FF', 3.4) : apart(p.path || p.slab, lum(p.path || p.slab) > 0.3 ? own2(b) : '#FFFFFF', 2.5);
    p.finish = Object.assign({ slab: 'concrete', path: 'concrete', zoneA: 'oak', zoneB: 'carpet', zoneC: 'terrazzo', concrete: 'concrete', core: 'plain', slat: 'slat', felt: 'plain', mat: 'carpet' }, m && m.finish);
    return p;
  };
})(typeof window !== 'undefined' ? window : globalThis);
