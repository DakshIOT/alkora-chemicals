#!/usr/bin/env python3
"""Generate 1200x630 Open Graph share images from Alkora page/product imagery."""
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import os, textwrap
ROOT=os.path.join(os.path.dirname(__file__),'..','public','images')
SRC=os.path.join(ROOT,'alkora'); OUT=os.path.join(ROOT,'share'); os.makedirs(OUT,exist_ok=True)
BOLD='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
REG='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
items=[
 ('home','hero.jpg','Advanced Resin Solutions'),
 ('about','hero-tanks.jpg','About Alkora Chemicals'),
 ('products','hero.jpg','Our Products'),
 ('industries','hero-tanks.jpg','Industries We Serve'),
 ('applications','app-flooring.jpg','Applications'),
 ('quality-manufacturing','manufacturing.jpg','Quality & Manufacturing'),
 ('technical-resources','quality-lab.jpg','Technical Resources'),
 ('enquiry-cart','quality-packaging.jpg','Enquiry Cart'),
 ('request-a-quote','cta.jpg','Request a Quote'),
 ('contact','contact-lab.jpg','Contact Alkora Chemicals'),
 ('thank-you','why.jpg','Thank You'),
 ('alkyd-resins','cat-alkyd.jpg','Alkyd Resins'),
 ('epoxy-resins','cat-epoxy.jpg','Epoxy Resins'),
 ('polyester-resins','cat-polyester.jpg','Polyester Resins'),
 ('amine-hardeners','cat-amine.jpg','Amine Hardeners'),
]
grades=[('ak-240','AK-240 Long Oil Alkyd'),('ak-320','AK-320 Medium Oil Alkyd'),('ak-410','AK-410 Short Oil Alkyd'),
('ak-515','AK-515 Styrenated Alkyd'),('ak-620','AK-620 Urethane-Modified Alkyd'),('ak-730','AK-730 Water-Reducible Alkyd'),
('ep-450','EP-450 Liquid Epoxy'),('ep-520','EP-520 Solid Epoxy'),('ep-610','EP-610 Novolac Epoxy'),
('ep-720','EP-720 Flexible Epoxy'),('ep-810','EP-810 Waterborne Epoxy'),
('pe-120','PE-120 Saturated Polyester'),('pe-230','PE-230 Unsaturated Polyester'),('pe-340','PE-340 Isophthalic Polyester'),
('pe-450','PE-450 Orthophthalic Polyester'),('pe-560','PE-560 Vinyl Ester'),
('ah-60','AH-60 Polyamide Hardener'),('ah-75','AH-75 Cycloaliphatic Hardener'),('ah-90','AH-90 Modified Aliphatic Hardener'),
('ah-110','AH-110 Phenalkamine Hardener')]
items+=[(s,f'grade-{s}.jpg',t) for s,t in grades]
topics=[('paints-coatings','ind-paints.jpg','Paints & Coatings'),('construction-chemicals','ind-construction.jpg','Construction Chemicals'),
('automotive','ind-automotive.jpg','Automotive & Auto Ancillary'),('protective-coatings','ind-protective.jpg','Industrial Protective Coatings'),
('powder-coatings','ind-powder.jpg','Powder Coatings'),('marine-shipbuilding','ind-marine.jpg','Marine & Shipbuilding'),
('adhesives-sealants','ind-adhesives.jpg','Adhesives & Sealants'),('frp-composites','ind-frp.jpg','FRP & Composites'),
('industrial-metal-coatings','app-metal.jpg','Industrial Metal Coatings'),('decorative-paints-enamels','app-decorative.jpg','Decorative Paints & Enamels'),
('epoxy-flooring','app-flooring.jpg','Epoxy Flooring'),('powder-coating-applications','app-powder.jpg','Powder Coatings'),
('tank-pipeline-lining','app-tank.jpg','Tank & Pipeline Lining'),('automotive-primers-topcoats','app-automotive.jpg','Automotive Primers & Topcoats'),
('waterproofing-coatings','app-waterproofing.jpg','Waterproofing Coatings'),('marine-protective-coatings','app-marine.jpg','Marine Protective Coatings')]
items+=topics
for slug,src,title in items:
    im=Image.open(os.path.join(SRC,src)).convert('RGB')
    # centre-crop to 1200x630 ratio then resize
    target=1200/630; w,h=im.size; r=w/h
    if r>target:
        nw=int(h*target); x=(w-nw)//2; im=im.crop((x,0,x+nw,h))
    else:
        nh=int(w/target); y=(h-nh)//2; im=im.crop((0,y,w,y+nh))
    im=im.resize((1200,630),Image.LANCZOS)
    im=ImageEnhance.Brightness(im).enhance(0.92)
    overlay=Image.new('RGBA',(1200,630),(0,0,0,0)); d=ImageDraw.Draw(overlay)
    for y in range(330,630):
        a=int(215*(y-330)/300); d.line([(0,y),(1200,y)],fill=(14,28,18,a))
    im=Image.alpha_composite(im.convert('RGBA'),overlay).convert('RGB')
    d=ImageDraw.Draw(im)
    d.rectangle([56,452,120,460],fill=(217,122,31))
    d.text((56,474),'ALKORA CHEMICALS',font=ImageFont.truetype(BOLD,30),fill=(232,147,58))
    lines=textwrap.wrap(title,width=34)[:2]
    y=516
    for line in lines:
        d.text((56,y),line,font=ImageFont.truetype(BOLD,52 if len(lines)==1 else 44),fill=(255,255,255)); y+=58
    im.save(os.path.join(OUT,f'{slug}.jpg'),quality=88)
print(f'generated {len(items)} share images in {OUT}')
