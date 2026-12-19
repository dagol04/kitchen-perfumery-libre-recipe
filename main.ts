// Kitchen Perfumery: an original inspired-by Libre recipe.
// Deterministic: no network, no randomness, no clock. Writes /output/entry.txt.
import { mkdirSync, writeFileSync } from "node:fs";

type Ingredient = { name: string; grams: number };
type Layer = { title: string; items: Ingredient[] };

// One small 30 g bottle: 4.6 g of fragrance materials (about 15%)
// topped up with perfumer's alcohol. Every amount is a 0.1 g step,
// so a beginner can weigh it on an ordinary kitchen scale.
// Lavender appears in both the top and the heart, as in Libre's
// public note list; the two additions are weighed separately.
const layers: Layer[] = [
  {
    title: "TOP",
    items: [
      { name: "lavender essential oil", grams: 0.7 },
      { name: "mandarin essential oil", grams: 0.5 },
      { name: "blackcurrant fragrance oil", grams: 0.3 },
      { name: "petitgrain essential oil", grams: 0.3 },
    ],
  },
  {
    title: "HEART",
    items: [
      { name: "lavender essential oil", grams: 0.6 },
      { name: "orange blossom fragrance oil", grams: 0.6 },
      { name: "jasmine fragrance oil", grams: 0.4 },
    ],
  },
  {
    title: "BASE",
    items: [
      { name: "white musk fragrance oil", grams: 0.5 },
      { name: "vanilla fragrance oil", grams: 0.3 },
      { name: "cedarwood essential oil", grams: 0.3 },
      { name: "ambroxan (ambergris-type)", grams: 0.1 },
    ],
  },
];

const alcoholGrams = 25.4;
const bottleGrams = 30.0;

function formatGrams(grams: number): string {
  return `${grams.toFixed(1)}g`;
}

function layerLine(layer: Layer): string {
  const parts = layer.items.map(
    (item) => `${item.name} ${formatGrams(item.grams)}`,
  );
  return `${layer.title}: ${parts.join(", ")}.`;
}

function totalGrams(): number {
  let sum = alcoholGrams;
  for (const layer of layers) {
    for (const item of layer.items) sum += item.grams;
  }
  return Math.round(sum * 10) / 10;
}

function buildRecipe(): string {
  const lines: string[] = [
    "Kitchen Libre-inspired perfume (original, 30g bottle)",
    "Use a 0.1g kitchen scale; weigh skin-safe oils into a clean glass.",
    ...layers.map(layerLine),
    `Add perfumer's alcohol ${formatGrams(alcoholGrams)} (total ${formatGrams(totalGrams())}). ` +
      "Stir 1 minute, funnel into a 30ml spray bottle, cap tightly.",
    "Macerate 14 days in a dark cupboard, shaking gently daily; " +
      "then rest 2 days before the first spray.",
    "Patch test: dab a little on your inner elbow, wait 24 hours, " +
      "and do not use it if it itches or reddens.",
  ];
  return lines.join("\n") + "\n";
}

const recipe = buildRecipe();

// Self-checks: the gate wants 1-800 UTF-8 characters, and the
// formula must really add up to one 30 g bottle.
const charCount = [...recipe].length;
if (charCount < 1 || charCount > 800) {
  throw new Error(`entry.txt must be 1-800 characters, got ${charCount}`);
}
if (totalGrams() !== bottleGrams) {
  throw new Error(`formula totals ${totalGrams()}g, expected ${bottleGrams}g`);
}
for (const note of [
  "lavender", "mandarin", "blackcurrant", "petitgrain",
  "orange blossom", "jasmine", "musk", "vanilla", "cedar", "ambergris",
]) {
  if (!recipe.toLowerCase().includes(note)) {
    throw new Error(`missing note: ${note}`);
  }
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", recipe, "utf8");
console.log(`wrote /output/entry.txt (${charCount} characters)`);
