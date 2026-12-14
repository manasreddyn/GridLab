export function score(
  q: { type: string; answer: string; marks: number },
  response: string,
) {
  const value = response.trim();
  if (!value) return 0;
  const correct =
    q.type === "NAT"
      ? /^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(value) &&
        Number(value) === Number(q.answer)
      : value.split("").sort().join("") === q.answer;
  return correct ? q.marks : q.type === "MCQ" ? -q.marks / 3 : 0;
}
