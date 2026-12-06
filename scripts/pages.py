"""Readable, permanent pages for the selected exchanges and a larger transcript finder."""
from datetime import date
from html import escape as e
import json
import re

BASE='https://coolcode.ca/committeereceipt/'
HOUSE='https://www.ourcommons.ca'
LABELS=dict(figure='Figure supplied',explanation='Explanation only',unavailable='Figure unavailable',unlocated='No public reply located')


def link(title,url):
    return f'<a href="{e(url)}">{e(title)}</a>'


def page(root,path,title,summary,body,script=''):
    prefix='../'*path.count('/')
    folder=root/path
    folder.mkdir(parents=True,exist_ok=True)
    js=f'<script type="module" src="{prefix}{script}"></script>' if script else ''
    (folder/'index.html').write_text(f'''<!doctype html>
<html lang="en-CA"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{e(title)} · Committee Receipt</title><meta name="description" content="{e(summary)}">
<link rel="canonical" href="{BASE+path}"><link rel="stylesheet" href="{prefix}style.css">
<script defer src="/assets/tool-metrics.js" referrerpolicy="no-referrer"></script>{js}</head>
<body data-tool="committeereceipt"><header><nav><a href="{prefix}">← Committee Receipt</a>
<a href="{prefix}exchanges/">Reviewed answers</a><a href="{prefix}hearings/">Find a transcript</a></nav></header>
<main class="sub"><h1>{e(title)}</h1><p>{e(summary)}</p>{body}</main>
<footer><a href="{prefix}">Search the exchanges</a><a href="https://coolcode.ca/">CoolCode</a>
<a href="https://github.com/jsdyer/committeereceipt">Sources and methods</a></footer></body></html>''',encoding='utf-8')


def publish(root):
    data=json.loads((root/'receipts.json').read_text())
    directory=json.loads((root/'meetings.json').read_text())
    names=directory['committees']
    meetings={(r['session'],r['code'],r['number']):r for r in directory['meetings']}
    cases=sorted(data['cases'],key=lambda c:c['hearing'],reverse=True)
    ids=set()
    paths=['','exchanges/','hearings/']
    groups={}
    for c in cases:
        slug=c['id']
        if not re.fullmatch('[a-z0-9-]+',slug) or slug in ids:
            raise ValueError('Invalid or duplicate exchange')
        ids.add(slug)
        match=re.fullmatch(HOUSE+r'/DocumentViewer/en/([0-9-]+)/([A-Z]+)/meeting-(\d+)/evidence#Int-\d+',c['transcript'])
        session,code,number=match.groups()
        meeting=meetings[(session,code,int(number))]
        if c['hearing']!=meeting['day'] or int(number)!=c['meeting']:
            raise ValueError('Hearing mismatch '+slug)
        group=names[code][session]+' ('+code+')'
        groups.setdefault(group,[]).append(f'<li>{link(c["title"],slug+"/")} · {c["hearing"]}</li>')
        path='exchanges/'+slug+'/'
        paths.append(path)
        spoken=c.get('spoken')
        answer='Answer in the hearing' if spoken else 'Written follow-up' if c['document'] else 'Search for a reply'
        speaker=e(c.get('respondent',''))
        if speaker: speaker+=' · '
        links=[link('MP’s question in the transcript',c['transcript'])]
        if spoken: links.append(link('Witness’s answer in the transcript',spoken))
        if c['document']:links.append(link(f'Written reply on PDF page {c["page"]}',c['document']))
        links.extend(link(x['label'],x['url']) for x in c['extra'])
        if c['reply']:
            days=(date.fromisoformat(c['reply'])-date.fromisoformat(c['hearing'])).days
            answer+=f' · dated {c["reply"]}, {days} days later'
        elif c['document']:answer+=' · reply date unknown'
        related=''.join(f'<li>{link(o["title"],"../"+o["id"]+"/")}</li>' for o in cases if o!=c and o['transcript'].split('#')[0]==c['transcript'].split('#')[0])
        if related:related='<h2>More from this hearing</h2><ul>'+related+'</ul>'
        body=f'''<article><p class="status">{LABELS[c['status']]}</p><h2>{answer}</h2>
        <p>{speaker}{e(c['organization'])}</p><p>{e(c['answer'])}</p><h3>What this covers</h3><p>{e(c['period'])}</p>
        <h3>Check the original wording</h3><p>{e(c['speaker'])} asked this question on {c['hearing']} at {e(group)}, meeting {number} of session {session}.</p>
        <ul><li>{'</li><li>'.join(links)}</li></ul><p class="meta">{e(c['locator'])} CoolCode summarized the exchange and checked the sources on {c['reviewed']}.</p></article>
        <p><a href="../../#{slug}">Open in the interactive list</a> · <a href="../../hearings/?committee={code}">Browse more {code} transcripts</a></p>{related}'''
        page(root,path,c['title'],c['question'],body)
    n=len(meetings)
    if n!=len(directory['meetings']):raise ValueError('Duplicate meeting')
    page(root,'exchanges/','Questions MPs put to witnesses',f'{len(cases)} selected exchanges. Each summary links to the question and the public material we checked for an answer.',
         ''.join('<h2>'+e(k)+'</h2><ul>'+''.join(groups[k])+'</ul>' for k in sorted(groups)))
    summary=f'Search the listed subjects of {n:,} meetings across {len(names)} House of Commons committees. Open a transcript at Parliament to read what people said. Where we reviewed questions, you can also go straight to our summaries.'
    body=(root/'finder.html').read_text()
    (root/'finder.html').unlink()
    dates=sorted(r['day'] for r in meetings.values())
    body=body.replace('@dates@',f'{dates[0]} to {dates[-1]} · Lists checked {directory["checked"]}')
    body=body.replace('@sources@',''.join(f'<li>{e(s)} · '+', '.join(link(code,f'{HOUSE}/committees/en/{code}/Meetings?parl={s.split("-")[0]}&session={s.split("-")[1]}') for code in names if s in names[code])+'</li>' for s in sorted({r['session'] for r in meetings.values()},reverse=True)))
    page(root,'hearings/','Find a committee transcript',summary,body,'finder.mjs')
    index=root/'index.html'
    index.write_text(index.read_text().replace('@count@',f'{len(cases)}').replace('@total@',f'{n:,}').replace('@committees@',str(len(names))))
    (root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'<url><loc>{BASE+p}</loc></url>\n' for p in paths)+'</urlset>\n')
