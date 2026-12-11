export const profileData = {
  name: "علیرضا لطفی مقدم",
  nameEn: "Alireza Lotfi Moghaddam",
  shortName: "علیرضا لطفی",
  alias: "Damoon",
  role: "مهندس نرم‌افزار (.NET & Backend)",
  roleEn: "Software Engineer (.NET & Backend)",
  githubUser: "AlirezaLotfiM",
  avatarUrl: "/Damoon-d.jpg",
  avatarWebpUrl: "/Damoon-d.webp",
  location: "تهران",
  statusText: "نداپرداز و بیودارو • تهران",
  heroHeadline:
    "مهندس نرم‌افزار در اکوسیستم .NET؛ با تمرکز بر سامانه‌های نوبت‌دهی، نرم‌افزارهای دسکتاپ و وب، و ارتباط با سخت‌افزار.",
  heroSubtext:
    "از سال ۱۴۰۰ در شرکت نداپرداز انفورماتیک روی توسعه و پشتیبانی نرم‌افزارهای نوبت‌دهی و مدیریت صفِ مستقر در شعب بانک‌ها (ملت، آینده و شهر) کار می‌کنم؛ نرم‌افزارهایی که به‌صورت محلی در هر شعبه اجرا می‌شوند و پایداری کیوسک نوبت‌گیری، کلاینت‌های باجه، نمایشگر سالن و ارتباط با تجهیزات سخت‌افزاری در کارکرد روزمره آن‌ها نقش کلیدی دارد.",
  bio: "مهندس نرم‌افزار با بیش از ۵ سال تجربه عملی در توسعه و نگهداری برنامه‌های دسکتاپ (WPF)، وب‌سرویس‌های بک‌اند (ASP.NET Core)، طراحی پایگاه‌داده (SQL Server) و یکپارچه‌سازی سخت‌افزارهای جانبی (پورت سریال RS-485، چاپگرهای حرارتی و سنسورهای اثر انگشت). دارای کارشناسی ارشد مهندسی کامپیوتر (نرم‌افزار) از دانشگاه علم و صنعت ایران و علاقه‌مند به طراحی سیستم‌های پایدار، معماری‌های پیام‌محور و استفاده هدفمند از ابزارهای هوش مصنوعی در مهندسی نرم‌افزار.",
  contact: {
    email: "hi@alirz.ir",
    linkedin: "https://linkedin.com/in/alireza-lotfi-moghaddam-378a8018a",
    linkedinHandle: "alireza-lotfi-moghaddam",
    telegramUrl: "https://t.me/DAMOON_X",
    telegramId: "@DAMOON_X",
    githubUrl: "https://github.com/AlirezaLotfiM",
    githubHandle: "@AlirezaLotfiM",
    website: "alirezalotfimoghaddam.ir",
  },
  resumeUrl: "/MyResume.pdf",
};

