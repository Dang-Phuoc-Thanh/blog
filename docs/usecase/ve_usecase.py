# Vẽ sơ đồ use case ra SVG. Chạy: python ve_usecase.py usecase.svg
# Muốn thêm/bớt chức năng: sửa danh sách "blocks" bên dưới.
import sys, html
out = sys.argv[1]

blocks = [
  ("Khách", "#F97316", "Chức năng của Khách", [
    "Xem trang chủ", "Xem danh sách bài viết", "Xem chi tiết bài viết", "Xem bài theo danh mục",
    "Xem trang tác giả", "Tìm kiếm & lọc bài viết", "Chia sẻ bài viết", "Đăng ký nhận bản tin",
    "Gửi liên hệ / hợp tác", "Đăng ký tài khoản", "Đăng nhập"]),
  ("Thành viên", "#3B82F6", "Chức năng của Thành viên", [
    "Thả tim bài viết", "Bình luận bài viết", "Xoá bình luận của mình", "Sửa hồ sơ & đổi avatar", "Đăng xuất"]),
  ("Tác giả", "#10B981", "Chức năng của Tác giả", [
    "Viết bài (rich text, ảnh bìa)", "Lưu nháp / đăng bài", "Thiết lập SEO & khối CTA", "Sửa / xoá bài của mình"]),
  ("Admin", "#8B5CF6", "Chức năng của Admin", [
    "Xem dashboard thống kê", "Quản lý tất cả bài viết", "Quản lý danh mục & tag", "Quản lý bình luận",
    "Quản lý người dùng & phân quyền", "Xem & xuất danh sách bản tin (CSV)", "Xem hộp thư liên hệ"]),
]

W = 980
STEP, UH, UW = 50, 38, 300
ACT_X, BOX_X, UC_CX = 110, 300, 560
top = 90
svg = []
e = html.escape
def t(x, y, s, size=15, weight=400, anchor="middle", fill="#1F2937"):
    svg.append(f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{fill}">{e(s)}</text>')

def actor(x, y, name, color):
    # y = tâm thân người
    svg.append(f'<g stroke="#1F2937" stroke-width="2" fill="none" stroke-linecap="round">'
               f'<circle cx="{x}" cy="{y-30}" r="11" fill="#fff"/>'
               f'<line x1="{x}" y1="{y-19}" x2="{x}" y2="{y+10}"/>'
               f'<line x1="{x-18}" y1="{y-8}" x2="{x+18}" y2="{y-8}"/>'
               f'<line x1="{x}" y1="{y+10}" x2="{x-14}" y2="{y+32}"/>'
               f'<line x1="{x}" y1="{y+10}" x2="{x+14}" y2="{y+32}"/></g>')
    t(x, y + 54, name, 16, 700, fill=color)

y = top + 70
layout = []
for name, color, label, ucs in blocks:
    ys = [y + i * STEP for i in range(len(ucs))]
    layout.append((name, color, label, ucs, ys))
    y = ys[-1] + STEP + 44
H = ys[-1] + UH + 40

bg, lines, ell, acts = [], [], [], []
# vùng hệ thống
bg.append(f'<rect x="{BOX_X}" y="{top-20}" width="{W-BOX_X-30}" height="{H-top+10}" rx="14" fill="#FFFFFF" stroke="#1F2937" stroke-width="2"/>')
bg.append(f'<text x="{(BOX_X+W-30)/2}" y="{top+6}" font-size="17" font-weight="700" text-anchor="middle" fill="#1F2937">Hệ thống Blog MarketPulse</text>')

actor_y = {}
for name, color, label, ucs, ys in layout:
    y0, y1 = ys[0] - UH, ys[-1] + UH
    bg.append(f'<rect x="{BOX_X+14}" y="{y0-6}" width="{W-BOX_X-58}" height="{y1-y0+12}" rx="10" fill="{color}0D" stroke="{color}" stroke-opacity=".35" stroke-dasharray="5 4"/>')
    bg.append(f'<text x="{W-58}" y="{y0+14}" font-size="12" font-weight="600" text-anchor="end" fill="{color}">{e(label)}</text>')
    ay = (ys[0] + ys[-1]) / 2
    actor_y[name] = ay
    for uy in ys:
        lines.append(f'<line x1="{ACT_X+22}" y1="{ay-6}" x2="{UC_CX-UW/2}" y2="{uy}" stroke="#6B7280" stroke-width="1.3"/>')
    for uc, uy in zip(ucs, ys):
        ell.append(f'<ellipse cx="{UC_CX}" cy="{uy}" rx="{UW/2}" ry="{UH/2}" fill="#fff" stroke="{color}" stroke-width="1.8"/>'
                   f'<text x="{UC_CX}" y="{uy+5}" font-size="14" text-anchor="middle" fill="#1F2937">{e(uc)}</text>')

# quan hệ kế thừa giữa actor (mũi tên tam giác rỗng chỉ về actor cha)
names = [b[0] for b in blocks]
for child, parent in zip(names[1:], names[:-1]):
    cy, py = actor_y[child] - 42, actor_y[parent] + 62
    lines.append(f'<line x1="{ACT_X}" y1="{cy}" x2="{ACT_X}" y2="{py+14}" stroke="#1F2937" stroke-width="1.6"/>'
                 f'<polygon points="{ACT_X},{py} {ACT_X-9},{py+15} {ACT_X+9},{py+15}" fill="#fff" stroke="#1F2937" stroke-width="1.6"/>')

for name, color, *_ in layout:
    actor(ACT_X, actor_y[name], name, color)

# chú thích
note_y = H - 4
foot = (f'<text x="30" y="{top-50}" font-size="22" font-weight="800" fill="#1F2937">Sơ đồ Use Case tổng quát — MarketPulse</text>'
        f'<text x="30" y="{top-28}" font-size="13" fill="#6B7280">Mũi tên tam giác rỗng: actor con kế thừa toàn bộ chức năng của actor cha. '
        f'Các chức năng của Thành viên, Tác giả, Admin đều «include» Đăng nhập.</text>')
H2 = H + 40
doc = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H2}" viewBox="0 0 {W} {H2}" '
       f'font-family="Segoe UI, Arial, sans-serif"><rect width="100%" height="100%" fill="#FAFAFA"/>'
       + foot + "".join(bg) + "".join(lines) + "".join(ell) + "".join(svg) + '</svg>')
open(out, 'w', encoding='utf-8').write(doc)
print(W, H2)
