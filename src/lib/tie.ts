/** Ține „AI”, „€” și „lei” lipite de cuvântul dinainte, ca să nu rămână singure pe rândul următor. */
export const tie = (text: string) => text.replace(/ (?=(?:AI|€|lei)(?!\p{L}))/gu, " ");

/** Pentru replici: „v-ar”, „s-a”, „într-o” nu se rup la cratimă. */
export const tieTalk = (text: string) => tie(text).replace(/(?<=\p{L})-(?=\p{L})/gu, "\u2011");
