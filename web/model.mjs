export const statuses = {
  figure: "Figure supplied",
  unavailable: "Figure unavailable",
  explanation: "Explanation only",
  unlocated: "No public reply located",
};
export function elapsed(hearing, reply) {
  if (!reply || !hearing) return null;
  const days =
    (Date.parse(reply + "T00:00:00Z") - Date.parse(hearing + "T00:00:00Z")) /
    86400000;
  return Number.isInteger(days) && days >= 0 ? days : null;
}
function plain(s) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
export const kinds = {
  spoken: "In the hearing",
  written: "Written follow-up",
  missing: "No match located",
};
export const kind = (c) => c.spoken ? "spoken" : c.document ? "written" : "missing";
export const session = (c) => c.transcript.split("/en/")[1].split("/")[0];
export const hearingKey = (c) => session(c) + "/" + c.meeting;

export function filterCases(cases, query, status, meeting, year, source) {
  const words = plain(query).trim().split(/\s+/);
  return cases.filter((c) => {
    if (
      (status && status !== c.status) ||
      (meeting && hearingKey(c) !== meeting) ||
      (year && !c.hearing.startsWith(year)) ||
      (source && kind(c) !== source)
    )
      return false;
    const text = plain(
      [
        c.title,
        c.respondent,
        kinds[kind(c)],
        session(c),
        c.speaker,
        c.organization,
        c.question,
        c.answer,
        c.period,
        c.hearing,
        c.reply,
        statuses[c.status],
      ].join(" "),
    );
    return words.every((w) => text.includes(w));
  });
}
