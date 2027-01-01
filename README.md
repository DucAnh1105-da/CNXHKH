# CNXHKH — Chủ nghĩa xã hội khoa học

Nền tảng học trực tuyến cho môn **Chủ nghĩa xã hội khoa học**: lý thuyết theo 7 chương, 25 video giảng, ngân hàng 74 câu hỏi đã đối chiếu giáo trình, luyện tập, thi thử, danh sách câu sai, mastery và thống kê.

Đây là repository độc lập, không phụ thuộc vào repo KTCT; KTCT chỉ là tham khảo kiến trúc.

## Tính năng

- **Lý thuyết**: 7 chương, 21 mục, mỗi mục 10 phần (định nghĩa, cơ sở, bối cảnh, đặc điểm, phân loại, luận điểm, quan hệ, ý nghĩa, ví dụ, lỗi thường gặp), tóm tắt chương, bảng khái niệm, dòng thời gian, ghi chú thi. Có tìm kiếm, đánh dấu hoàn thành, đọc/collapse.
- **Video**: 25 video từ playlist YouTube được cung cấp, gán chương/mục, phát xem trực tiếp, đánh dấu đã xem, điều hướng trước/sau.
- **Ngân hàng câu hỏi**: 463 câu (74 câu gốc + 389 câu nhập từ ngân hàng 450 PDF; 6 true/false, 7 multiple, 2 fill-in-the-blank, 1 short-answer, phần còn lại single). 150 câu từ tuyển tập 150 PDF để `pending_review_150.json` (không có đáp án), 16 câu lỗi trích xuất trong `repair_needed_450.json`. Lọc theo chương/chủ đề/độ khó/loại/trạng thái, đánh dấu, xem đáp án + giải thích + nguồn, trộn phương án an toàn.
- **Luyện tập**: theo chương/chủ đề/độ khó/loại/ngẫu nhiên/câu sai/câu đã đánh dấu; phản hồi ngay hoặc cuối bài; đồng hồ tùy chọn; lưu lượt làm, câu sai, cập nhật mastery (đúng ≥ sai).
- **Thi thử**: cấu hình số câu/thời gian/chương, trộn câu và phương án, đồng hồ tự động nộp, đánh dấu xem lại, điều hướng, chấm tự động, kết quả chi tiết từng câu, không lộ đáp án trước khi nộp.
- **Danh sách câu sai / đánh dấu / thống kê**: luyện lại câu sai, mastery theo chủ đề, thống kê theo chương, đề xuất ôn tập.
- **Cài đặt**: chế độ tối, phản hồi ngay, trộn mặc định, đồng hồ/số câu thi, xuất/nhập dữ liệu tiến độ (JSON), đặt lại.
- **Dữ liệu**: JSON tĩnh cho GitHub Pages; tiến độ lưu localStorage, có schema version và export/import.

## Cấu trúc

```
CNXHKH/
├── index.html
├── manifest.webmanifest
├── assets/
│   ├── css/styles.css
│   ├── js/app.js        (routing, UI, xử lý sự kiện)
│   ├── js/quiz.js       (session, trộn phương án, chấm, mastery)
│   ├── js/store.js      (localStorage, migration, export/import)
│   └── images/icon.svg
├── data/
│   ├── curriculum.json
│   ├── sources.json
│   ├── videos.json
│   ├── questions/questions.json
│   └── theory/CH01..CH07.json
├── tests/
│   ├── quiz.test.js
│   ├── e2e-engine.test.js
│   └── validate_data.py
├── package.json
└── .github/workflows/deploy-pages.yml
```

## Chạy lokal

Cần HTTP server (ES module không chạy tốt qua `file://`):

```bash
cd CNXHKH
python3 -m http.server 8080
# mở http://localhost:8080
```

Hoặc dùng VS Code Live Server / `npx serve`.

## Kiểm thử

```bash
npm run verify
```

- `node --check` cho toàn bộ JS.
- `python3 tests/validate_data.py`: 74 câu, 7 chương, 25 video, không trùng ID/đề, đáp án tồn tại trong phương án, theory có ≥10 mục/mục, video có URL hợp lệ.
- `node --test tests/`: 12 test — trộn phương án không làm đứt mapping đáp án (kể cả MULTIPLE_CHOICE), chấm đúng/sai, câu chưa trả lời không tính đúng, dữ liệu thật 74/74.

