"""Rebuild the separate hearing directory from official meeting lists.

Use a fresh cache directory per review. The offline site build never fetches.
"""
import argparse
from datetime import date
from html.parser import HTMLParser
import json
from pathlib import Path
import re
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
CODES = 'ACVA AGRI CHPC CIIT CIMM ENVI ETHI FAAE FEWO FINA FOPO HESA HUMA INAN INDU JUST LANG NDDN OGGO PACP PROC RNNR SECU SRSR TRAN'.split()
SESSIONS = ['43-1', '43-2', '44-1', '45-1']
BASE = 'https://www.ourcommons.ca'


def source(code, session):
    parl, part = session.split('-')
    return f'{BASE}/committees/en/{code}/Meetings?parl={parl}&session={part}'


class Listing(HTMLParser):
    def __init__(self):
        super().__init__()
        self.committee = ''
        self.day = ''
        self.reading = None
        self.rows = []
        self.topics = []

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = (a.get('class') or '').split()
        if tag == 'div':
            for cls in classes:
                if re.fullmatch('meeting-item-[0-9-]{10}', cls):
                    self.day = date.fromisoformat(cls[13:]).isoformat()
                    self.topics = []
                if cls in ('profile-title-secondary', 'studies-activities-item'):
                    self.reading, self.parts = cls, []
        if tag == 'a' and 'btn-meeting-evidence' in classes:
            match = re.fullmatch(r'(?:https:)?//www\.ourcommons\.ca/DocumentViewer/en/(\d+-\d+)/(\w+)/meeting-(\d+)/evidence', a['href'], re.I)
            if not match or not self.day:
                raise ValueError(f'Unexpected transcript {a}')
            session, code, number = match.groups()
            self.rows.append(dict(day=self.day, session=session, code=code, number=int(number), topics=self.topics.copy()))

    def handle_data(self, data):
        if self.reading:
            self.parts.append(data)

    def handle_endtag(self, tag):
        if tag == 'div' and self.reading:
            text = ' '.join(''.join(self.parts).split())
            if self.reading == 'profile-title-secondary':
                self.committee = text
            elif text and text not in self.topics:
                self.topics.append(text)
            self.reading = None


def collect(cache, checked):
    committees, meetings = {}, []
    for code in CODES:
        for session in SESSIONS:
            if code == 'SRSR' and session.startswith('43-'):
                continue  # Science and Research started in the 44th Parliament.
            path = cache / f'{code}{session}.html'
            if not path.exists():
                with urlopen(source(code, session), timeout=90) as r:
                    path.write_bytes(r.read())
            page = Listing()
            page.feed(path.read_text(encoding='utf-8-sig'))
            if not page.committee or not page.rows or any(r['session'] != session or r['code'] != code or r['day'] > checked for r in page.rows):
                raise ValueError(f'Check meeting list {path.name}, {page.committee}, {len(page.rows)} rows')
            committees.setdefault(code, {})[session] = page.committee
            meetings.extend(page.rows)
    meetings.sort(key=lambda r:r['day'], reverse=True)
    if len({(r['session'], r['code'], r['number']) for r in meetings}) != len(meetings):
        raise ValueError('Duplicate hearing')
    return dict(checked=checked, committees=committees, meetings=meetings)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('cache', type=Path)
    parser.add_argument('checked', type=date.fromisoformat)
    args = parser.parse_args()
    args.cache.mkdir(parents=True, exist_ok=True)
    data = collect(args.cache, args.checked.isoformat())
    out = ROOT / 'web' / 'meetings.json'
    if out.exists():
        key = lambda m: (m['session'],m['code'],m['number'])
        old = json.loads(out.read_text())
        if data['checked'] < old['checked'] or set(map(key,old['meetings'])) - set(map(key,data['meetings'])):
            raise ValueError('Earlier date or missing transcripts. Review the source before replacing the snapshot.')
    out.write_text(json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('},{"day":','},\n{"day":')+'\n')
    print(len(data['meetings']), 'transcripts')
