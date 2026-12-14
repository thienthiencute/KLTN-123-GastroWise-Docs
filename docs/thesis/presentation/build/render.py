"""Approximate renderer + text-fit checker for the GastroWise decks.

NOT a real PowerPoint renderer. Draws background/layout pictures, pictures,
basic autoshapes and wrapped text measured with the real Bai Jamjuree / Play
TTFs, and reports text boxes whose wrapped text is taller than the box.
Charts are drawn as labelled boxes.
"""
import sys, io, math
from pptx import Presentation
from pptx.util import Emu
from pptx.enum.shapes import MSO_SHAPE_TYPE
from PIL import Image, ImageDraw, ImageFont

FONTS = sys.argv[3] if len(sys.argv) > 3 else '.'
DPI = 110
EMU_PER_IN = 914400


def px(v):
    return int(round(v / EMU_PER_IN * DPI))


_fc = {}


def font(face, size_pt, bold, italic):
    face = (face or 'Bai Jamjuree')
    if face.startswith('Play'):
        f = 'Play-Bold.ttf' if bold else 'Play-Regular.ttf'
    else:
        f = 'BaiJamjuree-Bold.ttf' if bold else ('BaiJamjuree-Italic.ttf' if italic else 'BaiJamjuree-Regular.ttf')
    key = (f, size_pt)
    if key not in _fc:
        _fc[key] = ImageFont.truetype(f'{FONTS}/{f}', max(1, int(round(size_pt * DPI / 72))))
    return _fc[key]


def hexcolor(c, default=(21, 56, 152)):
    try:
        return tuple(int(str(c)[i:i + 2], 16) for i in (0, 2, 4))
    except Exception:
        return default


def run_props(run, para, defaults):
    f = run.font
    size = f.size.pt if f.size else defaults['size']
    bold = f.bold if f.bold is not None else defaults['bold']
    italic = f.italic if f.italic is not None else False
    face = f.name or defaults.get('face')
    col = defaults['color']
    try:
        if f.color and f.color.type is not None and f.color.rgb is not None:
            col = hexcolor(str(f.color.rgb))
    except Exception:
        pass
    return size, bold, italic, face, col


def wrap_para(words, width_px):
    """words: list of (text, fontobj, color). Returns lines: list of list of segments."""
    lines, cur, curw = [], [], 0
    for text, fo, col in words:
        for tok in text.split(' '):
            if tok == '':
                continue
            w = fo.getlength(tok + ' ')
            if curw + fo.getlength(tok) > width_px and cur:
                lines.append(cur); cur, curw = [], 0
            cur.append((tok + ' ', fo, col)); curw += w
    if cur:
        lines.append(cur)
    return lines or [[('', None, None)]]


def layout_text(shape, defaults):
    tf = shape.text_frame
    bodyPr = tf._txBody.bodyPr
    def ins(attr, d):
        v = bodyPr.get(attr)
        return int(v) if v is not None else d
    l, t, r, b = ins('lIns', 91440), ins('tIns', 45720), ins('rIns', 91440), ins('bIns', 45720)
    W = px(shape.width - l - r)
    out = []  # (lines, align, line_h, space_after, bullet)
    for p in tf.paragraphs:
        segs, maxsize = [], 0
        for run in p.runs:
            size, bold, italic, face, col = run_props(run, p, defaults)
            maxsize = max(maxsize, size)
            segs.append((run.text, font(face, size, bold, italic), col))
        if not segs:
            size = defaults['size']; maxsize = size
            segs = [('', font(defaults.get('face'), size, False, False), defaults['color'])]
        bullet = p._p.pPr is not None and p._p.pPr.find('{http://schemas.openxmlformats.org/drawingml/2006/main}buChar') is not None
        indent = px(342900) if bullet else 0
        lines = wrap_para(segs, W - indent)
        sa = p.space_after.pt if p.space_after is not None else 0
        al = p.alignment
        out.append((lines, al, maxsize * 1.2 * DPI / 72, sa * DPI / 72, indent))
    total = sum(len(ls) * lh + sa for ls, _, lh, sa, _ in out)
    return out, total, (px(l), px(t), px(r), px(b)), W


def draw_text(d, shape, x0, y0, defaults, report, sid):
    if not shape.has_text_frame or not shape.text_frame.text.strip():
        return
    paras, total, (l, t, r, b), W = layout_text(shape, defaults)
    H = px(shape.height) - t - b
    anchor = shape.text_frame._txBody.bodyPr.get('anchor')
    y = y0 + t + (max(0, (H - total) / 2) if anchor == 'ctr' else (max(0, H - total) if anchor == 'b' else 0))
    if total > H + 2:
        report.append((sid, shape.name, round(total / DPI, 2), round(H / DPI, 2), shape.text_frame.text[:60].replace('\n', ' / ')))
        d.rectangle([x0, y0, x0 + px(shape.width), y0 + px(shape.height)], outline=(255, 0, 0), width=3)
    for lines, al, lh, sa, indent in paras:
        for ln in lines:
            lw = sum(fo.getlength(tx) for tx, fo, _ in ln if fo)
            al_s = str(al)
            if 'CENTER' in al_s:
                x = x0 + l + (W - lw) / 2
            elif 'RIGHT' in al_s:
                x = x0 + l + W - lw
            else:
                x = x0 + l + indent
            if indent and ln is lines[0]:
                d.text((x - indent * 0.6, y), '•', font=ln[0][1], fill=ln[0][2])
            for tx, fo, col in ln:
                if fo:
                    d.text((x, y), tx, font=fo, fill=col)
                    x += fo.getlength(tx)
            y += lh
        y += sa


