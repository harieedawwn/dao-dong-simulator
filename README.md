# Thí nghiệm mô phỏng Dao động cơ

Vật lí 11 (KNTT) – Trường THPT Trần Quốc Toản (Đồng Tháp). Ba mô hình (lò xo ngang, lò xo đứng, con lắc đơn) × ba chế độ (điều hòa, tắt dần, cưỡng bức), 2D và 3D.

## Cấu trúc
- `index.html` – khung trang, importmap Three.js
- `css/` – token, giao diện sáng/tối, bố cục, thành phần
- `js/physics/` – RK4, AGM, mô hình lò xo & con lắc, `engine.js`
- `js/render2d/`, `js/render3d/` – vẽ 2D canvas; 3D nạp động (mất mạng thì chỉ tắt nút 3D)
- `js/graphs/` – x,v,a · W(t) · W(x) · cộng hưởng A(f)
- `js/ui/` – bảng điều khiển, thanh phát, toàn màn hình, xuất CSV
- `js/utils/` – định dạng số, âm thanh UI (tổng hợp, có nút tắt)

## Chạy / Deploy
ES Modules thuần, không build. Chạy cục bộ: `python3 -m http.server` rồi mở `http://localhost:8000`.
GitHub Pages: Settings → Pages → chọn nhánh và thư mục `/ (root)`.

## Phím tắt
Space chạy/tạm dừng · → từng bước · R đặt lại · F toàn màn hình · D sáng/tối · M âm thanh · 1/2/3 chọn mô hình