export const flagshipProjects = [
  {
    id: 104,
    slug: "legacy-queue-systems",
    number: "۰۱",
    name: "سامانه نوبت‌دهی و مدیریت صف شعب بانکی",
    title: "سامانه نوبت‌دهی و مدیریت صف شعب بانکی",
    client: "نداپرداز انفورماتیک • شعب بانک‌های ملت، آینده و شهر",
    period: "شهریور ۱۴۰۰ — اکنون",
    status: "عملیاتی (نصب محلی در شعب)",
    language: "C# / WPF / SQL Server / Serial RS-485",
    stackLabel: "C# / WPF / SQL Server / RS-485",
    role: "توسعه‌دهنده و پشتیبان نرم‌افزار",
    isPrivate: true,
    html_url: "#",
    updatedAt: "2025-11-03",
    tagline:
      "مجموعه نرم‌افزارهای محلی مدیریت صف، کیوسک صدور نوبت، کلاینت باجه و ارتباط سخت‌افزاری مستقر در شعب.",
    description:
      "توسعه، نگهداری و پشتیبانی مجموعه نرم‌افزارهای نوبت‌دهی و مدیریت صف نداپرداز که به‌صورت محلی و مستقل (On-Premise) در شعب بانک‌های ملت، آینده و شهر نصب و اجرا می‌شوند؛ شامل کیوسک لمسی صدور فیش (WPF)، نرم‌افزار باجه، نمایشگر سالن و ارتباط سریال با تجهیزات سخت‌افزاری شعبه.",
    tags: [
      "C#",
      ".NET",
      "WPF (MVVM)",
      "WinForms",
      "Serial / RS-485",
      "SQL Server",
      "ESC/POS Printers",
    ],
    metrics: [
      { label: "مدل استقرار", value: "محلی و مستقل در هر شعبه (On-Premise)" },
      { label: "دامنه استفاده", value: "شعب بانک‌های ملت، آینده و شهر" },
      { label: "سابقه فعالیت", value: "از شهریور ۱۴۰۰ تا اکنون" },
    ],
    pipeline: [
      {
        step: "۰۱",
        node: "کیوسک نوبت‌گیری و استند دکمه‌ای",
        type: "client",
        tech: "WPF & RS-485",
      },
      {
        step: "۰۲",
        node: "سرویس محلی مدیریت صف شعبه",
        type: "engine",
        tech: "C# / .NET",
      },
      {
        step: "۰۳",
        node: "کلاینت باجه و نمایشگر سالن",
        type: "hw",
        tech: "Teller & TV Audio",
      },
      {
        step: "۰۴",
        node: "پایگاه‌داده محلی شعبه",
        type: "db",
        tech: "SQL Server",
      },
    ],
    challenge:
      "در این محصول، هر شعبه بانک شبکه و سرور محلی مستقل خود را دارد و سیستم به‌صورت متمرکز کشوری اجرا نمی‌شود. چالش اصلی، حفظ پایداری نرم‌افزار در محیط عملیاتی هر شعبه، جلوگیری از تداخل شماره نوبت‌ها در ساعات شلوغی و مدیریت خطاهای سخت‌افزاری (مثل تمام شدن کاغذ چاپگر حرارتی یا قطع‌ووصل پورت سریال) بدون قفل شدن کیوسک و باجه‌هاست.",
    approach:
      "توسعه و ارتقای بخش‌های مختلف سامانه نوبت‌دهی شامل کیوسک لمسی صدور فیش (WPF)، نرم‌افزار فراخوان پرسنل باجه، موتور نمایشگر تلویزیونی و اعلام صوتی سالن، برقراری ارتباط سریال (RS-485) با کنترل‌یونیت‌های سخت‌افزاری، بهینه‌سازی کوئری‌های SQL Server محلی شعبه و مشارکت در سرویس رزرو نوبت غیرحضوری.",
    impact:
      "کارکرد پایدار روزمره در شعب متعدد بانکی طی بیش از ۵ سال و تسهیل عیب‌یابی، سفارشی‌سازی و پشتیبانی فنی در محیط واقعی شعب.",
    details: [
      "توسعه و نگهداری نرم‌افزار دسکتاپ کیوسک لمسی صدور نوبت با WPF و چاپگر حرارتی ESC/POS",
      "توسعه کلاینت باجه (Teller) با قابلیت فراخوانی، انتقال نوبت بین باجه‌ها و مدیریت اولویت صف",
      "طراحی و نگهداری نرم‌افزار نمایشگر سالن (TV Display) همراه با پخش صوتی شماره نوبت و باجه",
      "ارتباط با استندهای دکمه‌ای و کنترل‌یونیت‌های سخت‌افزاری از طریق پورت سریال و RS-485",
      "بهینه‌سازی کوئری‌های SQL Server محلی هر شعبه و همکاری در سرویس رزرو نوبت غیرحضوری بانک ملت",
    ],
  },
  {
    id: 105,
    slug: "biodaru-qms",
    number: "۰۲",
    name: "سامانه نوبت‌دهی و احراز هویت مراکز اهدای پلاسما",
    title: "سامانه نوبت‌دهی و احراز هویت مراکز اهدای پلاسما",
    client: "بیودارو • مراکز اهدای پلاسما",
    period: "فروردین ۱۴۰۳ — اکنون",
    status: "عملیاتی سازمانی",
    language: "C# / ASP.NET Core / Vue.js 3 / WPF / SignalR / Suprema SDK",
    stackLabel: "ASP.NET Core / Vue 3 / SignalR / WPF",
    role: "طراح و توسعه‌دهنده فول‌استک",
    isPrivate: true,
    html_url: "#",
    updatedAt: "2026-05-20",
    tagline:
      "طراحی و پیاده‌سازی سامانه وب و دسکتاپ برای مدیریت صف ۹ مرحله‌ای اهداکنندگان و تطبیق اثر انگشت.",
    description:
      "بازنویسی سامانه قدیمی نوبت‌دهی و پذیرش مراکز اهدای پلاسما بیودارو با هسته ASP.NET Core، پنل وب Vue.js 3، همگام‌سازی بلادرنگ ایستگاه‌ها با SignalR و سرویس دسکتاپ WPF جهت اتصال به اسکنر اثر انگشت Suprema و اسکنر مدارک WIA.",
    tags: [
      "ASP.NET Core",
      "Vue.js 3",
      "SignalR",
      "WPF Local Agent",
      "Suprema Biometric SDK",
      "WIA Scanner",
      "SQL Server",
    ],
    metrics: [
      { label: "چرخه پذیرش تا خروج", value: "۹ مرحله عملیاتی اهدا" },
      { label: "احراز هویت", value: "تطبیق الگوی اثر انگشت Suprema" },
      { label: "ارتباط ایستگاه‌ها", value: "همگام‌سازی زنده با SignalR" },
    ],
    pipeline: [
      {
        step: "۰۱",
        node: "سنسور اثر انگشت و اسکنر اسناد",
        type: "hw",
        tech: "Suprema & WIA SDK",
      },
      {
        step: "۰۲",
        node: "ایجنت محلی ایستگاه دسکتاپ",
        type: "agent",
        tech: "WPF Bridge",
      },
      {
        step: "۰۳",
        node: "وب‌سرویس مرکزی و هاب صف",
        type: "engine",
        tech: "ASP.NET & SignalR",
      },
      {
        step: "۰۴",
        node: "پنل ایستگاه‌های پذیرش و پزشک",
        type: "client",
        tech: "Vue.js 3 & SQL",
      },
    ],
    challenge:
      "سامانه قدیمی (مبتنی بر جاوا و دلفی) به جای تطبیق الگوی اثر انگشت، در هر مراجعه یک تصویر خام Base64 در دیتابیس ذخیره می‌کرد که موجب کندی و افزایش شدید حجم پایگاه‌داده شده بود و پیگیری دقیق مراحل ۹گانه اهدا (از پذیرش و پرسشنامه تا معاینه پزشک و سالن اهدا) را دشوار می‌ساخت.",
    approach:
      "پیاده‌سازی بک‌اند ماژولار با ASP.NET Core و رابط کاربری وب با Vue.js 3، توسعه یک سرویس واسط محلی با WPF برای فراخوانی SDK سنسور اثر انگشت Suprema (نگهداری تمپلیت باینری سبک به جای تصویر خام) و اسکنر WIA، و استفاده از SignalR برای به‌روزرسانی آنی صف در تمام ایستگاه‌ها.",
    impact:
      "یکپارچه شدن مسیر ۹ مرحله‌ای اهداکنندگان، کاهش چشمگیر حجم پایگاه‌داده با حذف تصاویر خام تکراری و امکان مدیریت متمرکز شعب از طریق پنل مدیریت.",
    details: [
      "تطبیق بیومتریک اثر انگشت با سنسور Suprema و ذخیره تمپلیت باینری به جای تصاویر خام Base64",
      "پوشش مرحله‌به‌مرحله فرآیند ۹گانه اهدای پلاسما از کیوسک پذیرش و پرسشنامه تا اتاق پزشک و سالن اهدا",
      "توسعه سرویس محلی WPF برای ارتباط ایمن مرورگر با سخت‌افزار اثر انگشت، اسکنر اسناد WIA و پخش صوتی",
      "همگام‌سازی لحظه‌ای وضعیت صف بین ایستگاه‌های مختلف مرکز با استفاده از SignalR",
    ],
  },
  {
    id: 106,
    slug: "nava-music-player",
    number: "۰۳",
    name: "اپلیکیشن پخش موسیقی نوا (Nava)",
    title: "اپلیکیشن پخش موسیقی نوا (Nava)",
    client: "پروژه شخصی چندسکویی • کافه‌بازار و مایکت",
    period: "۱۴۰۴",
    status: "منتشرشده در کافه‌بازار و مایکت",
    language: "Flutter / Dart (Android & Windows)",
    stackLabel: "Flutter / Dart / JustAudio",
    role: "توسعه‌دهنده مستقل محصول",
    isPrivate: false,
    html_url: "https://cafebazaar.ir/app/com.damoon.nava.music",
    updatedAt: "2026-03-20",
    links: [
      {
        title: "کافه‌بازار",
        url: "https://cafebazaar.ir/app/com.damoon.nava.music",
      },
      {
        title: "مایکت",
        url: "https://myket.ir/app/com.damoon.nava.music",
      },
    ],
    tagline:
      "توسعه و انتشار اپلیکیشن پخش موسیقی برای اندروید و ویندوز با Flutter و کمک ابزارهای هوش مصنوعی.",
    description:
      "اپلیکیشن پخش موسیقی آفلاین برای اندروید و ویندوز که با Flutter و استفاده هدفمند از ابزارهای هوش مصنوعی توسعه یافته و در کافه‌بازار و مایکت منتشر شده است؛ دارای پخش پایدار در پس‌زمینه، نمایش همگام متن ترانه (Live Lyrics) و شخصی‌سازی پوسته.",
    tags: [
      "Flutter",
      "Dart",
      "JustAudio",
      "Background AudioService",
      "Android & Windows",
      "AI-Assisted Dev",
    ],
    metrics: [
      { label: "پلتفرم اجرا", value: "اندروید و دسکتاپ ویندوز" },
      { label: "وضعیت انتشار", value: "منتشرشده در کافه‌بازار و مایکت" },
      { label: "رویکرد ساخت", value: "Flutter + توسعه به کمک AI" },
    ],
    pipeline: [
      {
        step: "۰۱",
        node: "اسکن فایل‌های صوتی دستگاه",
        type: "db",
        tech: "MediaStore & Hive",
      },
      {
        step: "۰۲",
        node: "موتور صوتی و سرویس پس‌زمینه",
        type: "engine",
        tech: "JustAudio & AudioService",
      },
      {
        step: "۰۳",
        node: "متن ترانه همگام و ابزارهای صوتی",
        type: "ai",
        tech: "Live Lyrics & Studio",
      },
      {
        step: "۰۴",
        node: "رابط کاربری اندروید و ویندوز",
        type: "client",
        tech: "Flutter Cross-Platform",
      },
    ],
    screenshots: [
      {
        id: "nava-player",
        num: "۰۱",
        title: "پخش‌کننده اصلی و کنترل‌های لمسی",
        caption:
          "رابط کاربری پخش موسیقی با کاور آلبوم، ژست‌های حرکتی، کنترل تکرار/شافل و نوار پیشرفت روان.",
        src: "/projects/nava/mobile-player.webp",
        badge: "Now Playing",
        aspect: "portrait",
      },
      {
        id: "nava-lyrics",
        num: "۰۲",
        title: "متن ترانه همگام (Live Lyrics)",
        caption:
          "همگام‌سازی خط‌به‌خط متن ترانه بر اساس زمان پخش آهنگ با اسکرول خودکار و پس‌زمینه محو.",
        src: "/projects/nava/mobile-lyrics.webp",
        badge: "Karaoke Sync",
        aspect: "portrait",
      },
      {
        id: "nava-home",
        num: "۰۳",
        title: "صفحه اصلی و دسته‌بندی ترک‌ها",
        caption:
          "سازمان‌دهی کتابخانه موسیقی محلی، دسته‌بندی آهنگ‌ها و ساخت پلی‌لیست‌های ترکیبی.",
        src: "/projects/nava/mobile-home.webp",
        badge: "Home & Mixes",
        aspect: "portrait",
      },
      {
        id: "nava-studio",
        num: "۰۴",
        title: "جعبه ابزار جانبی و برش صدا",
        caption:
          "امکانات جانبی برای برش فایل صوتی، ساخت کارت آماری شنیداری و اشتراک‌گذاری استوری.",
        src: "/projects/nava/mobile-studio.webp",
        badge: "Audio Tools",
        aspect: "portrait",
      },
      {
        id: "nava-settings",
        num: "۰۵",
        title: "تنظیمات، تم OLED و شخصی‌سازی",
        caption:
          "پشتیبانی از حالت‌های روشن، تاریک و OLED Black، تغییر رنگ تأکیدی و تنظیم اندازه فونت.",
        src: "/projects/nava/mobile-settings.webp",
        badge: "Customization",
        aspect: "portrait",
      },
    ],
    challenge:
      "مدیریت صحیح چرخه حیات پخش صدا در پس‌زمینه اندروید (کنترل از نوتیفیکیشن و قفل صفحه، توقف خودکار هنگام تماس تلفنی یا جدا شدن هدفون) و تبدیل یک ایده شخصی به اپلیکیشن کامل و آماده انتشار در زمان محدود.",
    approach:
      "استفاده از فریم‌ورک Flutter به همراه موتور JustAudio و AudioService برای مدیریت پخش پس‌زمینه، طراحی رابط کاربری سبک با قابلیت نمایش متن ترانه همگام و بهره‌گیری از ابزارهای هوش مصنوعی برای تسریع کدنویسی، بازآرایی و رفع خطا.",
    impact:
      "تجربه عملی تکمیل و انتشار رسمی یک اپلیکیشن چندسکویی از مرحله ایده تا تأیید و عرضه در کافه‌بازار و مایکت.",
    details: [
      "مدیریت پخش پس‌زمینه (Background Audio) و Audio Focus هنگام تماس ورودی و قطع هدفون",
      "خروجی مشترک اندروید و دسکتاپ ویندوز بر پایه یک کدبیس Flutter",
      "امکان نمایش همگام متن ترانه (LRC)، تم OLED و دسته‌بندی فایل‌های صوتی محلی",
      "انتشار رسمی در استورهای کافه‌بازار و مایکت با شناسه com.damoon.nava.music",
    ],
  },
  {
    id: 101,
    slug: "neuroflow-platform",
    number: "۰۴",
    name: "نمونه‌پروژه پردازش ناهمگام پیام (NeuroFlow)",
    title: "نمونه‌پروژه پردازش ناهمگام پیام (NeuroFlow)",
    client: "پروژه تمرینی و مطالعاتی (R&D)",
    period: "مطالعه معماری و تمرین عملی",
    status: "پروژه مطالعاتی و تمرینی",
    language: "C# / .NET Worker Services / RabbitMQ / Redis",
    stackLabel: ".NET Worker / RabbitMQ / Redis",
    role: "توسعه‌دهنده (پروژه یادگیری و آزمایش معماری)",
    isPrivate: true,
    html_url: "#",
    updatedAt: "2025-04-18",
    tagline:
      "پیاده‌سازی آزمایشی صف‌بندی کارها در پس‌زمینه با Worker Services، RabbitMQ و Redis در دات‌نت.",
    description:
      "پروژه تمرینی و تحقیق‌وتوسعه برای آزمودن عملی الگوهای پردازش غیرهمزمان، جداسازی دریافت درخواست از پردازش سنگین با RabbitMQ، کشینگ با Redis و سرویس‌های پس‌زمینه .NET.",
    tags: [
      ".NET Worker Services",
      "RabbitMQ",
      "Redis Cache",
      "Clean Architecture",
      "CQRS",
    ],
    metrics: [
      { label: "ماهیت پروژه", value: "تمرینی و مطالعاتی (R&D)" },
      { label: "الگوی ارتباطی", value: "صف پیام ناهمگام (Pub/Sub)" },
      { label: "هدف فنی", value: "تجربه عملی RabbitMQ و Redis" },
    ],
    pipeline: [
      {
        step: "۰۱",
        node: "دریافت درخواست در وب‌سرویس",
        type: "client",
        tech: "ASP.NET WebAPI",
      },
      {
        step: "۰۲",
        node: "انتشار رویداد در صف پیام",
        type: "queue",
        tech: "RabbitMQ Broker",
      },
      {
        step: "۰۳",
        node: "پردازشگر پس‌زمینه دات‌نت",
        type: "engine",
        tech: ".NET Worker Service",
      },
      {
        step: "۰۴",
        node: "کش وضعیت و ذخیره نتیجه",
        type: "db",
        tech: "Redis & SQL",
      },
    ],
    challenge:
      "این پروژه یک محصول تجاری نیست؛ بلکه تمرینی عملی برای پیاده‌سازی سناریویی است که در آن وب‌سرویس نباید منتظر اتمام کارهای زمان‌بر بماند و وظایف باید با اطمینان در صف پس‌زمینه پردازش شوند.",
    approach:
      "ساخت یک نمونه اولیه با ساختار Clean Architecture که درخواست‌ها را پس از دریافت در WebAPI به صف RabbitMQ می‌سپارد، توسط Worker Service در پس‌زمینه مصرف و پردازش می‌کند و وضعیت اجرای کار را در Redis نگه می‌دارد.",
    impact:
      "تسلط عملی‌تر بر مفاهیم Message Broker، مدیریت Ack/Retry در RabbitMQ و نحوه ترکیب Redis با سرویس‌های پس‌زمینه دات‌نت.",
    details: [
      "پیاده‌سازی نمونه اولیه Publish/Subscribe و Worker Queue با RabbitMQ در C#",
      "استفاده از Worker Services در دات‌نت برای پردازش غیرمسدودکننده وظایف پس‌زمینه",
      "به‌کارگیری Redis برای نگهداری وضعیت موقت پردازش‌ها و کاهش مراجعات تکراری به دیتابیس",
    ],
  },
];

