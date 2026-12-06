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
export const hearingKey = (c) => (committee(c) === "OGGO" ? "" : committee(c) + "/") + session(c) + "/" + c.meeting;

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
        committee(c),
        c.id.replaceAll("-", " "),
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

export const committee = c => c.transcript.split('/')[6];
export const evidence = r => 'https://www.ourcommons.ca/DocumentViewer/en/' +
  r.session + '/' + r.code + '/meeting-' + r.number + '/evidence';
export function terms(text) {
  return plain(text).replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
}
export function directoryRows(directory, cases) {
  const reviewed = new Map();
  for (const c of cases) {
    const key = c.transcript.split('#')[0];
    if (!reviewed.has(key)) reviewed.set(key,[]);
    reviewed.get(key).push(c);
  }
  return directory.meetings.map(r => {
    const name=directory.committees[r.code][r.session];
    const text=terms([r.day, r.code, name, r.session, ...r.topics].join(' ')).join(' ');
    const fields=[r.day, r.code, r.session, ...r.topics].map(t=>terms(t).join(' '));
    return {...r,name,text,fields,answers:reviewed.get(evidence(r)) ?? []};
  });
}
export function findMeetings(rows,query,year,code,reviewed,broad=false) {
  const words=terms(query), phrase=words.join(' '), counts=new Map(), matches=[];
  for(const row of rows) {
    if(!row.day.startsWith(year) || (reviewed && !row.answers.length) ||
      !(broad ? words.every(w=>row.text.includes(w)) : row.fields.some(f=>f.includes(phrase))))continue;
    counts.set(row.code,(counts.get(row.code)||0)+1);
    if(!code || row.code===code)matches.push(row);
  }
  return {counts,matches};
}
