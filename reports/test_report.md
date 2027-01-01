# Báo cáo kiểm thử — CNXHKH

Ngày cập nhật: 2027-01-01  
Phạm vi: snapshot `main` sau khi hợp nhất các sửa lỗi UX; số liệu ngân hàng được lấy trực tiếp từ `data/questions/questions.json`.

## 1. Kiểm kê dữ liệu

| Hạng mục | Kết quả |
|---|---:|
| Chương | 7 |
| Chủ đề | 21 |
| Câu hỏi hoạt động | 464 |
| VERIFIED_TEXTBOOK | 427 |
| VERIFIED_MULTI_SOURCE | 11 |
| VERIFIED_OFFICIAL | 26 |
| NEEDS_REVIEW trong ngân hàng hoạt động | 0 |
| Video | 25 |

Phân bố câu hỏi: CH01 45; CH02 72; CH03 47; CH04 58; CH05 59; CH06 115; CH07 68.

Lưu ý: 427 câu được gắn nhãn đối chiếu giáo trình K-2021 mirror; 37 câu còn lại được phân loại riêng theo nguồn nhiều nguồn/chính thống. SRC008 chưa xác nhận byte-identical với PDF Drive ban đầu. Không diễn giải 464 câu là 464 câu được trích trực tiếp từ đúng PDF Drive.

## 2. Kiểm tra tự động trên GitHub Actions

- Workflow `Verify` chạy trên `main` tại commit `a534dc5820f5e2fb76d59fe39b69c4b76ee0d89c`: **completed / success**.
- GitHub Pages build/deployment cùng commit: **completed / success**.
- Workflow xác minh chạy `npm run verify`; chi tiết test thuộc log của run tương ứng.
- Pull request #8, commit cuối `a2160454b8b30063a97afd4096d8c1070ce0ffb9`: workflow run #55 **completed / success**; `npm run verify` passed, gồm **23/23 Node tests** và validator dữ liệu/video.

## 3. Các sửa lỗi UX đã có trên main

- Sửa ghi nhận lịch sử lượt làm và tính số câu thực sự đã trả lời.
- Không tính câu bỏ trống vào mastery.
- Bổ sung hồi quy điều hướng mobile, tìm kiếm ngân hàng không dấu và thao tác chấm câu nhiều đáp án.
- Thêm phản hồi focus-visible và backdrop đóng menu trên mobile.
- Sửa liên kết xem lại câu sai.

## 4. Kiểm tra cần chạy lại sau thay đổi dữ liệu/video

Các mục dưới đây là tiêu chí CI, không tuyên bố đã được kiểm thử trình duyệt thủ công trong phiên cập nhật này:

- Đối chiếu video với đúng chủ đề trong lý thuyết theo hai chiều: đã bổ sung validator và regression test; CI PR #8 thành công.
- Kiểm tra từng video nhúng thực tế trên trình duyệt và khả năng phát theo vùng/mạng.
- Kiểm tra thao tác sáng/tối trên mobile và desktop, bao gồm tải lại trang.
- Kiểm tra luồng luyện tập/thi, localStorage và xuất/nhập tiến độ trên trình duyệt thực.

## 5. Hạn chế đã biết

- Tiến độ lưu trong localStorage, chưa đồng bộ đa thiết bị.
- Một số mô tả video chưa có metadata; không tự điền nội dung suy đoán.
- Một số video trong playlist có thể dùng tiếng Anh.
- Bản kiểm toán nguồn không thay thế việc đối chiếu trực tiếp từng câu với đúng tệp PDF Drive gốc.
