type CardBlock = {
  _key?: string;
  children: { text: string; marks?: string[] }[];
  markDefs?: { _key: string; _type: string; href?: string }[];
};

export type CardText = string | CardBlock[];
export type CardKeyword = string | { text: CardText };

export function isCardPath(value: string) {
  return /^\/(?!\/)[^\s\\]*$|^#[\w-]+$/.test(value);
}

export function cardTextParts(value: CardText) {
  if (typeof value === "string" || !value) return value || "";
  return value.flatMap((block, index) => {
    const parts = block.children.map(({ text, marks }) => {
      const href = block.markDefs?.find(
        (def) => def._type === "link" && marks?.includes(def._key),
      )?.href;
      return href && isCardPath(href) ? { text, href } : { text };
    });
    if (index) parts.unshift({ text: "\n" });
    return parts;
  });
}

export function keywordText(value: CardKeyword) {
  return typeof value === "string" ? value : value.text;
}
