"""Makes the private preview from the site: python3 tools/preview.py OUT_FOLDER. Same files, plus a banner and pretend data, minus the frame guard."""
import re,shutil,sys,os
o=sys.argv[1]; os.makedirs(o+'/art',exist_ok=True)
for f in 'theme.js network.css vampy.css crew.css social.css network-config.js quests.js reward-card.js wave.js halo-frames.js vampy.js crew-lines.js leads-lines.js bond-lines.js story-lines.js job-lines.js bond.js room.js sky.js fx.js banner.js crew.js orb.js social-data.js social.js aura.js preview.mp3'.split(): shutil.copy(f,o)
shutil.copy('tools/dialogue.js',o)
for f in os.listdir('art'): shutil.copy('art/'+f,o+'/art')
n=open('network.js').read(); g='  if (window.top !== window.self) {\n    window.top.location = window.self.location;\n    return;\n  }\n'; assert g in n; open(o+'/network.js','w').write(n.replace(g,'  // (preview copy: frame guard removed so it runs inside the Claude preview)\n'))
h=open('index.html').read(); h=h[h.index('<!DOCTYPE'):] if '<!DOCTYPE' in h else h
h=re.sub(r'<meta http-equiv="Content-Security-Policy"[^>]*>\n','',h); h=re.sub(r'<link rel="preconnect"[^>]*>\n','',h); h=re.sub(r'\?v=\d+','',h)
h=h.replace('<title>THE VAMP NETWORK</title>','<title>VAMP Network preview</title>\n<meta name="claude:search" content="A private preview of THE VAMP NETWORK website: news, a music feed with waveform voting, artist, producer and studio directories, cash championships, missions that pay gems, a pixel crew that works day and night shifts, and light and vamp modes.">')
h=h.replace('<a class="skip" href="#main">Skip to content</a>\n','<a class="skip" href="#main">Skip to content</a>\n<p style="margin:0;padding:.4rem 1rem;background:#FF8A3D;color:#0A0A0C;font-weight:700;font-size:.75rem">PREVIEW, not live. Real data plus samples marked (sample). Uploads and posts here don\'t send anything. <a href="#dialogue" style="color:#0A0A0C">Edit what the crew says</a> · <a href="#try-boom" style="color:#0A0A0C">Blow up TEMPO</a> · <a href="#try-win" style="color:#0A0A0C">Win a championship</a></p>\n',1)
h=h.replace('<script defer src="quests.js">','<script defer src="preview-mock.js"></script>\n<script defer src="quests.js">'); h=h.replace('<script defer src="aura.js">','<script defer src="dialogue.js"></script>\n<script defer src="aura.js">'); open(o+'/index.html','w').write(h)
