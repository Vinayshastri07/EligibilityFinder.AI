
import { centralSchemes } from "../src/data/schemes-central";
import {
  stateSchemes,
  nonGovernmentSchemes,
} from "../src/data/schemes-other";

const allSchemes = [
  ...centralSchemes,
  ...stateSchemes,
  ...nonGovernmentSchemes,
];

const ids = allSchemes.map((scheme) => scheme.id);
const uniqueIds = new Set(ids);

const statusCounts = allSchemes.reduce(
  (counts, scheme) => {
    counts[scheme.dataStatus] =
      (counts[scheme.dataStatus] ?? 0) + 1;

    return counts;
  },
  {} as Record<string, number>,
);

console.log("\n===== ELIGIBILITYFINDER SCHEME PREVIEW =====");

console.log("Central schemes:", centralSchemes.length);
console.log("State schemes:", stateSchemes.length);
console.log("Non-government schemes:", nonGovernmentSchemes.length);
console.log("Total schemes:", allSchemes.length);
console.log("Unique IDs:", uniqueIds.size);
console.log("Duplicate IDs:", ids.length - uniqueIds.size);

console.log("\nVerification status:");
console.table(statusCounts);

console.log("\nSample scheme names:");
allSchemes.slice(0, 5).forEach((scheme, index) => {
  console.log(`${index + 1}. ${scheme.name} (${scheme.dataStatus})`);
});

console.log("\n============================================");