export const additionalProjects = [
  {
    id: 102,
    slug: "biodaroo-training-suite",
    name: "سامانه آموزش و آزمون آنلاین پرسنل بیودارو",
    client: "بیودارو • سامانه داخلی پرسنل",
    period: "۱۴۰۳",
    status: "عملیاتی سازمانی",
    language: "C# / ASP.NET Core / Vue.js / SQL Server",
    stackLabel: "ASP.NET Core / Vue.js / SQL Server",
    role: "توسعه‌دهنده بک‌اند و فرانت‌اند",
    isPrivate: true,
    html_url: "#",
    updatedAt: "2025-03-22",
    description:
      "وب‌اپلیکیشن داخلی برای تعریف دوره‌های آموزشی، برگزاری آزمون‌های زمان‌دار چندگزینه‌ای و تشریحی، تصحیح خودکار و ثبت کارنامه آموزشی کارکنان بیودارو.",
    details: [
      "طراحی جداول SQL Server برای مدیریت سرفصل‌های آموزشی، بانک سؤالات و نتایج آزمون‌ها",
      "پیاده‌سازی وب‌سرویس‌های RESTful با ASP.NET Core و پنل کاربری با Vue.js",
      "افزودن تایمر آزمون، ذخیره خودکار پاسخ‌ها و صدور کارنامه آموزشی پرسنل",
    ],
  },
];

