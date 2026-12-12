/** Splits text into search terms. Keeps `C++` and `C#` apart from `C`, and folds accents. */
export const tokenize = (text: string): string[] =>
  text
    .normalize("NFKD")
    .replace(/(\p{Script=Latin})\p{M}+/gu, "$1")
    .toLowerCase()
    .match(/[\p{L}\p{N}\p{M}]+[+#]*/gu) ?? [];
