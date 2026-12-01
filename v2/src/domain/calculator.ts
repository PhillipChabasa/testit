/** Evaluate basic arithmetic without executing code from the input. */
export function calculate(input: string): number {
  const text = input.replace(/\s+/g, "").replace(/×/g, "*").replace(/÷/g, "/");
  if (!text || text.length > 200 || /[^0-9.+\-*/()]/.test(text)) throw Error("Enter a valid calculation.");
  let i = 0;
  function factor(): number {
    if (text[i] === "+") { i++; return factor(); }
    if (text[i] === "-") { i++; return -factor(); }
    if (text[i] === "(") { i++; const n = expression(); if (text[i++] !== ")") throw Error("Check your brackets."); return n; }
    const m = text.slice(i).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
    if (!m) throw Error("Enter a valid calculation.");
    i += m[0].length; return Number(m[0]);
  }
  function term(): number { let n = factor(); while (text[i] === "*" || text[i] === "/") { const op = text[i++], r = factor(); n = op === "*" ? n * r : n / r; } return n; }
  function expression(): number { let n = term(); while (text[i] === "+" || text[i] === "-") { const op = text[i++], r = term(); n = op === "+" ? n + r : n - r; } return n; }
  const result = expression();
  if (i !== text.length || !Number.isFinite(result)) throw Error("Calculation is invalid or undefined.");
  return Number(result.toPrecision(12));
}