export const allProjects = [...flagshipProjects, ...additionalProjects];

export const engineeringPrinciples = [
  {
    number: "۰۱",
    title: "پایداری در شرایط واقعی محیط",
    description:
      "نرم‌افزاری که روی کیوسک یا سیستم محلی یک شعبه کار می‌کند، همیشه در شرایط آزمایشگاهی نیست؛ تمام شدن کاغذ پرینتر، قطع شدن موقت کابل سریال یا کندی شبکه محلی نباید باعث کرش کردن برنامه یا متوقف شدن کار مراجعه‌کنندگان شود.",
  },
  {
    number: "۰۲",
    title: "معماری متناسب با مسئله، نه پیچیدگی اضافه",
    description:
      "هر پروژه‌ای به توزیع‌شدگی پیچیده نیاز ندارد. ترجیح من انتخاب ساده‌ترین ساختاری است که نیاز واقعی سیستم را تمیز و قابل فهم برآورده کند تا شش ماه بعد هم بتوان خطاهای دیتابیس یا منطق برنامه را به‌سرعت عیب‌یابی کرد.",
  },
  {
    number: "۰۳",
    title: "استفاده مسئولانه از ابزارهای هوش مصنوعی",
    description:
      "ابزارهای هوش مصنوعی سرعت نمونه‌سازی و نوشتن کدهای تکراری را چند برابر می‌کنند، اما جایگزین فهم معماری، بررسی لبه‌های خطا و بازبینی دقیق کد نمی‌شوند؛ ترکیب این دو است که خروجی قابل اعتماد می‌سازد.",
  },
];

