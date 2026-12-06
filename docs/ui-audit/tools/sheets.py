import os, sys, json
S=sys.argv[1]
def sheet(name, title, rows, cols, note=''):
    h=['<!doctype html><meta charset=utf-8><style>body{margin:0;background:#fff;font:13px/1.3 "Space Mono",Menlo,monospace;color:#222}.sheet{display:inline-block;padding:16px}h1{font:600 16px "Space Grotesk",Helvetica,sans-serif;margin:0 0 4px}p{margin:0 0 10px;color:#666;max-width:900px}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:6px 8px;vertical-align:middle;text-align:left}th{background:#f4f4f4;font-weight:600}td.l{background:#fff}td.d{background:#121212}img{display:block;max-width:%dpx;height:auto}</style><div class=sheet>' % 520]
    h.append(f'<h1>{title}</h1>')
    if note: h.append(f'<p>{note}</p>')
    h.append('<table><tr><th></th>'+''.join(f'<th>{c[0]}</th>' for c in cols)+'</tr>')
    for label, key in rows:
        h.append(f'<tr><th>{label}</th>')
        for c in cols:
            f=c[1].format(k=key)
            cls='d' if 'dark' in f else 'l'
            p=os.path.join(S,f)
            h.append(f'<td class={cls}>'+(f'<img src="file://{p}" style="zoom:.5">' if os.path.exists(p) else '<i>–</i>')+'</td>')
        h.append('</tr>')
    h.append('</table></div>')
    open(os.path.join(S,'sheet-'+name+'.html'),'w').write(''.join(h))
icon=[('plot toolbar','plot-btn'),('plot toolbar active','plot-btn-active'),('plot play','play-btn'),('physics speed','speed-btn'),('draw','draw-btn'),('draw active','draw-btn-active'),('site theme toggle','theme-toggle'),('board tool (review)','board-btn'),('board tool active','board-btn-active'),('site .btn','site-btn'),('physics/sets button','phys-btn'),('physics pressed','phys-btn-pressed'),('physics tab','phys-tab'),('playground button','pg-btn'),('board mono','board-mono'),('site search','search'),('playground select','pg-select'),('board field','board-field'),('engine slider','slider')]
cols=[('hover · light','spec/hover-{k}--light.png'),('focus · light','spec/focus-{k}--light.png'),('hover · dark','spec/hover-{k}--dark.png'),('focus · dark','spec/focus-{k}--dark.png')]
sheet('states','Hover and keyboard focus, same element types side by side',icon,cols,'Each control focused with the keyboard (focus-visible) and hovered. Board CSS is from the review commit 50e8c3e, injected into a site page.')
ctx=[('plot toolbar','plot-toolbar'),('plot sliders','plot-sliders'),('physics buttons','physics-buttons'),('physics clock / time slider','physics-clock'),('sets buttons','sets-buttons'),('sets properties chips','sets-props'),('physics readouts','physics-readouts'),('sets readouts','sets-readouts'),('draw toolbar','draw-ui'),('board dock (main)','board-main-dock'),('playground bar','playground-bar')]
sheet('controls','Engine and site controls in context (main)',ctx,[('light','shots/{k}--light.png'),('dark','shots/{k}--dark.png')])
msg=[('plot/physics warnings','warnings'),('plot/physics error','error'),('circuit','circuit'),('difficulty tags in text','difficulty-tags'),('solution reveal','solution'),('site search','search'),('site search focused','search-focus'),('TOC','toc'),('nav','nav')]
sheet('messages','Messages, circuit and site elements (main)',msg,[('light','shots/{k}--light.png'),('dark','shots/{k}--dark.png')])
fo=[('plot toolbar focused','plot-focus'),('physics button focused','physics-focus'),('physics speed focused','speed-focus'),('physics tab focused','tab-focus')]
sheet('focus-context','Keyboard focus in context',fo,[('light','shots/{k}--light.png'),('dark','shots/{k}--dark.png')])
