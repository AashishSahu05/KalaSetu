export type KhakaSymmetryType =
  | "jangla-repeat"
  | "medallion-sym"
  | "paisley-buti"
  | "jaali-lattice"
  | "floral-vine";

export interface KhakaSpecInput {
  title: string;
  craftTradition: string;
  district: string;
  motifTheme: string;
  symmetryType: KhakaSymmetryType;
  repeatInches: number;
  primaryColor?: string;
  accentColor?: string;
}

export interface KhakaGeneratedOutput {
  svgBlueprint: string;
  loomOrToolSpec: string;
  stitchOrPickGuidance: string;
  estimatedSamplingHours: number;
}

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

function safeColor(color: string | undefined, fallback: string): string {
  if (color && HEX_COLOR_RE.test(color.trim())) {
    return color.trim();
  }
  return fallback;
}

function escapeXml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

const CRAFT_TOOL_SPECS: Record<
  string,
  { loomOrToolSpec: string; stitchOrPickGuidance: string; baseHours: number }
> = {
  "Banarasi Silk & Zari Brocade": {
    loomOrToolSpec:
      "Pit-loom jacquard punch card graph (naqsha); 2-ply mulberry degummed warp + tested silver-gold zari weft",
    stitchOrPickGuidance: "Kadhua / Cutwork pick density: 72–88 picks per inch across repeat field",
    baseHours: 14,
  },
  "Lucknowi Chikankari Embroidery": {
    loomOrToolSpec:
      "Carved sheesham wooden chhapa block (neel + safeda washable paste) for muslin/georgette khaka stamping",
    stitchOrPickGuidance: "Bakhiya shadow-work outline, Phanda knotted filler & Jaali net puncture",
    baseHours: 10,
  },
  "Moradabad Engraved Brassware": {
    loomOrToolSpec:
      "Pitch-bowl (laakh) seating + tempered steel kalam chisel tracing on turned 70/30 sheet brass",
    stitchOrPickGuidance: "Bidri/Chikan nakshi relief chasing at 1.2 mm line spacing with black lac infill",
    baseHours: 9,
  },
  "Bhadohi Hand-Knotted Carpets": {
    loomOrToolSpec:
      "Point-paper taleem notation mapped on vertical iron loom; 9/16–12/60 Persian asymmetrical knot grid",
    stitchOrPickGuidance: "New Zealand / Bikaner wool pile sheared to 9 mm with silk highlight outline",
    baseHours: 18,
  },
  "Khurja Glazed Pottery": {
    loomOrToolSpec:
      "Slip-cast biscuit ware wheel alignment + oxide brush transfer stencil prior to lead-free clear glaze",
    stitchOrPickGuidance: "Cobalt/copper oxide underglaze firing cone 04–06 at 1060°C",
    baseHours: 7,
  },
  "Saharanpur Wood Carving": {
    loomOrToolSpec:
      "Seasoned sheesham / teak panel carbon pounce transfer for shallow relief gouge & fret-saw jaali",
    stitchOrPickGuidance: "2.5 mm chamfered vine undercutting with natural linseed oil finish",
    baseHours: 11,
  },
};

function renderTileMotif(
  symmetryType: KhakaSymmetryType,
  cx: number,
  cy: number,
  primary: string,
  accent: string
): string {
  switch (symmetryType) {
    case "medallion-sym":
      return `
        <g transform="translate(${cx},${cy})">
          <circle r="34" fill="none" stroke="${primary}" stroke-width="1.6" />
          <circle r="24" fill="none" stroke="${accent}" stroke-width="1.4" stroke-dasharray="3 2" />
          <polygon points="0,-30 8,-8 30,0 8,8 0,30 -8,8 -30,0 -8,-8" fill="${accent}" fill-opacity="0.18" stroke="${primary}" stroke-width="1.2" />
          <circle r="6" fill="${primary}" />
        </g>`;
    case "paisley-buti":
      return `
        <g transform="translate(${cx},${cy})">
          <path d="M0,-22 C14,-20 20,-4 10,12 C2,24 -12,20 -14,8 C-16,-6 -6,-14 0,-22 Z" fill="${accent}" fill-opacity="0.2" stroke="${primary}" stroke-width="1.5" />
          <path d="M-2,-12 C6,-10 9,0 4,8 C0,14 -7,12 -7,5" fill="none" stroke="${primary}" stroke-width="1.1" />
          <circle cx="0" cy="-2" r="2.8" fill="${accent}" />
        </g>`;
    case "jaali-lattice":
      return `
        <g transform="translate(${cx},${cy})">
          <rect x="-26" y="-26" width="52" height="52" fill="none" stroke="${primary}" stroke-width="1.3" />
          <polygon points="0,-26 26,0 0,26 -26,0" fill="${accent}" fill-opacity="0.16" stroke="${accent}" stroke-width="1.3" />
          <circle r="9" fill="none" stroke="${primary}" stroke-width="1.2" />
          <circle r="3" fill="${primary}" />
        </g>`;
    case "floral-vine":
      return `
        <g transform="translate(${cx},${cy})">
          <path d="M-26,18 C-12,-10 12,10 26,-18" fill="none" stroke="${primary}" stroke-width="1.5" />
          <ellipse cx="-10" cy="-2" rx="7" ry="4" transform="rotate(-35 -10 -2)" fill="${accent}" fill-opacity="0.25" stroke="${primary}" stroke-width="1.1" />
          <ellipse cx="10" cy="2" rx="7" ry="4" transform="rotate(-35 10 2)" fill="${accent}" fill-opacity="0.25" stroke="${primary}" stroke-width="1.1" />
          <circle cx="0" cy="0" r="4" fill="${accent}" stroke="${primary}" stroke-width="1" />
        </g>`;
    case "jangla-repeat":
    default:
      return `
        <g transform="translate(${cx},${cy})">
          <path d="M-28,0 Q-14,-24 0,0 Q14,24 28,0" fill="none" stroke="${primary}" stroke-width="1.4" />
          <path d="M0,-24 L6,-8 L22,0 L6,8 L0,24 L-6,8 L-22,0 L-6,-8 Z" fill="${accent}" fill-opacity="0.22" stroke="${primary}" stroke-width="1.1" />
          <circle r="3.5" fill="${primary}" />
        </g>`;
  }
}