## Mô hình dữ liệu

- Câu hỏi: `id`, `chapter_id`, `topic`, `type`, `difficulty`, `cognitive_level`, `content`, `options[{id,text}]`, `correct_answer` (đúng id gốc trong ngân hàng), `explanation`, `source_refs`, `verification_status`, `tags`, `status`.
- Trộn phương án: `buildItem` giữ id gốc để map lại `correctIndices` sau khi trộn; UI hiển thị A/B/C... theo vị trí.
- Mastery: `CORRECT >= INCORRECT` (theo yêu cầu), không dùng ngưỡng phần trăm.
- Tiến độ: `{version, settings, completedTopics, completedVideos, bookmarks, attempts}` trong `localStorage` key `cnxkh_state_v1`.

## Nguồn

1. Giáo trình Chủ nghĩa xã hội khoa học (Bộ GD&ĐT, bản sửa chữa 2019), 166 trang — nguồn chuẩn cho lý thuyết và 74 câu.
2. Playlist YouTube được cung cấp: `https://www.youtube.com/playlist?list=PLMu6BBxGFAG41OqE4nLc825QEO7Zo6gWm` (25 video; metadata lấy bằng yt-dlp, một số video bằng tiếng Anh).
3. Ngân hàng câu hỏi 74 câu do người dùng xây dựng, đã đối chiếu giáo trình.

Không bịa URL/tên tài liệu/đáp án. Nội dung do người dùng cung cấp được giữ nguyên; trạng thái xác minh được ghi rõ.

## Triển khai GitHub Pages

Bản live: **https://ducanh1105-da.github.io/CNXHKH/** (Pages source: branch `main`, path `/`, build legacy).

- Toàn bộ tệp tĩnh được đẩy lên nhánh `main`; Pages build và phục vụ tự động.
- Pages đang chạy với source `main` `/`. Token OAuth hiện tại chưa có scope `workflow`, nên file Actions workflow chưa được đẩy; nếu cần Actions, cấp scope `workflow` (hoặc dùng PAT fine-grained) rồi thêm workflow.
- Không cần build/bundling; mở trực tiếp `index.html` qua HTTP server hoặc Pages.

Nếu sau này thêm tệp trong thư mục ẩn `.github`, dùng git push (không dùng Contents API) để tránh lỗi tạo thư mục ẩn.

Tệp `data/` là tĩnh; không dùng Google Sheets làm nguồn công khai. Tương lai có thể đồng bộ qua Apps Script tách riêng, không ảnh hưởng engine khi mất mạng.

## Nhập nguồn ngoài (2027-01-01)

- Ngân hàng 450 PDF (90 trang): trích xuất 449 câu; 389 câu tích hợp (NEEDS_REVIEW — có đáp án nguồn, chưa đối chiếu giáo trình 2019); 16 câu lỗi trích xuất để `data/external/repair_needed_450.json`; 44 câu trùng (15 EXACT, 29 SEMANTIC) bị loại, giữ câu cũ.
- Tuyển tập 150 PDF: 150 câu không có đáp án, để `data/external/pending_review_150.json` (114 NEW, 28 RELATED, 7 SEMANTIC, 1 EXACT), chưa tích hợp.
- Báo cáo: `reports/external_import_report.md`; đối chiếu: `reports/external_comparison_450.csv` (449 dòng) và `external_comparison_150.csv` (150 dòng).
- Nguồn: SRC004 (450 PDF) và SRC005 (150 PDF) trong `data/sources.json`; không ghi đè SRC001–003. Chưa push/deploy theo yêu cầu.

## Hạn chế

- Metadata video: title/channel/order/duration lấy từ YouTube; mô tả video chưa tải (để trống, không suy đoán).
- Một số video playlist bằng tiếng Anh.
- Chưa có đồng bộ Google Sheets/Script trong bản này; export/import JSON là cách sao lưu.
- Kiểm thử E2E thực thi bằng trình duyệt tại môi trường local; sau deploy cần kiểm tra lại URL công bố.

## Bản quyền

Nội dung giáo trình và câu hỏi thuộc quyền sở hữu của nguồn gốc. Dự án dùng cho mục đích học tập, trích dẫn ngắn và dữ liệu do người dùng cung cấp; không sao chép hàng loạt tài liệu có bản quyền.
