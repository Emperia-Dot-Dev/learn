const RIGHT_TO_LEFT = /[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}\p{Script=Thaana}]/u;

/** Names that end in symbols, which would move to the wrong side in right-to-left text. */
const SYMBOL_NAME = /([A-Za-z][A-Za-z\d]*[+#]+)/;

/**
 * A title or short text that keeps its own order on any page. The direction
 * comes from its letters, so that "C++" never turns into "++C" in Arabic.
 */
export function Isolated({ children }: { children: string }) {
  if (!RIGHT_TO_LEFT.test(children)) return <bdi dir="ltr">{children}</bdi>;
  return (
    <bdi dir="rtl">
      {children.split(SYMBOL_NAME).map((part, index) =>
        index % 2 === 1 ? (
          <bdi key={index} dir="ltr">
            {part}
          </bdi>
        ) : (
          part
        ),
      )}
    </bdi>
  );
}

/** The same for places that only take text, such as `<option>`: invisible isolation characters. */
export const isolatedText = (text: string) => (RIGHT_TO_LEFT.test(text) ? text : `\u2066${text}\u2069`);
