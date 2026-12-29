// Flag condiviso fuori dai componenti: una volta impostato a true (passando
// il cursore sulla TV della hero) resta tale per tutta la navigazione
// interna del sito (SPA, senza ricaricare la pagina), e torna a false solo
// quando il browser ricarica davvero la pagina da zero (il modulo viene
// rieseguito). Niente sessionStorage/localStorage: quelli sopravvivono
// anche al refresh, qui invece il refresh deve azzerarlo.
export const heroPref = { oldHero: false };
