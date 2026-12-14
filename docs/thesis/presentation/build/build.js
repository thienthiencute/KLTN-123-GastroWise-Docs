// Build GastroWise thesis defense decks (VI + EN) on layouts rebuilt from the
// template BaoCao_KLTN_Nhom07.pdf (backgrounds/logos extracted from the PDF itself).
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const React = require('react');
const RDS = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa6');
const si = require('react-icons/si');

const IMG = process.env.GW_ASSETS || path.join(__dirname, 'assets');
const OUTLINES = process.argv[2]; // dir with SLIDE_OUTLINE_VI.md / _EN.md
const OUTDIR = process.argv[3];
// Optional: apply_theme.js from the pptx tooling writes THEME colours into the deck.
let applyTheme = async () => console.warn('apply_theme.js not found: theme colours not written');
try { ({ applyTheme } = require('./apply_theme.js')); } catch (e) { /* optional */ }

// ---- template tokens (sampled from the PDF) ----
const NAVY = '153898';   // titles/body on white (template)
const NAVY2 = '293980';  // section background tone
const DEEP = '12169C';   // cover blue
const GOLD = 'F8B31E';   // star outline
const GOLD2 = 'FFC000';  // cover names
const YEL = 'FFFF00';    // cover faculty/date
const TEAL = '0068A7';   // blue star outline
const TINT = 'EEF1FA';   // light tint of NAVY for cards
const MUTED = '5A6787';
const LINE = 'C9D1EA';
const WARN = 'B54708';
const WARNBG = 'FFF6E0';
const FONT = 'Bai Jamjuree';

const THEME = {
  name: 'IUH Nhom07 (rebuilt from PDF template)',
  headFontFace: FONT, bodyFontFace: FONT,
  colors: { dk1: '1A1A2E', lt1: 'FFFFFF', dk2: NAVY, lt2: TINT, accent1: NAVY, accent2: GOLD,
    accent3: TEAL, accent4: DEEP, accent5: '1F9D55', accent6: 'C0392B', hlink: TEAL, folHlink: NAVY2 },
};

// ---- icons ----
async function icon(Comp, color, px = 256) {
  const svg = RDS.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: px }));
  const buf = await sharp(Buffer.from(svg)).resize(px, px).png().toBuffer();
  return 'image/png;base64,' + buf.toString('base64');
}
function imgSize(p) { const b = fs.readFileSync(p); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) }; }
function fit(p, maxW, maxH) { const { w, h } = imgSize(p); const r = w / h; let W = maxW, H = maxW / r; if (H > maxH) { H = maxH; W = maxH * r; } return { w: W, h: H }; }

