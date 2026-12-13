import { basics } from "./topics/basics.ts";
import { mining } from "./topics/mining.ts";
import { money } from "./topics/money.ts";
import { technology } from "./topics/technology.ts";
import { privacy } from "./topics/privacy.ts";
import { payments } from "./topics/payments.ts";
import { history } from "./topics/history.ts";
import { using } from "./topics/using.ts";
import type { Topic } from "./types";

export { categories } from "./categories.ts";
export { relationships } from "./relationships.ts";
export { quizzes } from "./quizzes.ts";
export { predictions } from "./predictions.ts";
export { glossary } from "./glossary.ts";

export const allTopics: Topic[] = [
  ...basics,
  ...using,
  ...mining,
  ...money,
  ...technology,
  ...privacy,
  ...payments,
  ...history,
];
