# Đưa cơ chế tàu hoả trở lại luồng học

Ngày: 2026-12-11. Liên quan: #105.

Người duy trì quyết định một buổi học lại là một chuyến tàu: vé trước khi khởi hành, tàu chạy trong lúc học, cập ga khi xong, và trang chính mở đầu bằng ga hiện tại. Tài liệu này **thay mục "Đồng hồ tập trung" và các dòng ảnh 4, 5, 6** của `2026-11-05-goal-first-learning-design.md`. Các phần khác của spec đó (mục tiêu trước, không gian học thống nhất, composer bên trái, không có trang chuẩn bị riêng) giữ nguyên.

## Màn tập trung

- Cảnh tàu (`JourneyView` → `TopDownScene`) là sân khấu chính. Mục tiêu, trạng thái, đồng hồ và các điều khiển nằm trên một tấm nền đêm đặc.
- Từ 1200px: tấm nền đặt đè góc dưới trái của cảnh. Dưới 1200px: cảnh ở trên, tấm nền xếp bên dưới.
- Cảnh và tấm nền dùng chrome đêm (`.night-surface`) ở cả hai chế độ sáng/tối. Phần tài liệu và chi tiết phiên bên dưới theo chế độ đang chọn.
- Rời phiên: tàu dừng, sương phủ lên cảnh. Khi quay lại, sương mỏng dần theo thời gian kết nối lại.
- Nghỉ theo lịch: tàu dừng ở trạm nghỉ. Trạm nghỉ sắp tới và ga cuối xuất hiện theo đồng hồ phiên.
- Cảnh chỉ đọc đồng hồ của phiên. Đồng hồ thực, nghỉ, tính xao nhãng, khôi phục và lưu phiên không đổi.
- Giữ các ràng buộc cũ:
  - 240:00 không tràn ở 390px.
  - Mọi điều khiển thao tác được bằng bàn phím.
  - Tôn trọng `prefers-reduced-motion`: cảnh đứng yên, sương không chuyển tiếp.
  - Tài liệu mở được mà không che hành động chính.
- Toa trên cảnh là toa cá nhân. Phiên nhóm cũ phát lại dùng tuyến của nhóm đó. Tính năng nhóm vẫn đã nghỉ.

## Vé lên tàu

- Nút chính "Bắt đầu buổi học" mở hộp thoại vé. Vé tóm tắt mục tiêu, chủ đề, thời lượng, giải lao, ga hiện tại, tuyến và toa.
- "Lên tàu" bắt đầu phiên. "Sửa lại" hoặc Esc đóng vé, không tạo phiên, và trả focus về nút bắt đầu.
- Vé dùng chrome đêm ở cả hai chế độ. Cuống vé tách bằng đường đục lỗ. Dưới 560px vé xếp một cột và ẩn tranh nền.
- Vé không còn nằm trong mục thu gọn "Chi tiết hành trình cũ" của không gian học.
- Các luồng sau **không** qua vé vì đã có bước xác nhận riêng hoặc là tiếp tục một chuyến đã bắt đầu:
  - tự tiếp tục chuyến đang dở;
  - "Bỏ qua bài tập và bắt đầu phiên học";
  - ôn lại từ màn kết thúc;
  - bắt đầu bài trong lộ trình học.

## Trang chính theo ga

- Trang Lộ trình mở đầu bằng một dải đêm: cảnh tàu đang đỗ bên trái, ga hiện tại bên phải.
- Dải này cho biết thứ tự ga ("Ga 1 trên 5"), tên ga, câu chuyện của ga, đường ray năm ga và số phút đã tích lũy tới ga kế tiếp. Ở ga cuối, nó cho biết số phút học thêm vẫn được giữ.
- Tiến độ lấy từ cùng giá trị trang Bản đồ dùng, nên hai trang luôn khớp. Câu chuyện ga dùng chung một danh sách trong `adventureFormat.ts`.
- Ga chưa tới vẫn không có tên, giống trên bản đồ.
- Không có nút riêng sang Bản đồ, vì thanh Lộ trình / Bản đồ / Toa tàu nằm ngay bên dưới.
- Dải ẩn trong lúc hướng dẫn lần đầu và khi đang có phiên học.
- Dưới 900px cảnh xếp trên phần chữ, chiều cao cảnh bị giới hạn để mục tiêu vẫn gần màn đầu.