// ---- outline notes ----
function parseNotes(file, label, presenter) {
  const s = fs.readFileSync(file, 'utf8');
  const out = {};
  const re = /\n### Slide (\d+)\. (.*?) \((\d+:\d+)\)\n([\s\S]*?)(?=\n### Slide |\n## |$)/g;
  let m;
  while ((m = re.exec(s))) {
    const body = m[4];
    const line = body.split('\n').find(l => l.startsWith(label)) || '';
    const notes = line.replace(label, '').trim();
    const pres = body.split('\n').filter(l => l.startsWith('> ' + presenter)).map(l => l.replace(/^> /, '').replace(/\*\*/g, '').replace(/`/g, ''));
    out[m[1]] = { time: m[3], notes, pres };
  }
  return out;
}

async function build(lang) {
  const V = lang === 'vi';
  const t = (vi, en) => (V ? vi : en);
  const notesMap = V
    ? parseNotes(OUTLINES + '/SLIDE_OUTLINE_VI.md', '**Lời thoại:**', '**Lưu ý cho người trình bày**')
    : parseNotes(OUTLINES + '/SLIDE_OUTLINE_EN.md', '**Speaker notes:**', '**Presenter note**');

  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; // 13.333 x 7.5 in = 960 x 540 pt, same as the template
  pres.theme = { headFontFace: FONT, bodyFontFace: FONT };
  pres.title = t('GastroWise – Bảo vệ khóa luận tốt nghiệp', 'GastroWise – Graduation thesis defense');
  pres.author = 'GastroWise team';

  // ---- layouts rebuilt from the template pages ----
  pres.defineSlideMaster({ title: 'GW_COVER', background: { path: IMG + '/bg_cover.png' },
    objects: [{ image: { path: IMG + '/logo_iuh_white.png', x: 0.49, y: 0.36, w: 2.46, h: 0.71, altText: 'IUH logo' } }] });
  pres.defineSlideMaster({ title: 'GW_SECTION', background: { path: IMG + '/bg_section.png' },
    objects: [{ image: { path: IMG + '/logo_iuh_white.png', x: 0.49, y: 0.36, w: 3.61, h: 1.03, altText: 'IUH logo' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 1.0, y: 2.2, w: 8.6, h: 1.7, fontSize: 40, bold: true, color: 'FFFFFF', valign: 'middle', margin: 0 }, text: '' } },
      { placeholder: { options: { name: 'body', type: 'body', x: 1.0, y: 4.1, w: 8.6, h: 1.0, fontSize: 24, bold: true, color: GOLD2, valign: 'top', margin: 0 }, text: '' } }] });
  pres.defineSlideMaster({ title: 'GW_CONTENT', background: { path: IMG + '/bg_content.png' },
    objects: [{ image: { path: IMG + '/logo_iuh_blue.png', x: 0.43, y: 0.24, w: 2.5, h: 0.71, altText: 'IUH logo' } },
      { image: { path: IMG + '/deco_lines.png', x: 8.5, y: 0.67, w: 3.92, h: 0.27, altText: 'Decorative lines' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.95, y: 0.98, w: 11.5, h: 0.62, fontSize: 30, bold: true, color: NAVY, valign: 'middle', margin: 0 }, text: '' } }] });
  pres.defineSlideMaster({ title: 'GW_CARD', background: { path: IMG + '/bg_card.png' },
    objects: [{ image: { path: IMG + '/logo_iuh_white.png', x: 0.67, y: 0.15, w: 2.0, h: 0.57, altText: 'IUH logo' } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.95, y: 0.98, w: 11.5, h: 0.62, fontSize: 30, bold: true, color: NAVY, valign: 'middle', margin: 0 }, text: '' } }] });

  // ---- helpers ----
  const I = {};
  const ic = async (name, color, set = fa) => (I[name + color] ||= await icon(set[name], color));
  const LANG = V ? 'vi-VN' : 'en-US';
  const txt = (s, text, o) => s.addText(text, Object.assign({ isTextBox: true, margin: 0, color: NAVY, fontSize: 16, valign: 'top', lang: LANG }, o));
  const box = (s, x, y, w, h, o = {}) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, rectRadius: 0.12, fill: { color: TINT }, line: { color: TINT, width: 0.75 } }, o));
  const circleIcon = async (s, name, x, y, d, bg = NAVY, fg = 'FFFFFF', set = fa) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: bg }, line: { color: bg } });
    s.addImage({ data: await ic(name, fg, set), x: x + d * 0.24, y: y + d * 0.24, w: d * 0.52, h: d * 0.52, altText: '' });
  };
  const arrow = (s, x1, y1, x2, y2, color = NAVY, dash) => s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001,
    flipH: x2 < x1, flipV: y2 < y1, line: { color, width: 1.75, endArrowType: 'triangle', dashType: dash || 'solid' } });
  const tag = (s, text, dark) => txt(s, text, { x: 8.5, y: dark ? 0.22 : 0.27, w: 3.92, h: 0.32, fontSize: 12, color: dark ? 'FFFFFF' : TEAL, align: 'right', valign: 'middle' });
  const msg = (s, text, y = 1.62) => txt(s, text, { x: 0.95, y, w: 11.5, h: 0.45, fontSize: 17, italic: true, color: NAVY2, valign: 'middle' });
  const shot = (s, p, x, y, w, h, alt = '') => {
    s.addShape(pres.shapes.RECTANGLE, { x: x - 0.02, y: y - 0.02, w: w + 0.04, h: h + 0.04, fill: { color: 'FFFFFF' }, line: { color: LINE, width: 1 }, shadow: { type: 'outer', color: '000000', opacity: 0.18, blur: 6, offset: 2, angle: 90 } });
    s.addImage({ path: p, x, y, w, h, altText: alt });
  };
  const ph = async (s, x, y, w, h, label) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.08, fill: { color: 'F4F6FC' }, line: { color: '9AA5C4', width: 1.25, dashType: 'dash' } });
    const d = Math.min(0.42, h * 0.3);
    s.addImage({ data: await ic('FaImage', '9AA5C4'), x: x + w / 2 - d / 2, y: y + h * 0.16, w: d, h: d, altText: '' });
    txt(s, label, { x: x + 0.1, y: y + h * 0.16 + d + 0.06, w: w - 0.2, h: h - (h * 0.16 + d + 0.12), fontSize: 11, color: MUTED, align: 'center' });
  };
  const caption = (s, text, x, y, w) => txt(s, text, { x, y, w, h: 0.24, fontSize: 10, color: MUTED, italic: true });
  const notes = (s, n) => {
    const nm = notesMap[n];
    const head = (V ? '⏱ Thời lượng: ' : '⏱ Time: ') + nm.time;
    s.addNotes([head, '', nm.notes, ...(nm.pres.length ? ['', ...nm.pres] : [])].join('\n'));
  };
  const sec = {
    1: t('Phần 1 · Giới thiệu', 'Part 1 · Introduction'),
    2: t('Phần 2 · Phân tích và thiết kế', 'Part 2 · Analysis and design'),
    3: t('Phần 3 · Công nghệ và triển khai', 'Part 3 · Technologies and implementation'),
    4: t('Phần 4 · Nghiệp vụ chính', 'Part 4 · Main features'),
    5: t('Phần 5 · Kiểm thử và đánh giá', 'Part 5 · Testing and evaluation'),
    6: t('Phần 6 · Kết luận', 'Part 6 · Conclusion'),
  };
  const add = (master, part) => pres.addSlide({ masterName: master, sectionTitle: sec[part] });
  const chartFont = { catAxisLabelFontFace: '+mn-lt', valAxisLabelFontFace: '+mn-lt', dataLabelFontFace: '+mn-lt', titleFontFace: '+mn-lt', legendFontFace: '+mn-lt' };

  // ================= Part 1 =================
  pres.addSection({ title: sec[1] });
  // Slide 1 — cover
  {
    const s = add('GW_COVER', 1);
    txt(s, [{ text: t('KHOA CÔNG NGHỆ THÔNG TIN', 'FACULTY OF INFORMATION TECHNOLOGY'), options: { breakLine: true } }, { text: t('NGÀNH KỸ THUẬT PHẦN MỀM', 'SOFTWARE ENGINEERING') }],
      { x: 3.4, y: 0.36, w: 6.53, h: 0.72, fontSize: 18, bold: true, color: YEL, align: 'center' });
    box(s, 5.27, 1.42, 2.8, 0.66, { fill: { color: 'F9FEFC' }, line: { color: 'F9FEFC' }, rectRadius: 0.16 });
    s.addImage({ path: IMG + '/logo_gw.png', x: 5.42, y: 1.48, w: 2.5, h: 0.57, altText: 'GastroWise logo' });
    txt(s, t('XÂY DỰNG HỆ THỐNG THÔNG TIN TRẢI NGHIỆM ẨM THỰC THÔNG MINH (GASTROWISE)', 'BUILDING AN INTELLIGENT CULINARY EXPERIENCE INFORMATION SYSTEM (GASTROWISE)'),
      { x: 0.9, y: 2.3, w: 11.53, h: 1.9, fontSize: 32, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    txt(s, [{ text: t('Sinh viên thực hiện: [HỌ TÊN SV 1 – MSSV], [HỌ TÊN SV 2 – MSSV]', 'Students: [STUDENT NAME 1 – ID], [STUDENT NAME 2 – ID]'), options: { breakLine: true } },
      { text: t('Giảng viên hướng dẫn: [HỌC VỊ, HỌ TÊN GVHD]', 'Supervisor: [TITLE, SUPERVISOR NAME]') }],
      { x: 0.9, y: 4.45, w: 11.53, h: 1.0, fontSize: 22, bold: true, color: GOLD2, align: 'center', paraSpaceAfter: 4 });
    txt(s, t('TP. Hồ Chí Minh, [NGÀY BẢO VỆ]', 'Ho Chi Minh City, [DEFENSE DATE]'), { x: 3.4, y: 6.3, w: 6.53, h: 0.45, fontSize: 22, fontFace: 'Play', color: YEL, align: 'center' });
    notes(s, 1);
  }
  // Slide 2 — problem
  {
    const s = add('GW_CONTENT', 1);
    s.addText(t('Bối cảnh và vấn đề', 'Context and problem'), { placeholder: 'title', lang: LANG });
    tag(s, sec[1]);
    msg(s, t('Người ăn uống ở đô thị có rất nhiều thông tin, nhưng thiếu công cụ giúp chọn đúng với bản thân.', 'Urban diners have plenty of information but few tools that help them choose what suits them.'));
    const items = [
      ['FaLayerGroup', t('Thông tin phân tán', 'Scattered information'), t('Quán ăn nằm rải rác trên nhiều nền tảng đánh giá và mạng xã hội.', 'Restaurant information is spread across review platforms and social media.')],
      ['FaSliders', t('Gợi ý chung chung', 'Generic recommendations'), t('Chưa theo khẩu vị, thời tiết hay vị trí của từng người.', 'They ignore personal taste, weather and location.')],
      ['FaCamera', t('Thấy món, không biết tên', 'A dish without a name'), t('Thấy món ngon trong ảnh nhưng không biết là món gì, ăn ở đâu.', 'People see a dish in a photo but do not know what it is or where to eat it.')],
      ['FaRoute', t('Tự lên lịch đi ăn', 'Planning by hand'), t('Đi nhiều quán trong một buổi phải tự tính ngân sách, giờ mở cửa, quãng đường.', 'A multi-stop outing means juggling budget, opening hours and distance.')],
    ];
    for (let k = 0; k < 4; k++) {
      const x = 0.95 + (k % 2) * 5.85, y = 2.3 + Math.floor(k / 2) * 2.0;
      box(s, x, y, 5.6, 1.8);
      await circleIcon(s, items[k][0], x + 0.3, y + 0.42, 0.95);
      txt(s, items[k][1], { x: x + 1.5, y: y + 0.28, w: 3.9, h: 0.45, fontSize: 20, bold: true });
      txt(s, items[k][2], { x: x + 1.5, y: y + 0.78, w: 3.9, h: 0.85, fontSize: 15, color: '2B355C' });
    }
    notes(s, 2);
  }
  // Slide 3 — objectives, scope, users
  {
    const s = add('GW_CONTENT', 1);
    s.addText(t('Mục tiêu, phạm vi và đối tượng sử dụng', 'Objectives, scope and target users'), { placeholder: 'title', lang: LANG });
    tag(s, sec[1]);
    msg(s, t('Một hệ thống đa nền tảng: khám phá quán, gợi ý cá nhân hóa bằng AI và lập hành trình ẩm thực.', 'A multi-platform system for restaurant discovery, AI personalization and food-journey planning.'));
    const cols = [
      ['FaBullseye', t('Mục tiêu', 'Objectives'), t(['Khám phá và tìm kiếm quán', 'Nhận diện món từ ảnh', 'Hồ sơ khẩu vị Taste DNA', 'Lập hành trình nhiều điểm dừng', 'Quản trị, kiểm duyệt nội dung'],
        ['Restaurant discovery and search', 'Dish recognition from photos', 'Taste DNA profile', 'Multi-stop journey planning', 'Administration and moderation'])],
      ['FaDiagramProject', t('Phạm vi', 'Scope'), t(['Web khách hàng, Web quản trị, Mobile', 'Backend microservices + dịch vụ AI', 'Dữ liệu thử nghiệm: quán ăn tại TP.HCM'],
        ['Customer web, admin web, mobile app', 'Microservice back end + AI service', 'Test data: restaurants in Ho Chi Minh City'])],
      ['FaUsers', t('Đối tượng', 'Target users'), t(['Thực khách, khách du lịch', 'Chủ quán', 'Quản trị viên'], ['Diners and tourists', 'Restaurant owners', 'Administrators'])],
    ];
    for (let k = 0; k < 3; k++) {
      const x = 0.95 + k * 3.88, y = 2.25;
      box(s, x, y, 3.66, 3.45);
      await circleIcon(s, cols[k][0], x + 0.25, y + 0.25, 0.62);
      txt(s, cols[k][1], { x: x + 1.0, y: y + 0.3, w: 2.5, h: 0.5, fontSize: 20, bold: true, valign: 'middle' });
      txt(s, cols[k][2].map((b, i, a) => ({ text: b, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: x + 0.25, y: y + 1.05, w: 3.2, h: 2.25, fontSize: 15, paraSpaceAfter: 6, color: '2B355C' });
    }
    txt(s, t('Ngoài phạm vi: đặt bàn, thanh toán, đơn hàng, thông báo đẩy (chưa có ở backend).', 'Out of scope: table booking, payment, orders, push notifications (not in the back end).'),
      { x: 0.95, y: 5.85, w: 11.5, h: 0.35, fontSize: 14, italic: true, color: MUTED });
    notes(s, 3);
  }

  // ================= Part 2 =================
  pres.addSection({ title: sec[2] });
  // Slide 4 — solution & users
  {
    const s = add('GW_CONTENT', 2);
    s.addText(t('Tổng quan giải pháp và nhu cầu người dùng', 'Solution overview and user needs'), { placeholder: 'title', lang: LANG });
    tag(s, sec[2]);
    msg(s, t('Ba ứng dụng cho ba nhóm người dùng, dùng chung một backend và một dịch vụ AI.', 'Three applications for three user groups, sharing one back end and one AI service.'));
    const actors = [
      ['FaUtensils', t('Thực khách', 'Diners'), 'Web · Mobile', t(['Tìm quán, xem đánh giá', 'Nhận diện món từ ảnh', 'Thiết lập Taste DNA', 'Lập hành trình bằng AI'], ['Find restaurants, read reviews', 'Recognize dishes from photos', 'Set up Taste DNA', 'Plan journeys with AI'])],
      ['FaStore', t('Chủ quán', 'Owners'), t('Web quản trị', 'Admin web'), t(['Quản lý quán và thực đơn của mình', 'Theo dõi đánh giá về quán', 'Chỉ thấy dữ liệu quán mình'], ['Manage own restaurants and menus', 'Follow reviews of their restaurants', 'See only their own data'])],
      ['FaUserShield', t('Quản trị viên', 'Administrators'), t('Web quản trị', 'Admin web'), t(['Duyệt quán mới', 'Kiểm duyệt đánh giá', 'Quản lý người dùng, phân quyền', 'Theo dõi chất lượng dữ liệu'], ['Approve new restaurants', 'Moderate reviews', 'Manage users and permissions', 'Monitor data quality'])],
    ];
    for (let k = 0; k < 3; k++) {
      const x = 0.95 + k * 3.88, y = 2.2, w = 3.66, h = 2.95;
      box(s, x, y, w, h);
      await circleIcon(s, actors[k][0], x + 0.25, y + 0.25, 0.62);
      txt(s, actors[k][1], { x: x + 1.0, y: y + 0.22, w: 2.5, h: 0.4, fontSize: 20, bold: true });
      txt(s, actors[k][2], { x: x + 1.0, y: y + 0.62, w: 2.5, h: 0.28, fontSize: 12, color: TEAL, bold: true });
      txt(s, actors[k][3].map((b, i, a) => ({ text: b, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: x + 0.25, y: y + 1.07, w: 3.2, h: 1.75, fontSize: 15, paraSpaceAfter: 4, color: '2B355C' });
      arrow(s, x + w / 2, y + h + 0.03, x + w / 2, 5.5);
    }
    box(s, 0.95, 5.52, 11.42, 0.7, { fill: { color: NAVY }, line: { color: NAVY } });
    txt(s, t('Dùng chung: Core Service · Planning Service · AI Service · MongoDB', 'Shared: Core Service · Planning Service · AI Service · MongoDB'),
      { x: 1.1, y: 5.52, w: 11.1, h: 0.7, fontSize: 17, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    notes(s, 4);
  }
  // Slide 5 — architecture (card layout, like the template's "Architecture" page)
  {
    const s = add('GW_CARD', 2);
    s.addText(t('Kiến trúc tổng thể', 'System architecture'), { placeholder: 'title', lang: LANG });
    tag(s, sec[2], true);
    msg(s, t('Microservices phía sau một cổng API; dịch vụ AI tách riêng, chỉ nhận lời gọi nội bộ.', 'Microservices behind an API gateway; the AI service is isolated and only accepts internal calls.'), 1.55);
    const lx = 0.95, lw = 1.75, cx = 2.95, cw = 3.05, gap = 0.17;
    const rows = [
      [2.15, 0.68, t('Client', 'Clients'), [t('Web khách hàng · Next.js 14', 'Customer web · Next.js 14'), t('Web quản trị · Next.js 15', 'Admin web · Next.js 15'), 'Mobile · Expo / React Native']],
      [3.2, 0.6, t('Cổng API', 'API gateway'), [t('Nginx API Gateway: định tuyến · giới hạn tần suất · CORS', 'Nginx API gateway: routing · rate limiting · CORS')]],
      [4.17, 0.85, t('Dịch vụ', 'Services'), [t('Core Service (NestJS)\ntài khoản · quán · đánh giá · Taste DNA', 'Core Service (NestJS)\naccounts · restaurants · reviews · Taste DNA'), t('Planning Service (NestJS)\nlập và chỉnh lộ trình', 'Planning Service (NestJS)\nitinerary planning and editing'), t('AI Service (FastAPI)\nchỉ nội bộ · chỉ đọc gastro_core', 'AI Service (FastAPI)\ninternal only · read-only gastro_core')]],
      [5.42, 0.72, t('Dữ liệu', 'Data'), ['MongoDB · gastro_core', 'MongoDB · gastro_planning', t('Ngoài: Open-Meteo · Google OAuth · SMTP', 'External: Open-Meteo · Google OAuth · SMTP')]],
    ];
    const fills = ['E3F2FD', 'F1F3F8', 'E8EAF6', 'E8F5E9'];
    rows.forEach(([y, h, label, cells], r) => {
      txt(s, label, { x: lx, y, w: lw, h, fontSize: 15, bold: true, color: TEAL, valign: 'middle' });
      if (cells.length === 1) {
        box(s, cx, y, cw * 3 + gap * 2, h, { fill: { color: fills[r] }, line: { color: LINE } });
        txt(s, cells[0], { x: cx + 0.1, y, w: cw * 3 + gap * 2 - 0.2, h, fontSize: 14, bold: true, align: 'center', valign: 'middle' });
      } else cells.forEach((c, k) => {
        const x = cx + k * (cw + gap);
        const isAI = r === 2 && k === 2;
        box(s, x, y, cw, h, { fill: { color: isAI ? 'FCE4EC' : fills[r] }, line: { color: isAI ? 'D81B60' : LINE, width: isAI ? 1.25 : 0.75 } });
        const [a, b] = c.split('\n');
        txt(s, b ? [{ text: a, options: { bold: true, breakLine: true } }, { text: b, options: { fontSize: 11.5, color: MUTED } }] : a,
          { x: x + 0.08, y, w: cw - 0.16, h, fontSize: 14, bold: !b, align: 'center', valign: 'middle' });
      });
    });
    // arrows between tiers
    for (let k = 0; k < 3; k++) arrow(s, cx + k * (cw + gap) + cw / 2, 2.85, cx + k * (cw + gap) + cw / 2, 3.18);
    arrow(s, cx + cw / 2, 3.82, cx + cw / 2, 4.15); arrow(s, cx + cw + gap + cw / 2, 3.82, cx + cw + gap + cw / 2, 4.15);
    arrow(s, cx + cw / 2, 5.04, cx + cw / 2, 5.4); arrow(s, cx + cw + gap + cw / 2, 5.04, cx + cw + gap + cw / 2, 5.4);
    arrow(s, cx + 2 * (cw + gap) + cw / 2, 5.04, cx + 2 * (cw + gap) + cw / 2, 5.4, TEAL, 'dash');
    txt(s, t('Triển khai thử nghiệm: Vercel (Web) · Render (Core, Planning) · Modal (AI) · MongoDB Atlas · Expo EAS (Mobile)', 'Test deployment: Vercel (web) · Render (Core, Planning) · Modal (AI) · MongoDB Atlas · Expo EAS (mobile)'),
      { x: 0.95, y: 6.35, w: 11.5, h: 0.4, fontSize: 13, italic: true, color: MUTED, align: 'center', valign: 'middle' });
    notes(s, 5);
  }

  // ================= Part 3 =================
  pres.addSection({ title: sec[3] });
  // Slide 6 — technologies (card layout + logo grid, like the template's "Software Stack" pages)
  {
    const s = add('GW_CARD', 3);
    s.addText(t('Công nghệ chính', 'Key technologies'), { placeholder: 'title', lang: LANG });
    tag(s, sec[3], true);
    msg(s, t('Chọn công nghệ theo từng tầng: TypeScript cho ứng dụng và backend, Python cho AI.', 'Technologies chosen per layer: TypeScript for the apps and back end, Python for AI.'), 1.55);
    const groups = [
      ['Web', [['SiNextdotjs', '000000', 'Next.js 14 · 15', si], ['SiReact', '087EA4', 'React', si], ['SiTypescript', '3178C6', 'TypeScript', si], ['SiTailwindcss', '0891B2', 'Tailwind CSS', si]]],
      ['Mobile', [['SiExpo', '000020', 'Expo SDK 58', si], ['SiReact', '087EA4', 'React Native 0.88', si], ['SiExpo', '000020', 'Expo Router', si]]],
      ['Backend', [['SiNestjs', 'E0234E', 'NestJS 11', si], ['SiMongodb', '47A248', 'Mongoose', si], ['SiJsonwebtokens', '000000', 'JWT', si], ['SiNginx', '009639', 'Nginx', si]]],
      ['AI', [['SiFastapi', '009688', 'FastAPI', si], ['SiScikitlearn', 'F7931E', 'scikit-learn', si], ['FaImage', NAVY, 'YOLO11m', fa], ['SiHuggingface', 'E5A100', 'ViSoBERT', si], ['SiGoogle', '4285F4', 'OR-Tools', si]]],
      [t('Dữ liệu · Vận hành', 'Data · Operations'), [['SiMongodb', '47A248', 'MongoDB 7 · Atlas', si], ['SiDocker', '2496ED', 'Docker Compose', si], ['SiGithubactions', '2088FF', 'GitHub Actions', si], ['SiVercel', '000000', 'Vercel', si], ['SiRender', '000000', 'Render', si], ['FaCloud', NAVY, 'Modal', fa]]],
    ];
    for (let g = 0; g < 5; g++) {
      const x = 0.85 + g * 2.37, y = 2.12, w = 2.22, h = 4.7;
      box(s, x, y, w, h, { fill: { color: 'F6F8FD' }, line: { color: LINE } });
      txt(s, groups[g][0], { x: x + 0.1, y: y + 0.12, w: w - 0.2, h: 0.42, fontSize: 15, bold: true, align: 'center', valign: 'middle' });
      const items = groups[g][1];
      for (let i = 0; i < items.length; i++) {
        const [nm, col, label, set] = items[i];
        const iy = y + 0.7 + i * 0.64;
        s.addImage({ data: await ic(nm, col, set), x: x + 0.18, y: iy + 0.06, w: 0.42, h: 0.42, altText: label + ' logo' });
        txt(s, label, { x: x + 0.7, y: iy, w: w - 0.8, h: 0.54, fontSize: 13.5, valign: 'middle', color: '1A1A2E' });
      }
    }
    notes(s, 6);
  }
  // Slide 7 — components & communication
  {
    const s = add('GW_CONTENT', 3);
    s.addText(t('Vai trò các thành phần và cách giao tiếp', 'Component roles and communication'), { placeholder: 'title', lang: LANG });
    tag(s, sec[3]);
    msg(s, t('Mỗi dịch vụ sở hữu dữ liệu riêng; lời gọi nội bộ có khóa xác thực và có phương án dự phòng khi AI lỗi.', 'Each service owns its data; internal calls are authenticated, with a fallback when the AI fails.'));
    const blocks = [
      ['FaServer', 'Core Service', t(['Tài khoản, phân quyền', 'Nhà hàng, món, đánh giá', 'Yêu thích, Taste DNA', 'Nơi duy nhất ghi dữ liệu lõi'], ['Accounts, permissions', 'Restaurants, dishes, reviews', 'Favourites, Taste DNA', 'Sole writer of core data'])],
      ['FaCalendarDays', 'Planning Service', t(['Tạo và chỉnh lộ trình', 'Lấy quán ứng viên từ Core qua API nội bộ', 'Không đọc thẳng DB của Core'], ['Creates and edits itineraries', 'Fetches candidates from Core via internal API', 'Never reads Core’s database directly'])],
      ['FaBrain', 'AI Service', t(['Gợi ý, thời tiết', 'Nhận diện ảnh, cảm xúc', 'Tối ưu tuyến', 'Nhận lời gọi từ Core và Planning'], ['Recommendation, weather', 'Image recognition, sentiment', 'Route optimization', 'Called by Core and Planning'])],
    ];
    const xs = [0.95, 4.95, 8.95], w = 3.45, y = 2.2, h = 2.75;
    for (let k = 0; k < 3; k++) {
      box(s, xs[k], y, w, h, { fill: { color: k === 2 ? 'FCE4EC' : TINT }, line: { color: k === 2 ? 'D81B60' : TINT } });
      await circleIcon(s, blocks[k][0], xs[k] + 0.22, y + 0.2, 0.6, k === 2 ? 'D81B60' : NAVY);
      txt(s, blocks[k][1], { x: xs[k] + 0.95, y: y + 0.2, w: 2.4, h: 0.6, fontSize: 19, bold: true, valign: 'middle' });
      txt(s, blocks[k][2].map((b, i, a) => ({ text: b, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: xs[k] + 0.22, y: y + 0.95, w: w - 0.4, h: 1.7, fontSize: 14.5, paraSpaceAfter: 4, color: '2B355C' });
    }
    arrow(s, 4.93, 3.3, 4.42, 3.3); txt(s, t('API nội bộ', 'internal API'), { x: 4.25, y: 2.86, w: 0.9, h: 0.4, fontSize: 10, color: MUTED, align: 'center' });
    arrow(s, 8.42, 3.3, 8.93, 3.3); txt(s, t('khóa AI', 'AI key'), { x: 8.22, y: 2.86, w: 0.9, h: 0.4, fontSize: 10, color: MUTED, align: 'center' });
    const chips = [
      ['FaLock', t('Client → REST + JWT', 'Clients → REST + JWT')],
      ['FaKey', t('Nội bộ → khóa dịch vụ riêng', 'Internal → service-specific keys')],
      ['FaTriangleExclamation', t('AI lỗi hoặc > 3,5 giây → thuật toán dự phòng', 'AI error or > 3.5 s → fallback algorithm')],
    ];
    for (let k = 0; k < 3; k++) {
      const x = xs[k];
      box(s, x, 5.25, w, 0.9, { fill: { color: 'FFFFFF' }, line: { color: LINE } });
      await circleIcon(s, chips[k][0], x + 0.18, 5.4, 0.6, k === 2 ? GOLD : TEAL);
      txt(s, chips[k][1], { x: x + 0.9, y: 5.25, w: w - 1.0, h: 0.9, fontSize: 14, bold: true, valign: 'middle' });
    }
    notes(s, 7);
  }

  // ================= Part 4 =================
  pres.addSection({ title: sec[4] });
  // Slide 8 — explore & restaurant detail
  {
    const s = add('GW_CONTENT', 4);
    s.addText(t('Khám phá, tìm kiếm và xem chi tiết nhà hàng', 'Discovering, searching and viewing restaurants'), { placeholder: 'title', lang: LANG });
    tag(s, sec[4]);
    msg(s, t('Người dùng tìm được quán phù hợp nhanh, và thông tin hiển thị là thông tin thật.', 'Users find a suitable restaurant quickly, and what they see is real information.'));
    const steps = [
      t('Trang chủ', 'Home'),
      t('Khám phá: từ khóa, loại món, điểm, đang mở cửa, sắp xếp', 'Explore: keyword, cuisine, rating, open now, sorting'),
      t('Chi tiết quán: thông tin, thực đơn, bản đồ, đánh giá', 'Detail: information, menu, map, reviews'),
      t('Yêu thích · viết đánh giá', 'Favourite · write a review'),
    ];
    steps.forEach((st, k) => {
      const y = 2.2 + k * 0.66;
      s.addShape(pres.shapes.OVAL, { x: 0.95, y: y + 0.05, w: 0.45, h: 0.45, fill: { color: NAVY }, line: { color: NAVY } });
      txt(s, String(k + 1), { x: 0.95, y: y + 0.05, w: 0.45, h: 0.45, fontSize: 15, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
      txt(s, st, { x: 1.55, y, w: 4.45, h: 0.56, fontSize: 15, valign: 'middle' });
    });
    txt(s, [
      { text: t('1 đánh giá / tài khoản / quán; AI phân tích cảm xúc nội dung', '1 review per account per restaurant; AI sentiment analysis'), options: { bullet: true, breakLine: true } },
      { text: t('Thiếu dữ liệu → hiển thị "Chưa có…", không tự điền', 'Missing data → "Not available yet", never filled in'), options: { bullet: true } },
    ], { x: 0.95, y: 4.92, w: 5.15, h: 0.85, fontSize: 14, paraSpaceAfter: 4, color: '2B355C' });
    txt(s, t('Dữ liệu triển khai thử nghiệm 14/12/2026: 134 quán công khai, trong đó 30 quán demo có nhãn "(Demo)".', 'Test deployment, 14 Dec 2026: 134 public restaurants, 30 of them demo records labelled "(Demo)".'),
      { x: 0.95, y: 5.8, w: 5.15, h: 0.5, fontSize: 11.5, italic: true, color: MUTED });
    const e = fit(IMG + '/shot_explore.png', 6.05, 2.1);
    shot(s, IMG + '/shot_explore.png', 6.35, 2.2, e.w, e.h, t('Ảnh chụp kết quả tìm kiếm phở trên trang Khám phá', 'Screenshot of search results for pho on the Explore page'));
    const d = fit(IMG + '/shot_detail2.png', 6.05, 1.85);
    shot(s, IMG + '/shot_detail2.png', 6.35, 2.2 + e.h + 0.17, d.w, d.h, t('Ảnh chụp trang chi tiết quán Phở Bắc Hải', 'Screenshot of the restaurant detail page'));
    caption(s, t('Ảnh chụp Web khách hàng (Production), 14/12/2026', 'Customer web screenshots (production), 14 Dec 2026'), 6.35, 2.2 + e.h + 0.17 + d.h + 0.03, 6.05);
    notes(s, 8);
  }
  // Slide 9 — AI dish recognition
  {
    const s = add('GW_CONTENT', 4);
    s.addText(t('AI nhận diện món ăn từ ảnh và gợi ý quán', 'AI dish recognition and restaurant suggestions'), { placeholder: 'title', lang: LANG });
    tag(s, sec[4]);
    msg(s, t('Từ một bức ảnh, hệ thống nhận diện món và gợi ý quán; ảnh không rõ thì từ chối, không đoán.', 'From one photo, the system names the dish and suggests restaurants; unclear photos are rejected.'));
    const pipe = [t('Ảnh món ăn', 'Food photo'), t('Kiểm tra định dạng, dung lượng', 'Format and size check'), t('YOLO11m · ngưỡng 0,45', 'YOLO11m · threshold 0.45'), t('Tên món + quán phục vụ', 'Dish name + restaurants')];
    pipe.forEach((p, k) => {
      const x = 0.95 + k * 2.92;
      s.addShape(pres.shapes.CHEVRON, { x, y: 2.2, w: 2.95, h: 0.62, fill: { color: k === 2 ? NAVY : TINT }, line: { color: k === 2 ? NAVY : LINE } });
      txt(s, p, { x: x + 0.38, y: 2.2, w: 2.2, h: 0.62, fontSize: 13, bold: true, color: k === 2 ? 'FFFFFF' : NAVY, align: 'center', valign: 'middle' });
    });
    txt(s, t('5 món: Phở · Bún · Bánh mì · Gỏi cuốn · Bột chiên', '5 dishes: pho · bun · banh mi · goi cuon · bot chien'), { x: 0.95, y: 3.05, w: 5.6, h: 0.38, fontSize: 15, bold: true });
    const stats = [['66%', t('đúng', 'correct'), '1F9D55'], ['11%', t('sai', 'wrong'), 'C0392B'], ['23%', t('từ chối', 'rejected'), WARN]];
    stats.forEach(([v, l, c], k) => {
      const x = 0.95 + k * 1.88;
      box(s, x, 3.5, 1.72, 1.25, { fill: { color: 'FFFFFF' }, line: { color: LINE } });
      txt(s, v, { x, y: 3.55, w: 1.72, h: 0.72, fontSize: 36, bold: true, color: c, align: 'center', valign: 'middle' });
      txt(s, l, { x, y: 4.25, w: 1.72, h: 0.4, fontSize: 14, color: MUTED, align: 'center' });
    });
    txt(s, t('Tập test 100 ảnh, xử lý giống bản triển khai · khoảng 0,1 giây/ảnh (CPU)', '100 test images, processed as deployed · ~0.1 s per image (CPU)'), { x: 0.95, y: 4.82, w: 5.6, h: 0.35, fontSize: 12, italic: true, color: MUTED });
    box(s, 0.95, 5.25, 5.6, 1.0, { fill: { color: WARNBG }, line: { color: 'F2D49B' } });
    txt(s, [{ text: t('Dinh dưỡng chính thức: 0/5 món đủ dữ liệu', 'Official nutrition: 0 of 5 dishes qualify'), options: { bold: true, breakLine: true } },
      { text: t('Giao diện ghi rõ "chưa có dữ liệu chính thức"; số tham khảo chỉ hiện khi người dùng bật.', 'The UI says "no official data yet"; reference values only appear when the user turns them on.') }],
    { x: 1.1, y: 5.3, w: 5.3, h: 0.9, fontSize: 13, color: '5C3A06', valign: 'middle' });
    caption(s, t('Màn hình tải ảnh (Production). Ảnh kết quả nhận diện: chụp khi tổng duyệt (A09).', 'Upload screen (production). Recognition result: capture at rehearsal (A09).'), 6.85, 3.05, 5.55);
    const a = fit(IMG + '/shot_ainutri.png', 5.55, 2.95);
    shot(s, IMG + '/shot_ainutri.png', 6.85, 3.33, a.w, a.h, t('Ảnh chụp màn hình tải ảnh món ăn', 'Screenshot of the food photo upload screen'));
    notes(s, 9);
  }
  // Slide 10 — Taste DNA
  {
    const s = add('GW_CONTENT', 4);
    s.addText(t('Taste DNA và cá nhân hóa', 'Taste DNA and personalization'), { placeholder: 'title', lang: LANG });
    tag(s, sec[4]);
    msg(s, t('Hồ sơ khẩu vị 6 chiều giúp gợi ý đúng người, và tự điều chỉnh theo đánh giá của chính người dùng.', 'A six-dimension taste profile personalizes recommendations and adapts to the user’s own reviews.'));
    txt(s, t('6 chiều khẩu vị', 'Six taste dimensions'), { x: 0.95, y: 2.2, w: 3.9, h: 0.4, fontSize: 16, bold: true });
    const dims = t(['Cay', 'Ngọt', 'Chua', 'Mặn', 'Đậm vị (umami)', 'Đắng'], ['Spicy', 'Sweet', 'Sour', 'Salty', 'Umami', 'Bitter']);
    dims.forEach((d0, k) => {
      const x = 0.95 + (k % 2) * 1.98, y = 2.68 + Math.floor(k / 2) * 0.62;
      box(s, x, y, 1.86, 0.5, { fill: { color: NAVY }, line: { color: NAVY }, rectRadius: 0.25 });
      txt(s, d0, { x, y, w: 1.86, h: 0.5, fontSize: 14, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    });
    txt(s, [{ text: t('Thiết lập bằng trắc nghiệm hoặc chỉnh tay', 'Set up via a short quiz or manual adjustment'), options: { bullet: true, breakLine: true } },
      { text: t('Cập nhật dần sau mỗi đánh giá', 'Updated gradually after each review'), options: { bullet: true } }],
    { x: 0.95, y: 4.65, w: 3.9, h: 0.95, fontSize: 14, paraSpaceAfter: 4, color: '2B355C' });
    // hybrid diagram
    txt(s, t('Gợi ý Hybrid: 4 yếu tố', 'Hybrid recommendation: 4 signals'), { x: 5.15, y: 2.2, w: 3.9, h: 0.4, fontSize: 16, bold: true });
    const fac = t(['Khẩu vị', 'Người dùng tương tự (SVD)', 'Thời tiết hiện tại', 'Khoảng cách'], ['Taste match', 'Similar users (SVD)', 'Current weather', 'Distance']);
    fac.forEach((f, k) => {
      const y = 2.68 + k * 0.62;
      box(s, 5.15, y, 2.3, 0.5, { fill: { color: TINT }, line: { color: LINE } });
      txt(s, f, { x: 5.2, y, w: 2.2, h: 0.5, fontSize: 12.5, bold: true, align: 'center', valign: 'middle' });
      arrow(s, 7.47, y + 0.25, 7.95, 3.85);
    });
    box(s, 7.97, 3.35, 1.1, 1.0, { fill: { color: NAVY }, line: { color: NAVY } });
    txt(s, t('Gợi ý', 'Ranked list'), { x: 7.97, y: 3.35, w: 1.1, h: 1.0, fontSize: 13, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    box(s, 5.15, 5.25, 3.92, 0.9, { fill: { color: WARNBG }, line: { color: 'F2D49B' } });
    txt(s, t('Người dùng mới (chưa có lịch sử): chưa dùng yếu tố hành vi, dựa vào khẩu vị và ngữ cảnh.', 'New users (no history): the behavioural signal is not used yet; taste and context only.'),
      { x: 5.28, y: 5.25, w: 3.7, h: 0.9, fontSize: 12.5, color: '5C3A06', valign: 'middle' });
    await ph(s, 9.35, 2.2, 3.05, 1.95, t('Ảnh Web: trang Thiết lập khẩu vị (A11), cần đăng nhập, chụp khi tổng duyệt', 'Web: taste settings page (A11), needs login, capture at rehearsal'));
    await ph(s, 9.35, 4.3, 3.05, 1.95, t('Ảnh Mobile: radar Taste DNA (A12), chụp khi tổng duyệt', 'Mobile: Taste DNA radar (A12), capture at rehearsal'));
    notes(s, 10);
  }
  // Slide 11 — AI planner
  {
    const s = add('GW_CONTENT', 4);
    s.addText(t('AI Planner: lập hành trình ẩm thực', 'AI Planner: planning a food journey'), { placeholder: 'title', lang: LANG });
    tag(s, sec[4]);
    msg(s, t('Từ một yêu cầu bằng lời, hệ thống lập hành trình nhiều quán trong đúng ngân sách và khung giờ.', 'From a plain-language request, the system plans a multi-stop journey within budget and time window.'));
    txt(s, [{ text: t('Đầu vào: ', 'Input: '), options: { bold: true } }, { text: t('mô tả · ngân sách · giờ bắt đầu, kết thúc · vị trí · phương tiện', 'description · budget · start and end time · location · transport') }],
      { x: 0.95, y: 2.2, w: 5.95, h: 0.5, fontSize: 14.5, valign: 'middle' });
    const flow = [
      [t('Lấy quán ứng viên + Taste DNA', 'Fetch candidates + Taste DNA'), 'Core'],
      [t('Chấm điểm mức phù hợp', 'Score suitability'), 'Planning'],
      [t('Tối ưu tuyến có khung giờ (TSPTW)', 'Optimize route with time windows (TSPTW)'), 'AI'],
      [t('Lưu, hiển thị lịch trình và bản đồ', 'Save; show schedule and map'), 'Planning'],
    ];
    flow.forEach(([a, b], k) => {
      const y = 2.8 + k * 0.6;
      box(s, 0.95, y, 4.65, 0.48, { fill: { color: k === 2 ? 'FCE4EC' : TINT }, line: { color: k === 2 ? 'D81B60' : LINE } });
      txt(s, a, { x: 1.1, y, w: 4.4, h: 0.48, fontSize: 14, bold: true, valign: 'middle' });
      box(s, 5.7, y + 0.07, 1.2, 0.34, { fill: { color: 'FFFFFF' }, line: { color: LINE }, rectRadius: 0.17 });
      txt(s, b, { x: 5.7, y: y + 0.07, w: 1.2, h: 0.34, fontSize: 11, color: TEAL, bold: true, align: 'center', valign: 'middle' });
      if (k < 3) arrow(s, 3.27, y + 0.49, 3.27, y + 0.59);
    });
    txt(s, [{ text: t('Mobile: thêm, xóa, đổi thứ tự điểm dừng và tính lại', 'Mobile: add, remove, reorder stops and recalculate'), options: { bullet: true, breakLine: true } },
      { text: t('Web: tạo, xem và xác nhận lộ trình', 'Web: create, view and confirm'), options: { bullet: true } }],
    { x: 0.95, y: 5.22, w: 5.95, h: 0.62, fontSize: 14, paraSpaceAfter: 2, color: '2B355C' });
    txt(s, t('AI lỗi hoặc quá 3,5 giây → thuật toán tham lam (Greedy) vẫn trả lộ trình.', 'AI error or > 3.5 s → a greedy algorithm still returns an itinerary.'), { x: 0.95, y: 5.88, w: 5.95, h: 0.38, fontSize: 12, italic: true, color: MUTED });
    const p = fit(IMG + '/shot_planner.png', 5.35, 2.92);
    shot(s, IMG + '/shot_planner.png', 7.1, 2.2, p.w, p.h, t('Ảnh chụp form AI Planner', 'Screenshot of the AI Planner form'));
    caption(s, t('Form AI Planner (Production), 14/12/2026', 'AI Planner form (production), 14 Dec 2026'), 7.1, 2.2 + p.h + 0.03, 5.35);
    await ph(s, 7.1, 2.2 + p.h + 0.32, 5.35, 6.27 - (2.2 + p.h + 0.32), t('Ảnh chi tiết lộ trình: điểm dừng, giờ đến, bản đồ (A14), chụp khi tổng duyệt', 'Itinerary detail: stops, arrival times, map (A14), capture at rehearsal'));
    notes(s, 11);
  }
  // Slide 12 — mobile & admin
  {
    const s = add('GW_CONTENT', 4);
    s.addText(t('Ứng dụng Mobile và vai trò quản trị', 'Mobile app and the administrator’s role'), { placeholder: 'title', lang: LANG });
    tag(s, sec[4]);
    msg(s, t('Mobile mang các luồng chính lên điện thoại; trang quản trị giữ cho dữ liệu và nội dung được kiểm soát.', 'Mobile brings the main flows to the phone; the admin app keeps data and content under control.'));
    // mobile card
    box(s, 0.95, 2.2, 6.6, 3.75);
    await circleIcon(s, 'FaMobileScreen', 1.15, 2.35, 0.55);
    txt(s, 'Mobile · Expo / React Native', { x: 1.85, y: 2.35, w: 5.5, h: 0.55, fontSize: 17, bold: true, valign: 'middle' });
    const feats = t(['Trang chủ gợi ý', 'Khám phá, chi tiết', 'Viết đánh giá', 'Taste DNA radar', 'AI Planner', 'Chỉnh lộ trình', 'Trợ lý AI', 'Yêu thích, 2FA'],
      ['Personalized home', 'Explore, details', 'Reviews', 'Taste DNA radar', 'AI Planner', 'Itinerary editing', 'AI assistant', 'Favourites, 2FA']);
    feats.forEach((f, k) => {
      const x = 1.15 + (k % 4) * 1.57, y = 3.05 + Math.floor(k / 4) * 0.46;
      box(s, x, y, 1.5, 0.38, { fill: { color: 'FFFFFF' }, line: { color: LINE }, rectRadius: 0.19 });
      txt(s, f, { x: x + 0.03, y, w: 1.44, h: 0.38, fontSize: 11, align: 'center', valign: 'middle' });
    });
    for (let k = 0; k < 3; k++) await ph(s, 1.15 + k * 2.1, 4.08, 1.95, 1.72, t(['Trang chủ (A15)', 'Chi tiết lộ trình (A15)', 'Trợ lý AI (A15)'][k], ['Home (A15)', 'Itinerary detail (A15)', 'AI assistant (A15)'][k]));
    // admin card
    box(s, 7.75, 2.2, 4.65, 3.75);
    await circleIcon(s, 'FaUserShield', 7.95, 2.35, 0.55);
    txt(s, t('Quản trị · Next.js 15', 'Admin · Next.js 15'), { x: 8.65, y: 2.35, w: 3.6, h: 0.55, fontSize: 17, bold: true, valign: 'middle' });
    txt(s, t(['Phân quyền chi tiết theo nhóm', 'Duyệt quán · kiểm duyệt đánh giá', 'Chất lượng dữ liệu', 'Chủ quán chỉ sửa quán của mình'], ['Fine-grained permission groups', 'Restaurant approval · moderation', 'Data quality', 'Owners edit only their own'])
      .map((b, i, a) => ({ text: b, options: { bullet: true, breakLine: i < a.length - 1 } })), { x: 7.95, y: 3.02, w: 4.3, h: 1.35, fontSize: 13, paraSpaceAfter: 2, color: '2B355C' });
    await ph(s, 7.95, 4.45, 4.25, 1.35, t('Ảnh trang quản trị (A16)', 'Admin screenshot (A16)'));
    txt(s, t('Trên Mobile, nhận diện ảnh đang ở dạng mô phỏng; đặt bàn và thông báo mới có giao diện.', 'On mobile, image recognition is simulated; booking and notifications are interface-only.'),
      { x: 0.95, y: 6.0, w: 11.45, h: 0.32, fontSize: 12, italic: true, color: WARN });
    notes(s, 12);
  }

  // ================= Part 5 =================
  pres.addSection({ title: sec[5] });
  // Slide 13 — testing
  {
    const s = add('GW_CONTENT', 5);
    s.addText(t('Chiến lược và kết quả kiểm thử', 'Testing strategy and results'), { placeholder: 'title', lang: LANG });
    tag(s, sec[5]);
    msg(s, t('Mọi thay đổi đều qua CI tự động trước khi merge.', 'Every change passes automated CI before it is merged.'));
    box(s, 0.95, 2.2, 4.3, 1.75, { fill: { color: NAVY }, line: { color: NAVY } });
    txt(s, t('1.683', '1,683'), { x: 0.95, y: 2.28, w: 4.3, h: 1.0, fontSize: 54, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    txt(s, t('test tự động đạt trên nhánh main của 5 repository', 'automated tests passing on main across 5 repositories'), { x: 1.1, y: 3.25, w: 4.0, h: 0.6, fontSize: 13.5, color: 'FFFFFF', align: 'center' });
    txt(s, [
      { text: t('Mỗi thay đổi = 1 pull request; chỉ merge khi CI đạt (lint, type-check, build, test)', 'One pull request per change; merged only when CI passes (lint, type check, build, tests)'), options: { bullet: true, breakLine: true } },
      { text: t('Mobile: E2E 11 bước qua Gateway (đăng ký → tạo và xác nhận lộ trình)', 'Mobile: 11-step E2E through the gateway (register → generate and confirm itinerary)'), options: { bullet: true, breakLine: true } },
      { text: t('E2E trình duyệt (Edge) 45/45 cho Web khách hàng và quản trị, chạy cục bộ trên MongoDB tạm', 'Browser E2E (Edge) 45/45 for customer and admin web, run locally on a temporary MongoDB'), options: { bullet: true } },
    ], { x: 0.95, y: 4.1, w: 4.3, h: 2.2, fontSize: 13, paraSpaceAfter: 5, color: '2B355C' });
    s.addChart(pres.charts.BAR, [{ name: t('Số test', 'Tests'), labels: ['Backend', t('Web khách hàng', 'Customer web'), t('Web quản trị', 'Admin web'), 'Mobile', 'AI'], values: [912, 241, 213, 86, 231] }], Object.assign({
      x: 5.55, y: 2.15, w: 6.85, h: 4.15, barDir: 'bar', chartColors: [NAVY], showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: NAVY, dataLabelFontSize: 13, dataLabelFormatCode: '#,##0',
      showTitle: true, title: t('Test tự động trên CI, nhánh main, 14/12/2026 (tất cả đạt)', 'Automated tests in CI, main branch, 14 Dec 2026 (all passing)'), titleFontSize: 13, titleColor: NAVY,
      catAxisLabelColor: '2B355C', catAxisLabelFontSize: 13, valAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: false, catAxisOrientation: 'maxMin', barGapWidthPct: 60,
    }, chartFont));
    notes(s, 13);
  }
  // Slide 14 — AI evaluation
  {
    const s = add('GW_CONTENT', 5);
    s.addText(t('Đánh giá mô hình AI và giới hạn đo lường', 'AI evaluation and measurement limits'), { placeholder: 'title', lang: LANG });
    tag(s, sec[5]);
    msg(s, t('Tách bạch số đo trên dữ liệu thật và số đo trên dữ liệu tổng hợp.', 'Measurements on real data are kept separate from measurements on synthetic data.'));
    // left: real data
    box(s, 0.95, 2.2, 5.55, 3.25, { fill: { color: 'FFFFFF' }, line: { color: LINE } });
    box(s, 1.15, 2.35, 1.75, 0.36, { fill: { color: '1F9D55' }, line: { color: '1F9D55' }, rectRadius: 0.18 });
    txt(s, t('DỮ LIỆU THẬT', 'REAL DATA'), { x: 1.15, y: 2.35, w: 1.75, h: 0.36, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    txt(s, t('Nhận diện ảnh · tập test 100 ảnh', 'Recognition · 100 test images'), { x: 3.0, y: 2.33, w: 3.4, h: 0.4, fontSize: 14, bold: true, valign: 'middle' });
    s.addChart(pres.charts.BAR, [
      { name: t('Đúng', 'Correct'), labels: [''], values: [66] }, { name: t('Sai', 'Wrong'), labels: [''], values: [11] }, { name: t('Từ chối', 'Rejected'), labels: [''], values: [23] }],
    Object.assign({ x: 1.1, y: 2.85, w: 5.25, h: 1.55, barDir: 'bar', barGrouping: 'percentStacked', chartColors: ['1F9D55', 'C0392B', 'E0A030'], showValue: true, dataLabelPosition: 'ctr', dataLabelColor: 'FFFFFF', dataLabelFontSize: 14, dataLabelFontBold: true, dataLabelFormatCode: '0"%"',
      valAxisHidden: true, catAxisHidden: true, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, showLegend: true, legendPos: 'b', legendFontSize: 12, legendColor: '2B355C', barGapWidthPct: 40 }, chartFont));
    txt(s, t('Tiền xử lý CLAHE làm giảm độ chính xác: 70% → 66% (đã ghi nhận, chưa thay đổi).', 'CLAHE pre-processing lowers accuracy: 70% → 66% (recorded, not yet changed).'), { x: 1.15, y: 4.5, w: 5.2, h: 0.8, fontSize: 13, color: '2B355C' });
    // right: synthetic
    box(s, 6.85, 2.2, 5.55, 3.25, { fill: { color: 'FFFFFF' }, line: { color: LINE } });
    box(s, 7.05, 2.35, 2.25, 0.36, { fill: { color: WARN }, line: { color: WARN }, rectRadius: 0.18 });
    txt(s, t('DỮ LIỆU TỔNG HỢP', 'SYNTHETIC DATA'), { x: 7.05, y: 2.35, w: 2.25, h: 0.36, fontSize: 11, bold: true, color: 'FFFFFF', align: 'center', valign: 'middle' });
    txt(s, t('Gợi ý Hybrid so với baseline', 'Hybrid vs. baseline'), { x: 9.4, y: 2.33, w: 2.9, h: 0.4, fontSize: 14, bold: true, valign: 'middle' });
    s.addChart(pres.charts.BAR, [
      { name: 'Baseline', labels: ['NDCG@10', 'MAP@10'], values: [0.793, 0.658] }, { name: 'Hybrid', labels: ['NDCG@10', 'MAP@10'], values: [0.916, 0.778] }],
    Object.assign({ x: 7.0, y: 2.8, w: 5.25, h: 2.1, barDir: 'col', chartColors: ['9AA5C4', NAVY], showValue: true, dataLabelPosition: 'outEnd', dataLabelColor: '2B355C', dataLabelFontSize: 12, dataLabelFormatCode: '0.000',
      valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 1.1, valGridLine: { style: 'none' }, catGridLine: { style: 'none' }, catAxisLabelColor: '2B355C', catAxisLabelFontSize: 12, showLegend: true, legendPos: 'r', legendFontSize: 12, legendColor: '2B355C', barGapWidthPct: 70 }, chartFont));
    txt(s, t('22 quán giả lập, 10 hồ sơ; vi phạm chế độ ăn: 0. Không phải kết quả trên người dùng thật.', '22 simulated restaurants, 10 profiles; dietary violations: 0. Not results on real users.'), { x: 7.05, y: 4.92, w: 5.2, h: 0.48, fontSize: 12, italic: true, color: MUTED });
    box(s, 0.95, 5.6, 11.45, 0.66, { fill: { color: TINT }, line: { color: TINT } });
    txt(s, [{ text: t('Chưa đo: ', 'Not yet measured: '), options: { bold: true } }, { text: t('độ chính xác phân tích cảm xúc · trợ lý NLU · thời gian giải tối ưu tuyến trên dữ liệu thật · phản hồi người dùng thật', 'sentiment accuracy · NLU assistant · route-solving time on real data · feedback from real users') }],
      { x: 1.15, y: 5.6, w: 11.1, h: 0.66, fontSize: 13.5, valign: 'middle' });
    notes(s, 14);
  }

  // ================= Part 6 =================
  pres.addSection({ title: sec[6] });
  // Slide 15 — results & contributions
  {
    const s = add('GW_CONTENT', 6);
    s.addText(t('Kết quả đạt được và đóng góp', 'Results and contributions'), { placeholder: 'title', lang: LANG });
    tag(s, sec[6]);
    msg(s, t('Hệ thống hoàn chỉnh, chạy được từ đầu đến cuối, theo nguyên tắc không trình bày dữ liệu giả.', 'A complete end-to-end system, built on the principle of never presenting fabricated data.'));
    const res = [['5', t('repository: Web, Admin, Mobile, Backend (2 service), AI', 'repositories: web, admin, mobile, back end (2 services), AI')],
      ['4', t('nền tảng triển khai thử nghiệm: Vercel, Render, Modal, MongoDB Atlas', 'test-deployment platforms: Vercel, Render, Modal, MongoDB Atlas')],
      ['5/5', t('repository có CI đạt trên nhánh main', 'repositories with passing CI on main')]];
    res.forEach(([v, l], k) => {
      const x = 0.95 + k * 3.88;
      box(s, x, 2.2, 3.66, 1.12, { fill: { color: NAVY }, line: { color: NAVY } });
      txt(s, v, { x: x + 0.15, y: 2.2, w: 1.05, h: 1.12, fontSize: 30, bold: true, color: GOLD, align: 'center', valign: 'middle' });
      txt(s, l, { x: x + 1.25, y: 2.2, w: 2.3, h: 1.12, fontSize: 12.5, color: 'FFFFFF', valign: 'middle' });
    });
    const con = [
      ['FaWandMagicSparkles', t('Kết hợp nhận diện ảnh, Taste DNA và ngữ cảnh thời tiết trong một luồng gợi ý', 'Image recognition, Taste DNA and weather context in one recommendation flow')],
      ['FaRoute', t('Lập hành trình có ràng buộc thời gian và ngân sách, có cơ chế dự phòng', 'Journey planning under time and budget constraints, with a fallback')],
      ['FaShieldHalved', t('"Không bịa dữ liệu": thiếu thì báo thiếu; số tham khảo tách khỏi số chính thức', '"No fabricated data": missing data is reported; reference values kept apart from official ones')],
      ['FaUserLock', t('Phân quyền quản trị chi tiết, tách quyền chủ quán và quản trị viên', 'Fine-grained admin permissions separating owners from administrators')],
    ];
    for (let k = 0; k < 4; k++) {
      const x = 0.95 + (k % 2) * 5.85, y = 3.55 + Math.floor(k / 2) * 1.37;
      box(s, x, y, 5.6, 1.22);
      await circleIcon(s, con[k][0], x + 0.25, y + 0.28, 0.66, TEAL);
      txt(s, con[k][1], { x: x + 1.12, y, w: 4.33, h: 1.22, fontSize: 14.5, valign: 'middle' });
    }
    notes(s, 15);
  }
  // Slide 16 — limitations & future work
  {
    const s = add('GW_CONTENT', 6);
    s.addText(t('Hạn chế và hướng phát triển', 'Limitations and future work'), { placeholder: 'title', lang: LANG });
    tag(s, sec[6]);
    msg(s, t('Mỗi hạn chế hiện tại có một hướng phát triển tương ứng.', 'Each current limitation has a matching direction for future work.'));
    txt(s, t('Hạn chế', 'Limitation'), { x: 0.95, y: 2.12, w: 5.3, h: 0.34, fontSize: 15, bold: true, color: WARN });
    txt(s, t('Hướng phát triển', 'Future work'), { x: 7.1, y: 2.12, w: 5.3, h: 0.34, fontSize: 15, bold: true, color: '1F7A45' });
    const rows = t([
      ['Nhận diện 5 món, đúng 66%', 'Mở rộng tập món; so sánh mô hình mới (RF-DETR) trên cùng bộ test'],
      ['Chưa món nào có dinh dưỡng chính thức', 'Cân công thức thực tế; dùng nguồn dữ liệu có giấy phép rõ'],
      ['Còn 30 quán demo; backend còn tự điền một số trường mặc định', 'Nhập dữ liệu quán thật có kiểm duyệt; trả giá trị rỗng khi thiếu'],
      ['Mobile: nhận diện ảnh mô phỏng; chưa có đặt bàn, thông báo', 'Camera thật trên Mobile; API đặt bàn và thông báo'],
      ['Chưa có sao lưu tự động; chưa đánh giá với người dùng thật', 'Hoàn thiện vận hành (sao lưu, giám sát); khảo sát người dùng'],
    ], [
      ['Recognizes 5 dishes, 66% correct', 'Expand the catalogue; compare a newer model (RF-DETR) on the same test set'],
      ['No dish has official nutrition data yet', 'Weigh real recipes; use data sources with clear licences'],
      ['30 demo restaurants remain; the back end still fills some default values', 'Import moderated real data; return empty values when data is missing'],
      ['Mobile: simulated recognition; no booking or notifications', 'Real camera on mobile; booking and notification APIs'],
      ['No automated backups; no evaluation with real users', 'Complete operations (backups, monitoring); run a user study'],
    ]);
    rows.forEach(([a, b], k) => {
      const y = 2.5 + k * 0.76;
      box(s, 0.95, y, 5.6, 0.66, { fill: { color: 'FBEDE4' }, line: { color: 'FBEDE4' } });
      txt(s, a, { x: 1.1, y, w: 5.3, h: 0.66, fontSize: 13.5, valign: 'middle', color: '4A2A12' });
      arrow(s, 6.6, y + 0.33, 7.05, y + 0.33, MUTED);
      box(s, 7.1, y, 5.3, 0.66, { fill: { color: 'E6F4EC' }, line: { color: 'E6F4EC' } });
      txt(s, b, { x: 7.25, y, w: 5.0, h: 0.66, fontSize: 13.5, valign: 'middle', color: '15402A' });
    });
    notes(s, 16);
  }
  // Slide 17 — thanks & demo (template "Thank you" / "Demonstration" layout)
  {
    const s = add('GW_SECTION', 6);
    s.addText(t('Cảm ơn quý thầy cô đã lắng nghe', 'Thank you for your attention'), { placeholder: 'title', lang: LANG });
    s.addText(t('Tiếp theo: Demo trực tiếp · Web và Mobile · 15 phút', 'Next: live demonstration · web and mobile · 15 minutes'), { placeholder: 'body', lang: LANG });
    notes(s, 17);
  }

  const file = path.join(OUTDIR, `GastroWise_Thesis_Presentation_${lang.toUpperCase()}.pptx`);
  await pres.writeFile({ fileName: file });
  await applyTheme(file, THEME);
  console.log('wrote', file);
}

(async () => { await build('vi'); await build('en'); })().catch(e => { console.error(e); process.exit(1); });
