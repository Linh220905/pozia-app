# Trả lời App Review — Guideline 2.1 (Information Needed)

> **Trước khi gửi, kiểm tra:**
> - **Phải gỡ 40 dáng "borrowed"** (`src/data/tempBorrowedPoses.ts` + `assets/temp_borrowed_prima/`, 120 ảnh) rồi build lại. Bản build hiện tại đang chứa chúng (`src/data/poses.ts:2625`). Nếu không gỡ thì câu "toàn bộ nội dung là của chúng tôi" ở mục 6 sẽ sai, và app có thể bị từ chối theo Guideline 5.2 (Intellectual Property).
> - Thay các chỗ `[...]` bằng Product ID thật (lấy trong App Store Connect → Subscriptions).
> - Đảm bảo 2 gói đăng ký đã được **đính kèm vào bản submit** (App Store Connect → phiên bản app → In-App Purchases and Subscriptions).
> - Video: đặt iPhone sang tiếng Anh trước khi quay (Settings → General → Language & Region) để app hiện tiếng Anh. Quay trên iPhone thật chạy iOS mới nhất, dùng tài khoản **Sandbox** để mua. Quay theo thứ tự: mở app → onboarding → paywall (bấm "Tiếp tục miễn phí") → thư viện dáng → mở camera, chọn dáng free, chụp, lưu ảnh → Studio (ring light, bộ lọc) → Boards (tạo/xoá board) → bấm dáng PRO → paywall → mua gói → dáng PRO và Custom overlay mở khoá → Settings → Restore Purchases.
>
> Dán phần tiếng Anh dưới đây vào cả **Reply trong App Review** và ô **App Review Information → Notes**.

---

Hello App Review Team,

Thank you for reviewing Pozia. Please find the requested information below. A screen recording captured on a physical iPhone running the latest iOS is attached.

**1. Screen recording**
The attached recording starts from launching the app and shows: onboarding, the pose library, the camera with live pose overlay, capturing and saving a photo, the Studio (ring light and color looks), Boards, and purchasing Pozia Pro (Sandbox) to unlock Pro poses and custom overlays, followed by Restore Purchases.
Pozia has no account registration or login, and no user-generated content shared with other users, so account deletion and content reporting/blocking do not apply.

**2. Purpose and target audience**
Pozia is a posing guide camera. Many people do not know how to pose when someone takes their photo, which leads to stiff, awkward pictures. Pozia shows a semi-transparent mannequin pose outline directly on the live camera view, so the person taking the photo can match the subject's body to the outline and frame the shot well. Each pose includes short posing tips and is grouped by scenario (travel, cafe, street, couple, etc.).
Target audience: young adults and anyone who takes photos of themselves, friends or partners for social media, travel or everyday memories.

**3. How to access the main features**
No login, account, or sample file is required.
- Launch the app and complete the short onboarding. On the paywall, tap "Continue for free" to use the free tier.
- Home tab: browse the pose library by category. Free poses are unlocked; poses marked PRO require a subscription.
- Tap a pose, then open the camera: the pose outline is shown on the live camera. Drag/pinch to align it and adjust opacity, then take the photo. Photos are saved to the device photo library.
- Studio tab: choose a ring light color and a color look (filter) used by the camera.
- Boards tab: bookmark poses and organize them into boards.
- Pro (subscription): unlocks all PRO poses and "Custom" overlay (import a reference photo from the library to use as an overlay). Purchases can be restored from the paywall ("Restore") or Settings.
Language: the app is shown in Vietnamese when the device language is Vietnamese, and in English on all other devices.

**4. External services**
- Apple App Store / StoreKit: in-app subscription payments.
- RevenueCat (react-native-purchases): subscription management and entitlement verification.
No AI services, authentication services, analytics, or other data providers are used. Camera and photos are processed entirely on the device; no photos are uploaded.

**5. Regional differences**
The app functions consistently across all regions. Subscription prices are shown in the local currency by the App Store.

**6. Regulated industry / third-party material**
Not applicable. Pozia does not operate in a regulated industry. All pose illustrations, outlines and images in the app were created by us or for us, and we own the rights to use them.

**7. In-App Purchases**
Pozia Pro, an auto-renewable subscription, offered in two plans:
- Weekly — [product ID] — unlocks all Pro features, renews weekly.
- Yearly — [product ID] — unlocks all Pro features, renews yearly.
Pro unlocks: all PRO poses in the library and the Custom overlay feature (import your own reference photo as a camera overlay). Subscriptions can be cancelled at any time in the user's Apple ID settings, and restored via "Restore Purchases".

Thank you,
Pozia team
