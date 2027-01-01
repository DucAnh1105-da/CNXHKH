# Báo cáo kiểm thử — CNXHKH

Ngày: 2026-12-27
Môi trường: Windows 11, Node v26.13.0, Python 3.14, trình duyệt tự động (Browser Use), GitHub Pages.

## 1. Kiểm thử tĩnh

| Kiểm tra | Kết quả |
|---|---|
| `node --check assets/js/app.js` | PASS |
| `node --check assets/js/quiz.js` | PASS |
| `node --check assets/js/store.js` | PASS |
| `python3 tests/validate_data.py` | PASS — 74 câu, 7 chương, 25 video, 3 nguồn, 0 lỗi |
| JSON parse toàn bộ `data/` | PASS (curriculum, sources, videos, questions, theory CH01–CH07) |

`validate_data.py` kiểm tra: ID không trùng, nội dung không trùng, đáp án tồn tại trong phương án, loại/độ khó/mức nhận thức hợp lệ, MULTIPLE_CHOICE có ≥2 đáp án, SINGLE_CHOICE đúng 1, TRUE_FALSE có TRUE/FALSE, theory có ≥10 mục/mục, video có URL 11 ký tự và order 1..25, tài nguyên được tham chiếu tồn tại.

## 2. Test đơn vị/integration (node:test)

12 test, 12 pass, 0 fail:

- shuffle là hoán vị, không mutate input.
- buildItem map đáp án đúng sang vị trí sau khi trộn (50 seed).
- MULTIPLE_CHOICE yêu cầu đúng tập đáp án (không chấp nhận chọn một phần hoặc thừa).
- Trộn phương án cho MULTIPLE_CHOICE vẫn chấm đúng.
- gradeSession tính đúng correct/incorrect/percent; câu chưa trả lời không tính đúng.
- selectAnswer nhận mảng chỉ số.
- buildSession lọc chương và giới hạn số câu.
- Dữ liệu thật 74/74: session trộn chấm 100% khi đúng; mapping text đáp án khớp ngân hàng; phần MULTIPLE_CHOICE chọn một phần bị sai.

## 3. E2E trình duyệt — môi trường local (http://127.0.0.1:8765)

- Dashboard: hiển thị 74 câu, 14 card, 0 lượt làm.
- Ngân hàng: 74 `.question`, 292 option.
- Luyện tập 10 câu: render 1/10 → 10/10, hoàn thành, trang kết quả "Kết quả luyện tập", "Độ chính xác", lưu 1 attempt.
- MULTIPLE_CHOICE: render checkbox, chọn 4/4 khi đáp án 3 phương án → "Sai. Đáp án: A, C, D" (chấm đúng).
- Thi 5 câu: render, không lộ "Đáp án:" trước khi nộp, nộp → "Kết quả thi", 0/5, lưu 2 attempt tổng.
- Lý thuyết: load 1 detail, có "Định nghĩa"/"Điểm chính"/"Lỗi thường gặp"; tìm "duy vật" lọc nội dung (không còn "Utopia"); đánh dấu hoàn thành → 1 completedTopic, nút "Đã hoàn thành ✓".
- Bookmark: thêm 1, trang Đánh dấu hiển thị 1 câu.
- Videos: iframe YouTube hiển thị, danh sách video theo chương.
- Settings: chuyển dark, lưu số câu thi 30.

## 4. E2E trình duyệt — trang live

- https://ducanh1105-da.github.io/CNXHKH/ : Dashboard 74 câu; Lý thuyết load nội dung; Ngân hàng 74 câu; Luyện tập bắt đầu 1/10; Thi 5 câu → 40% (2/5), chi tiết từng câu, không lộ đáp án trước nộp, 1 attempt.

## 5. Đã sửa trong quá trình kiểm thử

- `diffOpts/typeOpts/verOpts` bị `.join()` trên chuỗi → lỗi render ngân hàng; đã dùng trực tiếp.
- `state` được khai báo `const` nhưng gán lại → lỗi khi hoàn thành luyện/thi; đổi thành `let`.
- Trộn phương án: bản cũ map đáp án theo id gốc sau khi trộn → dễ sai; đã map theo vị trí và test 74/74.
- MULTIPLE_CHOICE dùng checkbox và chấm theo tập; TRUE_FALSE/FILL_BLANK/SHORT_ANSWER xử lý theo dữ liệu.
- Theory load bất đồng bộ không re-render (và lỗi `filter is not defined`); đã sửa và cache-bust.
- Tìm kiếm lý thuyết không hoạt động (thay nội dung details sai); đã re-render debounce và giữ focus.
- Điểm luyện/thi hiển thị 0.2% do chia 100 thừa; đã sửa.
- `examSubmitted`/timer guard và `session.finished` để tránh nộp trùng; tự động nộp khi hết giờ.

## 6. Hạn chế / việc còn lại

- Remote GitHub hiện thiếu `.github/workflows/deploy-pages.yml` (Contents API không tạo được thư mục ẩn `.github/workflows`); Pages đang chạy với source `main` `/`. File workflow có trong project local; dùng git push sẽ thêm được.
- Mô tả video chưa tải (để trống), không suy đoán; một số video bằng tiếng Anh.
- Chưa có đồng bộ Google Sheets/Apps Script; export/import JSON là cách sao lưu.
- Tiến độ lưu localStorage theo trình duyệt; không đồng bộ đa thiết bị.
- Chưa có CI/QA tự động trên GitHub Actions; kiểm thử đã chạy lokal và trên live.
