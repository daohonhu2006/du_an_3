/**
 * CẤU HÌNH TRANG BIO LINK CÁ NHÂN & KHO TÀI LIỆU DRIVE (DỰ ÁN 3)
 * -------------------------------------------------------------------
 * Bạn có thể sửa trực tiếp các dòng bên dưới, HOẶC mở trang web lên,
 * bấm nút "✏️ Chỉnh sửa" (hoặc thêm ?edit=1 vào cuối link) để nhập trực quan
 * rồi bấm "💾 Tải profile-config.js" về chép đè lên file này.
 */
window.PROFILE_CONFIG = {
  // Giao diện có sẵn: "rose-taphub" | "midnight" | "clean-light" | "matcha-mint" | "sunset-pastel" | "ocean-glass" | "luxury-gold"
  theme: "rose-taphub",

  // Tùy chỉnh màu sắc, ảnh nền & kiểu dáng nâng cao
  customStyle: {
    useCustomColors: false,
    accentPrimary: "#e63b7a",
    accentSecondary: "#ff758f",
    bgMode: "light",         // "dark" | "light" | "custom"
    customBgColor: "#f4f7f6",
    bgImage: "",             // link ảnh nền, tên file (vd: "bg.jpg") hoặc ảnh tải từ máy
    bgOverlay: 55,           // 0..85 (% lớp phủ dịu để chữ dễ đọc trên ảnh nền)
    bgBlur: 2,               // 0..20 (px độ làm mờ ảnh nền)
    cardRadius: "rounded",   // "sharp" | "rounded" | "pill"
    cardSurface: "solid",    // "glass" | "solid" | "outline"
    fontStyle: "sans",       // "sans" | "serif" | "mono"
  },

  // Nhạc nền phát trên trang Bio (MP3 từ máy, file đặt cạnh index.html, link .mp3 hoặc link YouTube/Spotify/SoundCloud)
  music: {
    enabled: false,
    title: "Bài hát yêu thích",
    artist: "Tên ca sĩ",
    src: "",                 // vd: "nhac.mp3", "https://.../song.mp3", hoặc link YouTube/Spotify
    loop: true,
    autoplayOnInteract: false,
  },

  // Chế độ Chỉ Xem công khai (showEditButton: false để khách chỉ xem và bấm link bán hàng/mạng xã hội).
  // Chủ trang mở trực tiếp file index.html trên máy để Thêm/Sửa/Xóa/Lưu, hoặc cài ownerPinHash (SHA-256)
  // nếu muốn tự mở khóa ?edit=1 bằng mật khẩu riêng trên web online.
  showEditButton: false,
  ownerPinHash: "eff8812b7de82e438dea4b0d95925569b3e3783f75d1e327fe35f4cdc77a1e33",

  // Đồng bộ tức thì 1 giây giữa điện thoại, máy tính & khách xem qua Supabase
  // Sau khi tạo project Supabase miễn phí và chạy supabase-setup.sql, điền Project URL và Anon Public Key vào 2 dòng dưới
  cloudSync: {
    supabaseUrl: "",
    supabaseAnonKey: "",
  },

  // Thông tin hồ sơ hiển thị đầu trang
  profile: {
    name: "Đào Hồ Như",
    handle: "@daohonhu2006",
    verified: true,
    badge: "Creator • Chia sẻ tài liệu học tập",
    categories: ["Creator", "Tài liệu", "Lifestyle"],
    bio: "Chào mừng bạn ghé thăm trang thông tin cá nhân & kho tài liệu của mình. Chọn bên dưới để kết nối TikTok, Facebook, Zalo hoặc mở kho Drive nhé!",
    location: "Việt Nam",
    avatar: "",
  },

  // Các nút liên hệ nhanh (để trống "" nếu không muốn hiện)
  quickContacts: {
    phone: "0900000000",
    zaloPhone: "0900000000",
    messengerUrl: "https://m.me/",
    email: "email@example.com",
  },

  // Kết nối Thư viện Google Drive / Kho Tài Liệu Học Tập
  driveLibrary: {
    enabled: true,
    title: "Kho Tài Liệu Học Tập (Google Drive)",
    description: "Tổng hợp giáo trình, slide bài giảng, đề cương ôn tập & bài tập mẫu miễn phí.",
    mainFolderUrl: "https://drive.google.com/",
    mainButtonText: "Mở Toàn Bộ Kho Drive",
    items: [],
  },

  // Lưới sản phẩm / gợi ý nổi bật 2 cột (kiểu TAPhub — thêm ảnh, giá/mô tả & link)
  showcase: {
    enabled: true,
    title: "Sản phẩm & Gợi ý nổi bật",
    items: [],
  },

  // Danh sách các thẻ link mạng xã hội
  // platform hỗ trợ: "tiktok", "facebook", "zalo", "instagram", "youtube", "threads", "github", "drive", "shop", "website"
  links: [
    {
      id: "link-tiktok",
      platform: "tiktok",
      title: "Kênh TikTok Chính Thức",
      subtitle: "Xem video mới nhất & theo dõi mình tại đây",
      url: "https://www.tiktok.com/@username",
      highlight: true,
    },
    {
      id: "link-facebook",
      platform: "facebook",
      title: "Facebook Cá Nhân",
      subtitle: "Kết bạn, nhắn tin và cập nhật bài viết mới",
      url: "https://www.facebook.com/",
      highlight: false,
    },
    {
      id: "link-zalo",
      platform: "zalo",
      title: "Nhắn Tin Qua Zalo",
      subtitle: "Liên hệ hỏi bài & trao đổi tài liệu nhanh",
      url: "https://zalo.me/0900000000",
      highlight: false,
    },
    {
      id: "link-instagram",
      platform: "instagram",
      title: "Instagram",
      subtitle: "Ảnh & Story hằng ngày",
      url: "https://www.instagram.com/",
      highlight: false,
    },
    {
      id: "link-youtube",
      platform: "youtube",
      title: "Kênh YouTube",
      subtitle: "Video hướng dẫn & chia sẻ chi tiết",
      url: "https://www.youtube.com/",
      highlight: false,
    },
  ],

  // Mục giới thiệu ngắn / thẻ kỹ năng - sở thích (tắt mặc định cho gọn; bật lại trong ✏️ Sửa nếu cần)
  about: {
    enabled: false,
    title: "Về mình",
    tags: [],
    note: "",
  },
};
