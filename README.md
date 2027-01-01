# CNXHKH — Chủ nghĩa xã hội khoa học

Nền tảng tự học môn **Chủ nghĩa xã hội khoa học** bằng tiếng Việt: lý thuyết theo 7 chương, video bài giảng, ngân hàng câu hỏi, luyện tập, thi thử, theo dõi tiến độ và ôn tập câu sai.

Đây là repository độc lập; KTCT chỉ là nguồn tham khảo kiến trúc.

## Dữ liệu hiện hành

- **7 chương lý thuyết**, 21 chủ đề.
- **464 câu hỏi** trong ngân hàng hoạt động:
  - 427 câu `VERIFIED_TEXTBOOK`: đối chiếu với bản giáo trình K-2021 được đăng trực tuyến.
  - 11 câu `VERIFIED_MULTI_SOURCE`: đối chiếu nhiều nguồn độc lập.
  - 26 câu `VERIFIED_OFFICIAL`: đối chiếu văn bản pháp luật, thống kê hoặc nguồn chính thống.
  - 0 câu `NEEDS_REVIEW` trong snapshot hiện tại.
- **25 video** từ playlist YouTube được cung cấp; giữ nguyên thứ tự playlist gốc.
- 150 câu từ tuyển tập PDF chưa có đáp án vẫn nằm riêng trong `data/external/pending_review_150.json`; 16 câu OCR cần sửa nằm riêng trong `repair_needed_450.json`. Hai tập này không được tự động trộn vào ngân hàng hoạt động.

**Giới hạn nguồn cần đọc kỹ:** SRC008 là bản mirror bên thứ ba của giáo trình K-2021, chưa xác nhận trùng khớp từng byte với PDF Google Drive ban đầu. Vì vậy, nhãn xác minh mô tả loại căn cứ đang lưu trong dữ liệu; không có nghĩa cả 464 câu đều được trích nguyên văn từ đúng PDF Drive. Các câu dùng nguồn bổ trợ được phân loại riêng, không gộp thành xác minh trực tiếp giáo trình.

## Tính năng

- **Lý thuyết:** 7 chương, 21 chủ đề; nội dung theo mục, điểm chính, lỗi thường gặp và ghi chú thi; tìm kiếm và đánh dấu hoàn thành.
- **Video:** phát YouTube nhúng, điều hướng trước/sau, lọc theo chương và chủ đề, đánh dấu đã xem. Ánh xạ video–chủ đề được kiểm tra hai chiều.
- **Ngân hàng câu hỏi:** lọc theo chương, chủ đề, độ khó, dạng câu và trạng thái xác minh; tìm kiếm không dấu; xem đáp án, giải thích và nguồn.
- **Luyện tập và thi thử:** câu đơn/nhiều đáp án, đúng-sai, điền khuyết, tự luận ngắn; trộn phương án; phản hồi ngay hoặc cuối bài; đồng hồ và chấm điểm.
- **Ôn tập:** danh sách câu sai, câu đánh dấu, thống kê, mastery theo chủ đề.
- **Cài đặt:** sáng/tối, tùy chỉnh đề, xuất/nhập tiến độ JSON.
- **Lưu trữ:** dữ liệu nội dung là JSON tĩnh; tiến độ cá nhân lưu trong localStorage của trình duyệt.

## Cấu trúc

```
CNXHKH/
├── index.html
├── assets/css/styles.css
├── assets/js/{app,quiz,store}.js
├── data/
│   ├── curriculum.json
│   ├── sources.json
│   ├── videos.json
│   ├── questions/questions.json
│   └── theory/CH01..CH07.json
├── docs/audits/
├── reports/
├── tests/
└── .github/workflows/verify.yml
```

## Chạy cục bộ

Cần chạy qua HTTP server (không mở trực tiếp bằng `file://`):

```bash
python3 -m http.server 8080
```

Mở `http://localhost:8080`.

## Kiểm thử

```bash
npm run verify
```

Pipeline gồm kiểm tra cú pháp JavaScript, xác thực JSON/dữ liệu, tính toàn vẹn ngân hàng câu hỏi, engine chấm điểm và hồi quy UX. Validator kiểm tra cả quan hệ video–chương–chủ đề theo hai chiều.

## Nguồn và tính minh bạch

- `data/sources.json` là sổ đăng ký nguồn; mỗi câu hỏi phải trỏ đến mã nguồn tồn tại.
- Báo cáo kiểm toán chi tiết: `docs/audits/phase-1-academic-audit.md` và `docs/audits/question-bank-recheck-2027-01-01.md`.
- Báo cáo nhập dữ liệu: `reports/external_import_report.md`.
- Không suy đoán mô tả video còn thiếu; metadata video được ghi theo dữ liệu truy xuất.
- Tiến độ hiện lưu theo từng trình duyệt, chưa đồng bộ đa thiết bị.

## GitHub Pages

Website: https://ducanh1105-da.github.io/CNXHKH/

GitHub Actions `Verify` chạy trên `main`, các nhánh `audit/**` và pull request vào `main`. Việc cập nhật nhánh làm việc không đồng nghĩa đã merge hoặc phát hành lên Pages.

## Bản quyền

Tôn trọng bản quyền giáo trình và nguồn câu hỏi. Dự án phục vụ học tập, lưu thông tin trích dẫn và không thay thế tài liệu gốc.