def fill_of(shape):
    try:
        if shape.fill.type == 1:
            return hexcolor(str(shape.fill.fore_color.rgb))
    except Exception:
        pass
    return None


def line_of(shape):
    import re
    m = re.search(r'<a:ln[^>]*>\s*<a:solidFill>\s*<a:srgbClr val="([0-9A-Fa-f]{6})"', shape._element.xml)
    return hexcolor(m.group(1)) if m else None


def draw_shape(img, d, shape, report, sid, defaults):
    x, y, w, h = px(shape.left or 0), px(shape.top or 0), px(shape.width or 0), px(shape.height or 0)
    st = shape.shape_type
    if st == MSO_SHAPE_TYPE.PICTURE:
        try:
            im = Image.open(io.BytesIO(shape.image.blob)).convert('RGBA').resize((max(1, w), max(1, h)))
            img.alpha_composite(im, (x, y))
        except Exception:
            d.rectangle([x, y, x + w, y + h], outline=(255, 0, 255))
        return
    if shape.has_chart:
        d.rectangle([x, y, x + w, y + h], fill=(246, 248, 253), outline=(150, 160, 190))
        ch = shape.chart
        title = ch.chart_title.text_frame.text if ch.has_title else ''
        d.text((x + 8, y + 6), '[CHART] ' + title, font=font(None, 11, True, False), fill=(21, 56, 152))
        try:
            vals = [list(s.values) for s in ch.plots[0].series]
            d.text((x + 8, y + 30), str(vals)[:120], font=font(None, 10, False, False), fill=(90, 103, 135))
        except Exception:
            pass
        return
    geom = None
    try:
        geom = shape.auto_shape_type
    except Exception:
        pass
    fc, lc = fill_of(shape), line_of(shape)
    name = str(geom)
    if st == MSO_SHAPE_TYPE.LINE or 'prst="line"' in shape._element.xml:
        xml = shape._element.xml
        fh, fv = 'flipH="1"' in xml, 'flipV="1"' in xml
        x1, x2 = (x + w, x) if fh else (x, x + w)
        y1, y2 = (y + h, y) if fv else (y, y + h)
        d.line([x1, y1, x2, y2], fill=lc or (21, 56, 152), width=2)
        ang = math.atan2(y2 - y1, x2 - x1)
        for s_ in (-0.45, 0.45):
            d.line([x2, y2, x2 - 9 * math.cos(ang + s_), y2 - 9 * math.sin(ang + s_)], fill=lc or (21, 56, 152), width=2)
    elif 'OVAL' in name:
        d.ellipse([x, y, x + w, y + h], fill=fc, outline=lc)
    elif 'CHEVRON' in name:
        k = h * 0.5
        d.polygon([(x, y), (x + w - k, y), (x + w, y + h / 2), (x + w - k, y + h), (x, y + h), (x + k, y + h / 2)], fill=fc, outline=lc)
    elif 'ROUNDED' in name:
        d.rounded_rectangle([x, y, x + w, y + h], radius=min(w, h) * 0.12, fill=fc, outline=lc)
    elif st is not None or fc or lc:
        d.rectangle([x, y, x + w, y + h], fill=fc, outline=lc)
    draw_text(d, shape, x, y, defaults, report, sid)


def render(path, prefix):
    prs = Presentation(path)
    W, H = px(prs.slide_width), px(prs.slide_height)
    report, files = [], []
    for i, slide in enumerate(prs.slides, 1):
        img = Image.new('RGBA', (W, H), (255, 255, 255, 255))
        d = ImageDraw.Draw(img)
        lay = slide.slide_layout
        # background picture of layout
        bg = lay._element.find('.//{http://schemas.openxmlformats.org/presentationml/2006/main}bg')
        if bg is not None:
            blip = bg.find('.//{http://schemas.openxmlformats.org/drawingml/2006/main}blip')
            if blip is not None:
                rid = blip.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed')
                im = Image.open(io.BytesIO(lay.part.related_part(rid).blob)).convert('RGBA').resize((W, H))
                img.alpha_composite(im)
        for shp in lay.shapes:
            if shp.shape_type == MSO_SHAPE_TYPE.PICTURE:
                draw_shape(img, d, shp, [], i, {})
        lname = lay.name
        for shp in slide.shapes:
            defaults = {'size': 18, 'bold': False, 'color': (21, 56, 152), 'face': 'Bai Jamjuree'}
            if shp.is_placeholder:
                pht = str(shp.placeholder_format.type)
                if 'TITLE' in pht:
                    defaults = {'size': 40 if 'SECTION' in lname else 30, 'bold': True, 'color': (255, 255, 255) if 'SECTION' in lname else (21, 56, 152), 'face': 'Bai Jamjuree'}
                else:
                    defaults = {'size': 24, 'bold': True, 'color': (255, 192, 0), 'face': 'Bai Jamjuree'}
                if shp.text_frame._txBody.bodyPr.get('anchor') is None:
                    shp.text_frame._txBody.bodyPr.set('anchor', 'ctr' if 'TITLE' in pht else 't')
            draw_shape(img, d, shp, report, i, defaults)
        f = f'{prefix}-{i:02d}.png'
        img.convert('RGB').save(f)
        files.append(f)
    return files, report


if __name__ == '__main__':
    files, rep = render(sys.argv[1], sys.argv[2])
    print('rendered', len(files))
    for r in rep:
        print('OVERFLOW slide %d %s: text %.2fin > box %.2fin :: %s' % r)