export function generateKhakaBlueprint(input: KhakaSpecInput): KhakaGeneratedOutput {
  const primary = safeColor(input.primaryColor, "#163D30");
  const accent = safeColor(input.accentColor, "#C59B45");
  const spec = CRAFT_TOOL_SPECS[input.craftTradition] || {
    loomOrToolSpec:
      "Traditional craft repeat graph sheet (naqsha / chhapa pounce) calibrated for workshop tooling",
    stitchOrPickGuidance: "Maintain uniform repeat spacing and edge registration checkpoints",
    baseHours: 10,
  };

  const repeat = Math.min(12, Math.max(1.5, Number(input.repeatInches) || 4));
  const cols = repeat <= 3 ? 4 : repeat <= 5 ? 3 : 2;
  const rows = repeat <= 3 ? 3 : 2;

  const gridLines: string[] = [];
  for (let x = 40; x <= 460; x += 20) {
    gridLines.push(
      `<line x1="${x}" y1="44" x2="${x}" y2="296" stroke="#D5C8AA" stroke-width="${x % 60 === 40 ? "0.9" : "0.4"}" />`
    );
  }
  for (let y = 44; y <= 296; y += 20) {
    gridLines.push(
      `<line x1="40" y1="${y}" x2="460" y2="${y}" stroke="#D5C8AA" stroke-width="${y % 60 === 44 ? "0.9" : "0.4"}" />`
    );
  }

  const motifs: string[] = [];
  const fieldWidth = 380;
  const fieldHeight = 216;
  const startX = 60;
  const startY = 62;

  if (input.symmetryType === "medallion-sym") {
    motifs.push(renderTileMotif("medallion-sym", 250, 170, primary, accent));
    motifs.push(renderTileMotif("paisley-buti", 105, 92, primary, accent));
    motifs.push(renderTileMotif("paisley-buti", 395, 92, primary, accent));
    motifs.push(renderTileMotif("paisley-buti", 105, 248, primary, accent));
    motifs.push(renderTileMotif("paisley-buti", 395, 248, primary, accent));
  } else {
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = Math.round(startX + ((c + 0.5) * fieldWidth) / cols);
        const cy = Math.round(startY + ((r + 0.5) * fieldHeight) / rows);
        motifs.push(renderTileMotif(input.symmetryType, cx, cy, primary, accent));
      }
    }
  }

  const borderRepeatDots: string[] = [];
  for (let bx = 56; bx <= 444; bx += 28) {
    borderRepeatDots.push(
      `<circle cx="${bx}" cy="34" r="3.5" fill="${accent}" stroke="${primary}" stroke-width="0.9" />`
    );
    borderRepeatDots.push(
      `<circle cx="${bx}" cy="306" r="3.5" fill="${accent}" stroke="${primary}" stroke-width="0.9" />`
    );
  }

  const titleText = escapeXml(input.title.slice(0, 48));
  const craftText = escapeXml(`${input.craftTradition} · ${input.district}`);
  const motifLabel = escapeXml(input.motifTheme.slice(0, 46));

  const svgBlueprint = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 500 360" width="500" height="360">
  <rect width="500" height="360" rx="12" fill="#FAF7EF" />
  <rect x="14" y="14" width="472" height="332" rx="8" fill="#FFFDF8" stroke="${primary}" stroke-width="1.5" />
  <rect x="34" y="26" width="432" height="288" fill="none" stroke="${accent}" stroke-width="1.2" />
  ${gridLines.join("\n  ")}
  ${borderRepeatDots.join("\n  ")}
  <rect x="44" y="48" width="412" height="244" fill="none" stroke="${primary}" stroke-width="1.1" stroke-dasharray="6 3" />
  ${motifs.join("\n  ")}
  <line x1="60" y1="324" x2="180" y2="324" stroke="${primary}" stroke-width="1.5" />
  <line x1="60" y1="319" x2="60" y2="329" stroke="${primary}" stroke-width="1.5" />
  <line x1="180" y1="319" x2="180" y2="329" stroke="${primary}" stroke-width="1.5" />
  <text x="190" y="328" font-family="Georgia, serif" font-size="10" fill="${primary}">Repeat: ${repeat}&quot; | ${titleText}</text>
  <text x="44" y="21" font-family="sans-serif" font-size="9.5" font-weight="bold" fill="${primary}">${craftText}</text>
  <text x="456" y="21" text-anchor="end" font-family="sans-serif" font-size="9" fill="#52615B">${motifLabel}</text>
</svg>`;

  const estimatedSamplingHours = Math.max(
    4,
    Math.round(spec.baseHours * (repeat <= 3 ? 1.2 : repeat >= 6 ? 0.85 : 1))
  );

  return {
    svgBlueprint,
    loomOrToolSpec: spec.loomOrToolSpec,
    stitchOrPickGuidance: spec.stitchOrPickGuidance,
    estimatedSamplingHours,
  };
}