export const workExperiences = [
  {
    id: 1,
    title: "توسعه‌دهنده و پشتیبان نرم‌افزارهای نوبت‌دهی شعب",
    company: "شرکت نداپرداز انفورماتیک",
    location: "تهران",
    period: "شهریور ۱۴۰۰ — اکنون",
    summary:
      "توسعه، نگهداری و پشتیبانی فنی مجموعه نرم‌افزارهای نوبت‌دهی و مدیریت صف که به‌صورت محلی در شعب بانک‌های ملت، آینده و شهر نصب و استفاده می‌شوند، به همراه مشارکت در سرویس رزرو نوبت غیرحضوری.",
    description: [
      "توسعه و نگهداری نرم‌افزار دسکتاپ کیوسک‌های لمسی صدور نوبت (WPF) و کلاینت‌های فراخوان باجه (Teller).",
      "توسعه و پشتیبانی نرم‌افزار نمایشگرهای سالنی (TV Display) و ماژول اعلام صوتی شماره نوبت‌ها.",
      "برقراری و عیب‌یابی ارتباط نرم‌افزار با چاپگرهای حرارتی ESC/POS و کنترل‌یونیت‌های سخت‌افزاری از طریق پورت سریال (RS-485).",
      "بهینه‌سازی کوئری‌ها و عیب‌یابی پایگاه‌داده SQL Server مستقر در شعب و همکاری در پشتیبانی سامانه رزرو نوبت غیرحضوری بانک ملت.",
    ],
    technologies: [
      "C#",
      ".NET",
      "WPF",
      "WinForms",
      "SQL Server",
      "Serial / RS-485",
      "REST API",
    ],
  },
  {
    id: 2,
    title: "توسعه‌دهنده فول‌استک سامانه‌های عملیاتی (پروژه‌ای)",
    company: "پروژه‌های سازمانی بیودارو",
    location: "تهران",
    period: "فروردین ۱۴۰۳ — اکنون",
    summary:
      "طراحی و پیاده‌سازی سامانه نوبت‌دهی و احراز هویت اثر انگشت مراکز اهدای پلاسما (QMS) و وب‌اپلیکیشن آموزش و آزمون آنلاین کارکنان.",
    description: [
      "بازنویسی سامانه نوبت‌دهی مراکز اهدای پلاسما با ASP.NET Core و Vue.js 3 برای پوشش چرخه ۹ مرحله‌ای پذیرش تا اهدا.",
      "توسعه سرویس واسط دسکتاپ (WPF) جهت اتصال به سنسور اثر انگشت Suprema (تطبیق الگوی باینری به جای ذخیره تصویر خام) و اسکنر مدارک WIA.",
      "استفاده از SignalR برای همگام‌سازی زنده وضعیت صف بین کیوسک، پذیرش، اتاق پزشک و سالن اهدا.",
      "طراحی و توسعه سامانه آموزش و برگزاری آزمون‌های آنلاین پرسنل بر بستر ASP.NET Core، Vue.js و SQL Server.",
    ],
    technologies: [
      "C#",
      "ASP.NET Core",
      "Vue.js 3",
      "SignalR",
      "WPF",
      "Suprema SDK",
      "WIA SDK",
      "SQL Server",
    ],
  },
];