## Cập ga khi xong

- Màn kết thúc mở đầu bằng cảnh tàu vào ga, đặt ngay dưới tiêu đề và trên các khối kết quả. Thứ tự các khối kết quả, quiz và nhật ký không đổi.
- Phiên hoàn thành: tàu dừng ở ga cuối, chú thích "Đã đến ga cuối của chuyến học."
- Phiên dừng sớm: tàu dừng ở điểm dừng, chú thích "Chuyến học dừng trước ga cuối." Câu này chỉ nêu sự việc, không trách người học.
- Cảnh đứng yên, không có nút phóng to. Chiều cao cảnh bị giới hạn để kết quả vẫn nằm gần màn đầu.

## Khung app

- Topbar dùng chrome đêm giống sidebar ở cả hai chế độ. Vùng nội dung vẫn theo chế độ đang chọn.
- Ở các trang chưa nêu tên ga (thư viện, nhật ký, lịch sử, báo cáo, toa tàu, kết thúc, tài khoản), topbar có một nút ghi tên ga hiện tại và mở Bản đồ. Trên điện thoại nút chỉ còn biểu tượng, có tên truy cập đầy đủ.
- Nút này ẩn ở Lộ trình, Chuẩn bị và Bản đồ vì các trang đó đã ghi tên ga, và ẩn trong lúc hướng dẫn lần đầu.

## Thang chữ

- Bảy bậc trong `theme.css`: `--text-xs` 13px, `--text-sm` 15px, `--text-md` 17px, `--text-lg` 21px, `--text-xl` 28px, `--text-2xl` 40px, `--text-3xl` 56px, mỗi bậc lớn hơn khoảng 1,25 lần.
- Chữ mang nội dung không nhỏ hơn 13px. Các chú thích trước đây 8–12px giờ dùng `--text-xs`.
- Chữ vẽ bên trong hình minh họa (cảnh tàu, bản đồ, đồng hồ lật, đường lộ trình học) giữ cỡ riêng, vì nó nằm trong khung kích thước cố định.
- Trên trang Lộ trình, tên ga là chữ lớn nhất (28–56px). Tiêu đề mục tiêu bên dưới dùng 21–28px.
- Trên điện thoại, topbar bớt lề và khoảng cách giữa các nút để tên trang dài như "Lịch sử phiên học" không bị cắt.

## Thư viện, nhật ký, lịch sử

- Ba trang dùng cùng một cấp tiêu đề `h1` và cùng cỡ chữ với các trang khác. Trước đây thư viện và nhật ký chỉ có `h2`, nên trang không có tiêu đề chính.
- Trang lịch sử có tên "Lịch sử phiên học", khớp với mục trên menu.
- Trang đôi của nhật ký không còn khung bao ngoài. Hai trang giấy cùng đường gáy vẫn đủ để nhận ra một cuốn sổ.
- Nhật ký dùng màu trung tính cho viền trang, đường kẻ và nhãn nhỏ. Màu hổ phách chỉ còn ở những tín hiệu có nghĩa, như "Cần xem lại" trong thư viện và "Đã sửa" trong lịch sử.

## Báo cáo, tài khoản, quản trị

- Trang báo cáo và trang tài khoản đã dùng tiêu đề `h1` chung và phụ đề `--text-sm`, nên giữ nguyên.
- Lời nhắc ở trang quản trị khi chưa có quyền giờ là một tiêu đề trang (`h1` "Khu vực quản trị", lời giải thích, nút) đặt thẳng trên nền trang, không còn là thẻ. Tiêu đề vẫn nhận focus khi trang mở.
- Tiêu đề `h1`–`h3` lấy cỡ chữ, line-height, độ đậm và letter-spacing từ rule chung `.adventure h1/h2/h3`. Rule riêng của component chỉ đặt margin, màu và bố cục. Muốn một tiêu đề có cỡ khác thì viết selector dưới `.adventure`, vì CSS component nạp trước `adventure.css`.
