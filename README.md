# Committee Receipt

[Open Committee Receipt](https://coolcode.ca/committeereceipt/) · [CoolCode](https://coolcode.ca/)

Explore [60 selected questions](https://coolcode.ca/committeereceipt/exchanges/) or [search the subjects of 4,999 meetings](https://coolcode.ca/committeereceipt/hearings/). The summaries follow individual questions into testimony or written replies. The wider directory links to Parliament’s transcripts.

<!-- coolcode:guide -->
Start with the Information Commissioner’s example of a week of email, VIA Rail’s track ownership or Google’s answer about scam advertising. Follow related questions in the same hearing. For a wider search, open the transcript directory and try Canada Post. Select a committee bar to narrow the results, then open a subject at Parliament.
<!-- /coolcode:guide -->

## Collection and sources

The reviewed selection covers 60 questions in 22 hearings across six committees. It includes 13 matches to written replies, 46 spoken answers and one scoped search without a match. These examples cannot establish committee-wide response rates. Each exchange has its own permanent page with dates, links and caveats. The original hash links still open the interactive list.

On December 6, 2026 we added 39 exchanges from ten hearings, including the 2021 Industry hearings on broadband and the proposed Rogers–Shaw transaction. Other additions cover access requests, personalized pricing, Google advertising, service complaints, used goods, monetary policy, VIA Rail, ports and federal payroll. The table below describes the original 21 questions from Government Operations and Estimates.

The original nine questions from 2020 were reviewed November 19, 2026. Twelve additions were reviewed December 4, 2026. Each row carries its own review date. The collection date reflects the latest additions.

| Hearing | Records in this index |
| --- | --- |
| [March 12, meeting 5](https://www.ourcommons.ca/DocumentViewer/en/43-1/OGGO/meeting-5/evidence) | Legal costs of emergency tug procurement challenges, Phoenix pay pods |
| [May 8, meeting 10](https://www.ourcommons.ca/DocumentViewer/en/43-1/OGGO/meeting-10/evidence) | Central cost information on equipment for working at home |
| [May 11, meeting 11](https://www.ourcommons.ca/DocumentViewer/en/43-1/OGGO/meeting-11/evidence) | Paper tax returns, CERB eligibility estimate, CRA call-centre staffing |
| [May 29, meeting 15](https://www.ourcommons.ca/DocumentViewer/en/43-1/OGGO/meeting-15/evidence) | Commercial rent assistance, household debt, subnational fiscal sustainability |
| [November 14, 2022](https://www.ourcommons.ca/DocumentViewer/en/44-1/OGGO/meeting-38/evidence) | Shared Services staffing and language requirements |
| [February 13, 2023](https://www.ourcommons.ca/DocumentViewer/en/44-1/OGGO/meeting-52/evidence) | Procurement recommendations |
| [February 15, 2023](https://www.ourcommons.ca/DocumentViewer/en/44-1/OGGO/meeting-53/evidence) | Immigration IT headcounts and consulting costs |
| [June 21, 2023](https://www.ourcommons.ca/DocumentViewer/en/44-1/OGGO/meeting-75/evidence) | Guide for ministers |
| [February 22, 2024](https://www.ourcommons.ca/DocumentViewer/en/44-1/OGGO/meeting-105/evidence) | Early ArriveCAN budget |
| [October 23, 2025](https://www.ourcommons.ca/DocumentViewer/en/45-1/OGGO/meeting-10/evidence) | Canada Post parcels |
| [May 5, 2026](https://www.ourcommons.ca/DocumentViewer/en/45-1/OGGO/meeting-39/evidence) | Postal workforce and consulting contracts |
| [May 28, 2026](https://www.ourcommons.ca/DocumentViewer/en/45-1/OGGO/meeting-42/evidence) | Estimates, Old Age Security and World Cup costs |

Spoken entries link separately to the question and the witness’s answer in the same hearing. They make no inference about later correspondence. All outcomes describe what was provided on the selected subject. For example, a witness may give contextual figures while only explaining the specific issue raised. Figures reflect testimony and may include estimates. The written replies added in 2022–23 come from the [ArriveCAN](https://www.ourcommons.ca/committees/en/OGGO/StudyActivity?studyActivityId=11856151) and [McKinsey](https://www.ourcommons.ca/committees/en/OGGO/StudyActivity?studyActivityId=12007734) studies.

Every entry in [the source index](web/receipts.json) includes the member, organization, hearing date, transcript anchor, question paraphrase and measurement scope. Written answers include an exact PDF page and paragraph description. The question-to-reply interval uses calendar days from the hearing to the date on the covering letter or email. Undated answers have an unknown interval. A hearing date printed on a response is insufficient to date its transmission. The official 2020 indexes are the [supplementary estimates study](https://www.ourcommons.ca/committees/en/OGGO/StudyActivity?studyActivityId=10794043) and [pandemic response study](https://www.ourcommons.ca/committees/en/OGGO/StudyActivity?studyActivityId=10820909).

The CRA eligibility entry records a specific search of the CRA and employment department follow-ups for the May 11 hearing linked from the pandemic study. The CRA paper mentions two further undertakings without identifying them. This review could not associate either with the estimate. The review says nothing about private correspondence or materials outside the stated scope.

## Wider meeting directory

The December 6, 2026 snapshot indexes 4,999 dated meetings with English Evidence links. We checked 98 official session lists for 25 House committees across 43-1, 43-2, 44-1 and 45-1. Science and Research began in 44-1. The source links appear under Coverage in the directory. A meeting can have several subjects. The bars count each meeting once, including organizational meetings if they have a transcript. Committee names in the filter follow the latest session. Individual results retain the name on the session list. Search matches a phrase within one listed subject, date or code. The broader option matches words separately and includes committee names. It does not search the full spoken text. These links come from meeting lists. Only the selected summaries received an individual reading.

To refresh manually, run `python scripts/import_meetings.py /path/to/new-empty-cache YYYY-MM-DD` with the check date. This downloads the public meeting lists and replaces web/meetings.json after parsing and checking for missing meetings. Use a fresh cache for each review. Check committee names, dates and sample transcript links, update coverage text here and rerun tests. Review CODES and SESSIONS for new committees or sessions. The normal build runs offline, checks each summarized exchange against the directory and emits a sitemap, permanent pages and a transcript search page. No background schedule or user uploads are involved.

## Working with the records

Open a PDF at its cited page or save it for use in [Evidence Lab](https://coolcode.ca/evidencelab/). Search and filtering run in the browser. Opening a source takes you to Parliament or the federal publications catalogue. For a new match, verify both ends of the exchange, record what period any figure covers, add precise links and set the review date on each added or rechecked row.

Run `node --test tests/*.test.mjs`, `python3 -m unittest discover -s tests -v` and `python3 scripts/build.py`. Serve `dist/` from an HTTP server. Browser tests use the Python Playwright dependency listed under `tests/` and Chromium. Use `CHROMIUM_PATH` for a system installation. Main branch checks publish the tested output to GitHub Pages.