export const skillDomains = [
  {
    title: "بک‌اند و اکوسیستم .NET",
    items: [
      "C# / .NET",
      "ASP.NET Core WebAPI",
      "RESTful API Design",
      "SignalR (Real-time)",
      "Clean Architecture",
      "Entity Framework Core",
      "Async & Concurrency",
    ],
  },
  {
    title: "دسکتاپ و ارتباط با سخت‌افزار",
    items: [
      "WPF (MVVM)",
      "WinForms",
      "پورت سریال (RS-232 / RS-485)",
      "سنسور اثر انگشت Suprema",
      "اسکنر اسناد WIA SDK",
      "چاپگرهای حرارتی ESC/POS",
    ],
  },
  {
    title: "پایگاه‌داده، فرانت‌اند و ابزارها",
    items: [
      "Microsoft SQL Server",
      "طراحی جداول و بهینه‌سازی T-SQL",
      "Vue.js 3",
      "Flutter / Dart (تجربه پروژه‌ای)",
      "آشنایی عملی با RabbitMQ و Redis",
      "Git & Docker Basics",
    ],
  },
];

export const skillsJsonList = [
  { name: "C# & .NET Ecosystem", level: 85 },
  { name: "ASP.NET Core WebAPI", level: 80 },
  { name: "WPF & Desktop Hardware Integration", level: 80 },
  { name: "Microsoft SQL Server & T-SQL", level: 75 },
  { name: "SignalR (Real-Time WebSockets)", level: 70 },
  { name: "Vue.js 3", level: 60 },
  { name: "Flutter / Dart", level: 50 },
  { name: "RabbitMQ & Redis (R&D / Prototyping)", level: 45 },
];

