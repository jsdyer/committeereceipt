import { elapsed, filterCases, statuses, kinds, kind, session, hearingKey, committee } from "./model.mjs";
const $ = (id) => document.getElementById(id);
const make = (tag, text, cls) => {
  const n = document.createElement(tag);
  if (text !== undefined) n.textContent = text;
  if (cls) n.className = cls;
  return n;
};
const link = (label, href) => {
  const a = make("a", label);
  a.href = href;
  return a;
};
const pretty = (s) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(s + "T00:00:00Z"));
let data,
  selected = location.hash.slice(1);
let filtered = [];
const names={OGGO:"Government Operations and Estimates", ETHI:"Access to Information, Privacy and Ethics", INDU:"Industry", PACP:"Public Accounts", FINA:"Finance", TRAN:"Transport, Infrastructure and Communities"};
function drawReceipt(c) {
  const out = $("receipt");
  out.replaceChildren();
  if (!c) {
    out.append(
      make("h2", "No matching exchange"),
      make(
        "p",
        "Try a shorter search or choose a different hearing or outcome.",
      ),
    );
    return;
  }
  const status = make("p", kinds[kind(c)] + " · " + statuses[c.status], "status " + c.status);
  const head = make("div", undefined, "detail-head");
  head.append(status, link("Permanent page ↗", "./exchanges/" + c.id + "/"));
  const days = elapsed(c.hearing, c.reply);
  const dates = make("dl", undefined, "dates");
  for (const [k, v] of c.spoken ? [["Hearing", pretty(c.hearing)], ["Answered by", c.respondent], ["Source", "Oral testimony"]] : [
    ["Question asked", pretty(c.hearing)],
    [
      "Reply dated",
      c.reply ? pretty(c.reply) : c.document ? "Date unstated" : "No match",
    ],
    ["Elapsed", days === null ? "Unknown" : days + " days"],
  ]) {
    const d = make("div");
    d.append(make("dt", k), make("dd", v));
    dates.append(d);
  }
  out.append(
    head,
    make("h2", c.title),
    make("p", "Asked by " + c.speaker + " · " + c.organization, "byline"),
    make("p", names[committee(c)] + " (" + committee(c) + ") · Parliament and session " + session(c) + " · Meeting " + c.meeting, "meta"),
    dates,
    make("h3", "Question"),
    make("p", c.question),
    make(
      "h3",
      c.spoken ? "Answer in the hearing" : c.status === "unlocated" ? "Public record reviewed" : "Written follow-up",
    ),
    make("p", c.answer),
    make("h3", "Period covered"),
    make("p", c.period),
  );
  const source = make("div", undefined, "documents");
  source.append(
    make("h3", "Read the record"),
    link("MP’s question · transcript", c.transcript),
  );
  if (c.spoken) source.append(link("Witness’s answer · transcript", c.spoken));
  if (c.document)
    source.append(link("Written reply · PDF p. " + c.page, c.document));
  for (const more of c.extra) source.append(link(more.label, more.url));
  source.append(make("p", c.locator + " Reviewed " + pretty(c.reviewed) + ".", "meta"));
  out.append(source);
  const related=data.cases.filter(other=>other.id!==c.id && hearingKey(other)===hearingKey(c));
  if(related.length){
    out.append(make("h3","More from this hearing"));
    const list=make("ul");
    for(const row of related){
      const li=make("li");li.append(link(row.title,"#"+row.id));list.append(li);
    }
    out.append(list);
  }
  out.append(link("Find more "+committee(c)+" transcripts","./hearings/?committee="+committee(c)));
}
function draw() {
  filtered = filterCases(
    data.cases.filter(c=>!$("committee").value || committee(c)===$("committee").value),
    $("search").value,
    $("outcome").value,
    $("meeting").value,
    $("year").value,
    $("kind").value,
  );
  if (!filtered.some((c) => c.id === selected))
    selected = filtered[0]?.id || "";
  $("count").textContent =
    filtered.length + " " + (filtered.length === 1 ? "exchange" : "exchanges");
  $("surprise").disabled=filtered.length<2;
  const list = $("records");
  list.replaceChildren();
  for (const c of filtered) {
    const a = link("", "#" + c.id);
    a.className = "record";
    if (c.id === selected) a.setAttribute("aria-current", "true");
    a.append(
      make("span", kinds[kind(c)] + " · " + statuses[c.status], "small " + c.status),
      make("strong", c.title),
      make("span", c.speaker + " · " + pretty(c.hearing), "brief"),
    );
    a.onclick = (e) => {
      if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey) return;
      e.preventDefault();
      selected = c.id;
      history.replaceState(null, "", "#" + c.id);
      draw();
      if (matchMedia("(max-width:760px)").matches)
        focusReceipt();
      else $("records").querySelector("[aria-current]").focus();
    };
    list.append(a);
  }
  drawReceipt(filtered.find((c) => c.id === selected));
}
function focusReceipt() {
  $("receipt").focus({ preventScroll: true });
  $("receipt").scrollIntoView({ block: "start" });
}
function hearings() {
  const select = $("meeting");
  const previous = select.value;
  select.length = 1;
  const seen = new Set();
  for (const c of data.cases) {
    const key = hearingKey(c);
    if (($("committee").value && committee(c)!==$("committee").value) || seen.has(key) || !c.hearing.startsWith($("year").value)) continue;
    seen.add(key);
    select.append(new Option(committee(c)+" · "+pretty(c.hearing) + " · No. " + c.meeting, key));
  }
  select.value = seen.has(previous) ? previous : "";
}
function reset(id = "") {
  for (const key of ["search", "year", "outcome", "kind", "committee", "meeting"]) $(key).value = "";
  selected = id;
  hearings();
  draw();
}
function followLink() {
  const id = location.hash.slice(1);
  if (!data?.cases.some((c) => c.id === id)) return;
  reset(id);
  $("records").querySelector("[aria-current]")?.scrollIntoView({ block: "nearest" });
  focusReceipt();
}
window.addEventListener("hashchange", followLink);
try {
  const response = await fetch("./receipts.json");
  if (!response.ok) throw Error();
  data = await response.json();
  data.cases.sort((a,b) => b.hearing.localeCompare(a.hearing));
  const years = [...new Set(data.cases.map(c => c.hearing.slice(0,4)))];
  const codes=[...new Set(data.cases.map(committee))].sort();
  $("coverage").textContent = "We selected individual questions from "+new Set(data.cases.map(hearingKey)).size+
    " hearings across "+codes.length+" committees, "+years.at(-1)+"–"+years[0]+". Each entry links to the evidence we checked.";
  for(const code of codes)$("committee").add(new Option(code+" · "+names[code],code));
  for (const y of years) $("year").append(new Option(y, y));
  for (const [k, v] of Object.entries(statuses)) $("outcome").append(new Option(v, k));
  for (const [k, v] of Object.entries(kinds)) {
    const n = data.cases.filter(c => kind(c) === k).length;
    $("kind").append(new Option(v + " (" + n + ")", k));
  }
  function changed() {
    selected = "";
    if (location.hash) history.replaceState(null, "", location.pathname + location.search);
    draw();
    $("records").scrollTop = 0;
  }
  $("search").oninput = changed;
  $("outcome").onchange = $("meeting").onchange = $("kind").onchange = changed;
  $("committee").onchange = $("year").onchange = () => { hearings(); changed(); };
  $("surprise").onclick=()=>{
    const others=filtered.filter(c=>c.id!==selected);
    if(!others.length)return;
    selected=others[Math.floor(Math.random()*others.length)].id;
    history.replaceState(null,"","#"+selected);
    draw();$("records").querySelector("[aria-current]")?.scrollIntoView({block:"nearest"});focusReceipt();
  };
  $("reset").onclick = () => {
    reset();
    changed();
    $("search").focus();
  };
  for (const a of document.querySelectorAll(".examples a")) {
    a.onclick = () => { if (location.hash === a.hash) followLink(); };
  }
  hearings();
  draw();
  if (location.hash) followLink();
} catch {
  $("coverage").textContent =
    "The records could not load. Please reload the page.";
}
