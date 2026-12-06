import os, sys
S=sys.argv[1]
def sheet(name, title, rows, cols, note='', maxw=520):
    h=['<!doctype html><meta charset=utf-8><style>body{margin:0;background:#fff;font:13px/1.3 "Space Mono",Menlo,monospace;color:#222}.sheet{display:inline-block;padding:16px}h1{font:600 16px "Space Grotesk",Helvetica,sans-serif;margin:0 0 4px}p{margin:0 0 10px;color:#666;max-width:900px}table{border-collapse:collapse}td,th{border:1px solid #ddd;padding:6px 8px;vertical-align:middle;text-align:left}th{background:#f4f4f4;font-weight:600}td.l{background:#fff}td.d{background:#121212}img{display:block;max-width:%dpx;height:auto}</style><div class=sheet>' % maxw]
    h.append(f'<h1>{title}</h1>'+(f'<p>{note}</p>' if note else ''))
    h.append('<table><tr><th></th>'+''.join(f'<th>{c[0]}</th>' for c in cols)+'</tr>')
    for label,key in rows:
        h.append(f'<tr><th>{label}</th>')
        for c in cols:
            f=c[1].format(k=key); p=os.path.join(S,f)
            h.append(f'<td class={"d" if "dark" in f else "l"}>'+(f'<img src="file://{p}" style="zoom:.5">' if os.path.exists(p) else '<i>–</i>')+'</td>')
        h.append('</tr>')
    h.append('</table></div>')
    open(os.path.join(S,'sheet-'+name+'.html'),'w').write(''.join(h))
rows=[('plot toolbar','plot-btn'),('plot toolbar active','plot-btn-active'),('plot play','play-btn'),('physics speed','speed-btn'),('draw','draw-btn'),('draw active','draw-btn-active'),('site theme toggle','theme-toggle'),('board tool','board-btn'),('board tool active','board-btn-active'),('site .btn','site-btn'),('physics/sets button','phys-btn'),('physics pressed','phys-btn-pressed'),('physics tab','phys-tab'),('playground button','pg-btn'),('board mono','board-mono'),('board action','b-action'),('board primary','b-primary'),('board danger','b-danger'),('board segmented','b-seg'),('board stepper','b-stepper'),('board keypad key','b-key'),('board chip','b-chip'),('exam .btn','exam-btn'),('exam icon','exam-icon'),('site search','search'),('board field','board-field'),('exam name','exam-name'),('engine slider','slider')]
cols=[('hover · light','spec-main/hover-{k}--light.png'),('focus · light','spec-main/focus-{k}--light.png'),('hover · dark','spec-main/hover-{k}--dark.png'),('focus · dark','spec-main/focus-{k}--dark.png')]
sheet('states','Hover and keyboard focus on main (d5a6190)',rows,cols,'Each control focused with the keyboard (focus-visible) and hovered, with its real classes; board, exam and engine CSS loaded into one site page.')
ctx=[('plot toolbar','plot-toolbar'),('plot sliders','plot-sliders'),('physics buttons','physics-buttons'),('physics clock','physics-clock'),('sets buttons','sets-buttons'),('sets chips','sets-props'),('physics readouts','physics-readouts'),('sets readouts','sets-readouts'),('draw toolbar','draw-ui'),('playground bar','playground-bar'),('exam panel','exam-panel')]
sheet('controls','Controls in context on main',ctx,[('light','shots-main/{k}--light.png'),('dark','shots-main/{k}--dark.png')])
msg=[('warnings','warnings'),('error','error'),('circuit','circuit'),('difficulty tags','difficulty-tags'),('hint (closed → open)','aids-hints-open'),('long solution','aids-solution-long'),('working (details.work)','aids-work'),('details (brackets)','aids-details')]
sheet('messages','Messages, circuit and the new aids on main',msg,[('light','shots-main/{k}--light.png'),('dark','shots-main/{k}--dark.png')])