export const educationList = [
  {
    degree: "کارشناسی ارشد مهندسی کامپیوتر — گرایش نرم‌افزار",
    school: "دانشگاه علم و صنعت ایران، تهران",
    period: "مهر ۱۴۰۲ — شهریور ۱۴۰۴",
    gpa: "۱۷.۲۸",
    keyCourses: "مهندسی نرم‌افزار پیشرفته (۲۰)، پایگاه‌داده پیشرفته (۱۹)، داده‌کاوی (۱۸)",
    thesis:
      "تشخیص ضایعات پوستی مبتنی بر یادگیری عمیق (ترکیب EfficientNet-Lite و خوشه‌بندی Fuzzy C-Means روی دیتاست HAM10000 با درجه «عالی»)",
  },
  {
    degree: "کارشناسی مهندسی کامپیوتر — گرایش نرم‌افزار",
    school: "دانشکده فنی شهید شمسی‌پور، تهران",
    period: "مهر ۱۴۰۰ — شهریور ۱۴۰۲",
  },
  {
    degree: "کاردانی کامپیوتر — فناوری اطلاعات (IT)",
    school: "دانشکده فنی شهید شمسی‌پور، تهران",
    period: "مهر ۱۳۹۸ — شهریور ۱۴۰۰",
  },
];

export const certificationsList = [
  { name: "Advanced Python", provider: "مکتب‌خونه", date: "بهمن ۱۳۹۹" },
  { name: "SQL Fundamentals", provider: "SoloLearn", date: "اسفند ۱۳۹۹" },
  { name: "PHP Course", provider: "SoloLearn", date: "مرداد ۱۳۹۹" },
  { name: "Network+", provider: "مجتمع فنی تهران (واحد نارمک)", date: "مهر ۱۳۹۷" },
];
