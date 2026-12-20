/**
 * A rough guess at the language of a text, only good enough to notice that a
 * page was not written in English. It counts very common words.
 */
const commonWords: Record<string, Set<string>> = {
  English: new Set("the and of to is in that it you for with are this be on not as or can from your have has which by an when if what will".split(" ")),
  French: new Set("le la les des du une un et est dans que qui pour sur pas vous avec ce cette sont au aux il elle par plus ne se ou mais".split(" ")),
  Spanish: new Set("el la los las de del que y en un una es por con para se no su al lo como más pero esta este son puedes hay o".split(" ")),
  German: new Set("der die das und ist in zu den mit von für nicht ein eine auf es sich dem des im du sie wird auch als oder wenn kann".split(" ")),
  Portuguese: new Set("o a os as de do da que e em um uma é por com para se não no na ao mais como mas você são ou".split(" ")),
  Italian: new Set("il lo la i gli le di del della che e in un una è per con non si al come più ma sono questo questa puoi o".split(" ")),
};

const MIN_WORDS = 40;

/** Name of the language when a text is clearly not English, otherwise undefined. */
export function otherLanguageOf(text: string): string | undefined {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  const latin = text.match(/\p{Script=Latin}/gu)?.length ?? 0;
  if (letters > MIN_WORDS * 4 && latin < letters / 2) return "a language that is not English";

  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  if (words.length < MIN_WORDS) return undefined;
  const scores = Object.entries(commonWords)
    .map(([name, common]) => ({ name, hits: words.filter((word) => common.has(word)).length }))
    .sort((a, b) => b.hits - a.hits);
  const english = scores.find(({ name }) => name === "English")!.hits;
  const [best] = scores;
  // A language course quotes other languages, so English only has to be present, not dominant.
  return best && best.name !== "English" && best.hits > english * 3 && best.hits > words.length * 0.12 ? best.name : undefined;
}
