// Classify one complaint by hand: npm run classify -- "text of the complaint"
import { classify } from "./classify.js";
import { createModel, loadInstructions } from "./model.js";

try {
  const askModel = createModel({ instructions: loadInstructions("v1") });
  console.log(JSON.stringify(await classify(process.argv[2], askModel), null, 2));
} catch (error) {
  console.error(`Error: ${error.message}`);
  process.exitCode = 1;
}
