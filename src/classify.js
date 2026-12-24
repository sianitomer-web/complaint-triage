// Decides if one complaint is urgent. The model makes the decision,
// this code guards both sides of it. Rules: SPEC.md, section 6.

export const MAX_LENGTH = 2000;
export const HUMAN_CHECK_REASON = "נדרשת בדיקה של אדם";

const HEBREW = /[\u05D0-\u05EA]/;

// Whatever goes wrong ends here, so a broken tool never hides a danger.
const humanCheck = () => ({ urgent: true, reason: HUMAN_CHECK_REASON, needsHumanCheck: true });

const isValid = (answer) =>
  typeof answer?.urgent === "boolean" && typeof answer.reason === "string" && HEBREW.test(answer.reason);

/**
 * @param text       the complaint
 * @param askModel   async (complaint) => { urgent, reason }
 * @param onFailure  receives the cause when the model fails, so a problem such
 *                   as a missing key is visible and not only "a human check"
 */
export async function classify(text, askModel, { onFailure = (e) => console.error(`Model failed: ${e.message}`) } = {}) {
  const complaint = (text ?? "").trim();
  if (complaint === "") throw new Error("The complaint is empty");
  if (complaint.length > MAX_LENGTH || !HEBREW.test(complaint)) return humanCheck();

  let answer;
  try {
    answer = await askModel(complaint);
  } catch (error) {
    onFailure(error);
    return humanCheck();
  }

  if (!isValid(answer)) return humanCheck();
  return { urgent: answer.urgent, reason: answer.reason.trim(), needsHumanCheck: false };
}
