# Dựng lại hai file PPTX

`build.js` sinh `GastroWise_Thesis_Presentation_VI.pptx` và `_EN.pptx`:
- **Lời thoại** lấy từ `../SLIDE_OUTLINE_VI.md` và `../SLIDE_OUTLINE_EN.md`, dòng `**Lời thoại:**` / `**Speaker notes:**`, kèm ghi chú cho người trình bày.
- **Nội dung trên slide** nằm trực tiếp trong script. Sửa nội dung thì sửa cả outline lẫn script.

```bash
npm install pptxgenjs react react-dom react-icons sharp
node build.js .. <thư-mục-xuất>
```

## Tài nguyên (`assets/`)

| File | Nguồn |
|---|---|
| `bg_cover.png`, `bg_section.png`, `bg_content.png`, `bg_card.png` | Ảnh nền toàn trang trích nguyên từ template `BaoCao_KLTN_Nhom07.pdf` (xref 5, 16, 23, 69). Ảnh có kênh trong suốt được ghép lên nền trắng như khi hiển thị trong PDF |
| `logo_iuh_white.png`, `logo_iuh_blue.png`, `deco_lines.png` | Logo IUH và đường kẻ góc phải, trích từ cùng PDF (xref 7, 27, 25) |
| `logo_gw.png` | Logo GastroWise, cắt từ thanh điều hướng Web khách hàng (Production, 14/12/2026) |
| `shot_*.png` | Ảnh chụp các trang **công khai** của Web khách hàng (Production, 14/12/2026). Chỉ điều hướng GET, không đăng nhập. Ảnh chi tiết quán được cắt để **không** lộ số điện thoại mặc định `0901 234 567` (lỗi R01) |

## Kiểm tra

- `render.py` là trình render **gần đúng** (python-pptx + PIL, đo chữ bằng font thật trong `../fonts`). Nó báo hộp chữ bị tràn, nhưng **không** thay được bản render của PowerPoint hay LibreOffice; biểu đồ chỉ vẽ thành ô có nhãn:
  `python render.py deck.pptx out/prefix ../fonts`
- `apply_theme.js` (công cụ pptx, không có trong repo) ghi màu theme vào file. Nếu thiếu, script vẫn chạy, chỉ bỏ qua bước này.
