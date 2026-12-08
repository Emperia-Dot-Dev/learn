const dateFormat = new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** Fixed locale and time zone, so the server and the browser print the same text. */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
