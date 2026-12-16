#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (1100x640) com PIL.
Azul-vidro: mensagem fixada com regras, papéis e medidor ruído×sinal.
Números reais da demo (842 membros, organização 53, sinal 50%)."""
import os
from PIL import Image, ImageDraw, ImageFont
RAIZ=os.path.join(os.path.dirname(__file__),".."); L,A=1100,640
REGRAS=["Respeito sempre: sem ofensa nem xingamento.",
"Nada de spam ou propaganda sem autorização.",
"Assunto do grupo: avisos e vida do bairro.",
"Horário de silêncio das 22h às 7h."]
TEMAS=[("respeito",True),("spam",True),("tópico",True),("horário",True),("privacidade",False),("moderação",True)]
def fonte(t,b=False):
    nome="DejaVuSans-Bold.ttf" if b else "DejaVuSans.ttf"
    for pasta in ("/usr/share/fonts/truetype/dejavu/","/usr/share/fonts/"):
        if os.path.exists(pasta+nome): return ImageFont.truetype(pasta+nome,t)
    return ImageFont.load_default()
def cena(pulso):
    img=Image.new("RGB",(L,A),(7,18,36)); dr=ImageDraw.Draw(img,"RGBA")
    dr.ellipse([720,-300,1300,240],fill=(29,78,216,80)); dr.ellipse([-260,-220,420,240],fill=(14,165,233,60))
    dr.text((40,30),"ARA 244 · Grupos de Mensagens",font=fonte(33,True),fill=(255,255,255))
    dr.text((42,74),"regras fixadas · papéis · ruído × sinal — 127.0.0.1:2440",font=fonte(17),fill=(169,205,245))
    dr.text((930,24),"53",font=fonte(58,True),fill=(255,255,255))
    dr.text((1006,64),"/100",font=fonte(20,True),fill=(125,211,252))
    dr.text((920,94),"organização",font=fonte(15),fill=(169,205,245))
    # fixada
    dr.rounded_rectangle([36,118,700,440],24,fill=(30,58,138,110),outline=(56,189,248,160),width=2)
    dr.text((64,138),"📌 MENSAGEM FIXADA · Moradores do Bairro Central · 842 membros",font=fonte(16,True),fill=(125,211,252))
    y=176
    for i,regra in enumerate(REGRAS,1):
        dr.ellipse([64,y,92,y+28],fill=(56,189,248))
        dr.text((73,y+4),str(i),font=fonte(16,True),fill=(8,47,73))
        dr.text((106,y+4),regra,font=fonte(17),fill=(232,244,255)); y+=44
    x=64; y+=8
    for tema,ok in TEMAS:
        largura=len(tema)*10+44
        if x+largura>680: x=64; y+=42
        dr.rounded_rectangle([x,y,x+largura,y+32],16,fill=(56,189,248,55) if ok else (251,113,133,40),
                             outline=(56,189,248) if ok else (251,113,133))
        dr.text((x+14,y+7),("✓ " if ok else "✗ ")+tema,font=fonte(15,True),
                fill=(186,230,253) if ok else (254,205,211)); x+=largura+10
    # papéis
    dr.rounded_rectangle([724,118,1064,440],24,fill=(255,255,255,18),outline=(255,255,255,50))
    dr.text((752,138),"Papéis e equipe",font=fonte(21,True),fill=(255,255,255)); y=186
    for nome,qtd in [("admin",2),("moderador",3),("membro",837)]:
        dr.text((752,y),nome,font=fonte(19,True),fill=(232,244,255))
        dr.text((980,y-4),str(qtd),font=fonte(28,True),fill=(125,211,252)); y+=58
    dr.text((752,y+6),"168 membros por admin",font=fonte(18,True),fill=(250,204,21))
    dr.text((752,y+36),"equipe enxuta: recrute",font=fonte(16),fill=(169,205,245))
    dr.text((752,y+60),"moderadores (mire até ~150)",font=fonte(16),fill=(169,205,245))
    # medidor
    dr.rounded_rectangle([36,462,1064,604],24,fill=(255,255,255,18),outline=(255,255,255,50))
    dr.text((64,482),"Ruído × sinal — 10 mensagens recentes",font=fonte(21,True),fill=(255,255,255))
    x=64; total=972
    for pct,cor in [(50,(56,189,248)),(40,(251,113,133)),(10,(100,116,139))]:
        largura=int(total*pct/100)
        dr.rounded_rectangle([x,524,x+largura,556],14,fill=cor); x+=largura+4
    dr.text((64,568),"🔵 sinal 5 (50%)     🔴 ruído 4 (40%)     ⚪ neutro 1 (10%)",font=fonte(17),fill=(219,234,254))
    if pulso%2==0:
        dr.ellipse([1018,486,1034,502],fill=(125,211,252))
    return img
def main():
    os.makedirs(os.path.join(RAIZ,"assets"),exist_ok=True)
    cena(0).save(os.path.join(RAIZ,"assets","print.png"))
    quadros=[cena(i) for i in range(12)]
    quadros[0].save(os.path.join(RAIZ,"assets","demo.gif"),save_all=True,append_images=quadros[1:],duration=160,loop=0)
    print("print.png e demo.gif gerados (1100x640, 12 quadros)")
if __name__=="__main__": main()
