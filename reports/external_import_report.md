# Báo cáo nhập ngân hàng câu hỏi CNXHKH từ nguồn ngoài

Ngày: 2027-01-01  

Repo: `DucAnh1105-da/CNXHKH` (branch `main`) — chỉ cập nhật lokal, chưa push/deploy theo yêu cầu.

## 1. Nguồn

- Google Drive — [SP1035] Chủ nghĩa Xã hội khoa học: `https://drive.google.com/drive/folders/1t8Rfcw60TlJzNqqDBq1YmaT39HqdSU9R` (file `nganhang_450.pdf`, 90 trang, ghi “450 câu và đáp án 7 chương”, năm 2024).
- Google Drive — Trắc Nghiệm + Ôn Tập: `https://drive.google.com/drive/folders/127D-5LAtuToqLVlL98KKeOPNwMBgZbeS` (file `tuyentap_150.pdf`, 36 trang, 150 câu, không có đáp án).
- Trang eduquiz.vn (môn CNXH khoa học, Đại học Bách khoa DHQG TP.HCM) bị Cloudflare chặn (“Attention Required!”), không trích xuất được; không dùng làm nguồn dữ liệu.
- Trong file task, mục SOURCE URL để placeholder `[DÁN LINK NGUỒN CÂU HỎI TẠI ĐÂY]`; hai link Drive trên là nguồn được cung cấp trong tin nhắn và đã dùng.
- Không nhầm với playlist YouTube 25 video đã tích hợp (SRC002).

## 2. Tổng hợp số lượng

| Chỉ số | Số câu |
|---|---:|
| Trích xuất từ 450 PDF (đề ghi 450) | 449 |
| Trích xuất từ 150 PDF | 150 |
| Tổng trích xuất | 599 |
| Tích hợp vào questions.json | 389 |
| Bảo quản 74 câu cũ | 74 |
| Ngân hàng hoạt động sau nhập | 463 |
| Cần sửa/thu thập lại (repair) | 16 |
| Câu 150 để pending (không có đáp án) | 150 |
| Trùng đã loại (450 PDF) | 44 |
| Trong đó trùng hoàn toàn / ngữ nghĩa | 15 / 29 |

## 3. Phân loại và xác minh

- Đã tích hợp: **389** câu, tất cả `NEEDS_REVIEW` (có đáp án trong nguồn nhưng chưa đối chiếu Giáo trình 2019).
- `VERIFIED_TEXTBOOK`: **0** câu mới — không đánh dấu VERIFIED chỉ vì nguồn có đáp án, đúng yêu cầu.
- Cần xem xét/sửa: **16** câu (trích xuất lỗi: phương án A/C trống hoặc nội dung rỗng); nằm trong `data/external/repair_needed_450.json`.
- 150 PDF: **150** câu để `pending_review_150.json`, không có đáp án; chưa tích hợp để không tạo câu không chấm được.
- Trùng lặp 450: 15 EXACT, 29 SEMANTIC (giữ câu cũ/đầu tiên, ghi nhận trong bảng đối chiếu).
- 150: 1 EXACT, 7 SEMANTIC, 28 RELATED, 114 NEW (tất cả vẫn để pending vì thiếu đáp án).

## 4. Theo chương và dạng câu (ngân hàng hoạt động)

| Chương | Tổng | NEW tích hợp | Cũ |
|---|---:|---:|---:|
| CH01 | 45 | 34 | 11 |
| CH02 | 72 | 62 | 10 |
| CH03 | 47 | 36 | 11 |
| CH04 | 58 | 48 | 10 |
| CH05 | 59 | 48 | 11 |
| CH06 | 114 | 103 | 11 |
| CH07 | 68 | 58 | 10 |
| **Tổng** | **463** | **389** | **74** |

Dạng câu hỏi toàn ngân hàng: FILL_BLANK=2, MULTIPLE_CHOICE=7, SHORT_ANSWER=1, SINGLE_CHOICE=447, TRUE_FALSE=6.
Trạng thái xác minh: NEEDS_REVIEW=389, VERIFIED_TEXTBOOK=74.

## 5. Danh sách đối chiếu

- `reports/external_comparison_450.csv` — 449 dòng: số thứ tự nguồn, ID mới (nếu tích hợp), chương, chủ đề, phân loại, độ tương đồng, câu trùng, trạng thái, xác minh, nguồn.
- `reports/external_comparison_150.csv` — 150 dòng, trạng thái PENDING, không có đáp án.
- `data/external/repair_needed_450.json` — 16 câu lỗi trích xuất, giữ nguyên dữ liệu gốc để sửa tay.
- `data/external/pending_review_150.json` — 150 câu không có đáp án.

## 6. Kiểm thử

- `npm run verify`: VALIDATION OK (463 câu, 7 chương, 25 video, 5 nguồn); 13/13 test pass (gồm test bảo toàn 74 câu, 389 câu external hợp lệ, 16 repair, 150 pending).
- Chưa push/deploy; theo yêu cầu, chờ phép phát hành.

## 7. Hạn chế

- 389 câu mới là NEEDS_REVIEW: cần một lượt đối chiếu Giáo trình 2019 (hoặc tài liệu xác minh) để nâng VERIFIED.
- 16 câu cần sửa tay; 150 câu cần đáp án trước khi dùng.
- Phân loại chủ đề của câu external dùng quy tắc từ khóa; một số câu có thể cần rà soát chủ đề.
- Trang eduquiz.vn không truy cập được (Cloudflare).