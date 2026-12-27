import type { ServerResponse } from 'node:http';
import {
  readAccountJsonBody,
  sendAccountJson,
  verifyAuthorizedEmailCaller,
  type AccountRequest,
} from './_accountCore.js';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_SAFE_RE = /^[a-zA-Z0-9._\-\s]{1,64}$/;
const LOGIN_URL = 'https://www.iqroquran.online/';

// Temporarily switch to 'IQRO QURAN <onboarding@resend.dev>' if iqroquran.online is not fully verified in Resend yet.
const DEFAULT_FROM_EMAIL = 'IQRO QURAN <noreply@iqroquran.online>';

interface WelcomeEmailCopy {
  dir: 'ltr' | 'rtl';
  subject: string;
  htmlTitle: string;
  tagline: string;
  greeting: string;
  intro: string;
  usernameLabel: string;
  emailLabel: string;
  roleLabel: string;
  defaultStudentRole: string;
  verifyHint: string;
  ctaLabel: string;
  linkFallback: string;
  closing: string;
}

const WELCOME_TRANSLATIONS: Record<string, WelcomeEmailCopy> = {
  en: {
    dir: 'ltr',
    subject: 'Welcome to IQRO Quran Digital — Your Account Details',
    htmlTitle: 'Welcome to IQRO QURAN',
    tagline: "Learn Iqro, Al-Qur'an & Tajwid",
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Welcome to IQRO Quran Digital. Your account has been successfully registered. Here are your account details:',
    usernameLabel: 'Username',
    emailLabel: 'Email',
    roleLabel: 'Role',
    defaultStudentRole: 'Student / Learner',
    verifyHint:
      'If you also received a verification email from Firebase, please click the verification link to fully enable cloud sync and Guru Ngaji features.',
    ctaLabel: 'Open IQRO QURAN',
    linkFallback: 'Or open the following link in your browser:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  id: {
    dir: 'ltr',
    subject: 'Selamat Datang di IQRO Quran Digital — Rincian Akun Anda',
    htmlTitle: 'Selamat Datang di IQRO QURAN',
    tagline: "Belajar Iqro, Al-Qur'an & Tajwid",
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Selamat bergabung di IQRO Quran Digital. Akun Anda telah berhasil didaftarkan. Berikut adalah rincian akun Anda:',
    usernameLabel: 'Username',
    emailLabel: 'Email',
    roleLabel: 'Peran',
    defaultStudentRole: 'Siswa / Santri',
    verifyHint:
      'Jika Anda juga menerima email verifikasi dari Firebase, silakan klik tautan verifikasi tersebut agar fitur sinkronisasi cloud dan Guru Ngaji aktif sepenuhnya.',
    ctaLabel: 'Masuk ke IQRO QURAN',
    linkFallback: 'Atau buka tautan berikut di browser Anda:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  ms: {
    dir: 'ltr',
    subject: 'Selamat Datang ke IQRO Quran Digital — Butiran Akaun Anda',
    htmlTitle: 'Selamat Datang ke IQRO QURAN',
    tagline: "Belajar Iqro, Al-Qur'an & Tajwid",
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Selamat menyertai IQRO Quran Digital. Akaun anda telah berjaya didaftarkan. Berikut ialah butiran akaun anda:',
    usernameLabel: 'Nama Pengguna',
    emailLabel: 'E-mel',
    roleLabel: 'Peranan',
    defaultStudentRole: 'Pelajar / Santri',
    verifyHint:
      'Jika anda turut menerima e-mel pengesahan daripada Firebase, sila klik pautan pengesahan tersebut untuk mengaktifkan penyegerakan awan dan Guru Ngaji sepenuhnya.',
    ctaLabel: 'Log Masuk ke IQRO QURAN',
    linkFallback: 'Atau buka pautan berikut dalam pelayar anda:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  ar: {
    dir: 'rtl',
    subject: 'مرحبًا بك في IQRO Quran Digital — تفاصيل حسابك',
    htmlTitle: 'مرحبًا بك في IQRO QURAN',
    tagline: 'تعلّم إقرأ والقرآن الكريم والتجويد',
    greeting: 'السلام عليكم ورحمة الله وبركاته،',
    intro: 'مرحبًا بك في IQRO Quran Digital. تم تسجيل حسابك بنجاح. فيما يلي تفاصيل حسابك:',
    usernameLabel: 'اسم المستخدم',
    emailLabel: 'البريد الإلكتروني',
    roleLabel: 'الدور',
    defaultStudentRole: 'طالب / متعلّم',
    verifyHint:
      'إذا وصلتك أيضًا رسالة تأكيد من Firebase، يرجى النقر على رابط التحقق لتفعيل المزامنة السحابية وميزات معلم القرآن بالكامل.',
    ctaLabel: 'الدخول إلى IQRO QURAN',
    linkFallback: 'أو افتح الرابط التالي في متصفحك:',
    closing: 'وعليكم السلام ورحمة الله وبركاته.',
  },
  fr: {
    dir: 'ltr',
    subject: 'Bienvenue sur IQRO Quran Digital — Détails de votre compte',
    htmlTitle: 'Bienvenue sur IQRO QURAN',
    tagline: "Apprenez l'Iqro, le Coran et le Tajwid",
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Bienvenue sur IQRO Quran Digital. Votre compte a été créé avec succès. Voici les détails de votre compte :',
    usernameLabel: "Nom d'utilisateur",
    emailLabel: 'E-mail',
    roleLabel: 'Rôle',
    defaultStudentRole: 'Étudiant / Apprenant',
    verifyHint:
      'Si vous avez également reçu un e-mail de vérification de Firebase, veuillez cliquer sur le lien pour activer la synchronisation cloud et les fonctionnalités Guru Ngaji.',
    ctaLabel: 'Ouvrir IQRO QURAN',
    linkFallback: 'Ou ouvrez le lien suivant dans votre navigateur :',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  es: {
    dir: 'ltr',
    subject: 'Bienvenido a IQRO Quran Digital — Detalles de tu cuenta',
    htmlTitle: 'Bienvenido a IQRO QURAN',
    tagline: 'Aprende Iqro, el Corán y Tajwid',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Bienvenido a IQRO Quran Digital. Tu cuenta ha sido registrada con éxito. Aquí tienes los detalles de tu cuenta:',
    usernameLabel: 'Nombre de usuario',
    emailLabel: 'Correo electrónico',
    roleLabel: 'Rol',
    defaultStudentRole: 'Estudiante / Aprendiz',
    verifyHint:
      'Si también recibiste un correo de verificación de Firebase, haz clic en el enlace para habilitar completamente la sincronización en la nube y Guru Ngaji.',
    ctaLabel: 'Abrir IQRO QURAN',
    linkFallback: 'O abre el siguiente enlace en tu navegador:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  de: {
    dir: 'ltr',
    subject: 'Willkommen bei IQRO Quran Digital — Ihre Kontodaten',
    htmlTitle: 'Willkommen bei IQRO QURAN',
    tagline: 'Iqro, Koran & Tajwid lernen',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Willkommen bei IQRO Quran Digital. Ihr Konto wurde erfolgreich registriert. Hier sind Ihre Kontodaten:',
    usernameLabel: 'Benutzername',
    emailLabel: 'E-Mail',
    roleLabel: 'Rolle',
    defaultStudentRole: 'Schüler / Lernender',
    verifyHint:
      'Falls Sie auch eine Bestätigungs-E-Mail von Firebase erhalten haben, klicken Sie bitte auf den Link, um Cloud-Sync und Guru Ngaji vollständig zu aktivieren.',
    ctaLabel: 'IQRO QURAN öffnen',
    linkFallback: 'Oder öffnen Sie folgenden Link in Ihrem Browser:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  tr: {
    dir: 'ltr',
    subject: "IQRO Quran Digital'e Hoş Geldiniz — Hesap Bilgileriniz",
    htmlTitle: "IQRO QURAN'a Hoş Geldiniz",
    tagline: "İkra, Kur'an-ı Kerim ve Tecvid Öğrenin",
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      "IQRO Quran Digital'e hoş geldiniz. Hesabınız başarıyla oluşturuldu. Hesap bilgileriniz aşağıdadır:",
    usernameLabel: 'Kullanıcı Adı',
    emailLabel: 'E-posta',
    roleLabel: 'Rol',
    defaultStudentRole: 'Öğrenci / Talebe',
    verifyHint:
      "Firebase'den bir doğrulama e-postası da aldıysanız, bulut senkronizasyonunu ve Guru Ngaji özelliklerini etkinleştirmek için lütfen doğrulama bağlantısına tıklayın.",
    ctaLabel: "IQRO QURAN'ı Aç",
    linkFallback: 'Veya tarayıcınızda şu bağlantıyı açın:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  ur: {
    dir: 'rtl',
    subject: 'IQRO Quran Digital میں خوش آمدید — آپ کے اکاؤنٹ کی تفصیلات',
    htmlTitle: 'IQRO QURAN میں خوش آمدید',
    tagline: 'اقرا، قرآن مجید اور تجوید سیکھیں',
    greeting: 'السلام علیکم ورحمۃ اللہ وبرکاتہ،',
    intro: 'IQRO Quran Digital میں خوش آمدید۔ آپ کا اکاؤنٹ کامیابی سے رجسٹر ہو گیا ہے۔ آپ کے اکاؤنٹ کی تفصیلات درج ذیل ہیں:',
    usernameLabel: 'صارف نام',
    emailLabel: 'ای میل',
    roleLabel: 'کردار',
    defaultStudentRole: 'طالب علم',
    verifyHint:
      'اگر آپ کو Firebase کی جانب سے تصدیقی ای میل بھی موصول ہوئی ہے تو کلاؤڈ سنک اور Guru Ngaji فیچرز کو مکمل طور پر فعال کرنے کے لیے لنک پر کلک کریں۔',
    ctaLabel: 'IQRO QURAN کھولیں',
    linkFallback: 'یا اپنے براؤزر میں یہ لنک کھولیں:',
    closing: 'وعلیکم السلام ورحمۃ اللہ وبرکاتہ۔',
  },
  pt: {
    dir: 'ltr',
    subject: 'Bem-vindo ao IQRO Quran Digital — Detalhes da sua conta',
    htmlTitle: 'Bem-vindo ao IQRO QURAN',
    tagline: 'Aprenda Iqro, Alcorão e Tajwid',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Bem-vindo ao IQRO Quran Digital. Sua conta foi registrada com sucesso. Aqui estão os detalhes da sua conta:',
    usernameLabel: 'Usuário',
    emailLabel: 'E-mail',
    roleLabel: 'Função',
    defaultStudentRole: 'Estudante / Aluno',
    verifyHint:
      'Se você também recebeu um e-mail de verificação do Firebase, clique no link para ativar totalmente a sincronização na nuvem e o Guru Ngaji.',
    ctaLabel: 'Abrir IQRO QURAN',
    linkFallback: 'Ou abra o seguinte link no seu navegador:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  nl: {
    dir: 'ltr',
    subject: 'Welkom bij IQRO Quran Digital — Uw accountgegevens',
    htmlTitle: 'Welkom bij IQRO QURAN',
    tagline: 'Leer Iqro, de Koran & Tajwid',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Welkom bij IQRO Quran Digital. Uw account is succesvol geregistreerd. Hier zijn uw accountgegevens:',
    usernameLabel: 'Gebruikersnaam',
    emailLabel: 'E-mail',
    roleLabel: 'Rol',
    defaultStudentRole: 'Student / Leerling',
    verifyHint:
      'Als u ook een verificatie-e-mail van Firebase hebt ontvangen, klik dan op de link om cloudsynchronisatie en Guru Ngaji volledig in te schakelen.',
    ctaLabel: 'IQRO QURAN openen',
    linkFallback: 'Of open de volgende link in uw browser:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  ru: {
    dir: 'ltr',
    subject: 'Добро пожаловать в IQRO Quran Digital — данные вашей учетной записи',
    htmlTitle: 'Добро пожаловать в IQRO QURAN',
    tagline: 'Изучайте Икро, Коран и Таджвид',
    greeting: 'Ассаляму алейкум ва рахматуллахи ва баракятух,',
    intro:
      'Добро пожаловать в IQRO Quran Digital. Ваш аккаунт успешно зарегистрирован. Вот данные вашей учетной записи:',
    usernameLabel: 'Имя пользователя',
    emailLabel: 'Эл. почта',
    roleLabel: 'Роль',
    defaultStudentRole: 'Ученик / Студент',
    verifyHint:
      'Если вы также получили письмо с подтверждением от Firebase, перейдите по ссылке, чтобы полностью включить облачную синхронизацию и функции Guru Ngaji.',
    ctaLabel: 'Открыть IQRO QURAN',
    linkFallback: 'Или откройте эту ссылку в браузере:',
    closing: 'Ва алейкум ассалям ва рахматуллахи ва баракятух.',
  },
  zh: {
    dir: 'ltr',
    subject: '欢迎使用 IQRO Quran Digital — 您的账号信息',
    htmlTitle: '欢迎使用 IQRO QURAN',
    tagline: '学习 Iqro、《古兰经》与 Tajwid',
    greeting: '愿平安、慈悯与吉庆降临您（Assalamu’alaikum），',
    intro: '欢迎加入 IQRO Quran Digital！您的账号已成功注册，以下是您的账号详情：',
    usernameLabel: '用户名',
    emailLabel: '电子邮箱',
    roleLabel: '身份',
    defaultStudentRole: '学生 / 学习者',
    verifyHint: '如果您还收到了来自 Firebase 的验证邮件，请点击验证链接以完整启用云端同步和 Guru Ngaji 功能。',
    ctaLabel: '打开 IQRO QURAN',
    linkFallback: '或在浏览器中打开以下链接：',
    closing: 'Wassalamu’alaikum warahmatullahi wabarakatuh.',
  },
  ja: {
    dir: 'ltr',
    subject: 'IQRO Quran Digital へようこそ — アカウント情報',
    htmlTitle: 'IQRO QURAN へようこそ',
    tagline: 'Iqro・クルアーン・タジュウィードを学ぶ',
    greeting: 'アッサラーム・アライクム、',
    intro: 'IQRO Quran Digital へのご登録ありがとうございます。アカウントの詳細をお知らせします：',
    usernameLabel: 'ユーザー名',
    emailLabel: 'メールアドレス',
    roleLabel: '役割',
    defaultStudentRole: '学習者 / 生徒',
    verifyHint: 'Firebase から確認メールが届いている場合は、リンクをクリックしてクラウド同期と Guru Ngaji 機能を有効にしてください。',
    ctaLabel: 'IQRO QURAN を開く',
    linkFallback: 'またはブラウザで次のリンクを開いてください：',
    closing: 'ワッサラーム・アライクム。',
  },
  ko: {
    dir: 'ltr',
    subject: 'IQRO Quran Digital에 오신 것을 환영합니다 — 계정 정보',
    htmlTitle: 'IQRO QURAN에 오신 것을 환영합니다',
    tagline: 'Iqro, 꾸란 및 타즈위드 학습',
    greeting: '아쌀라무 알라이쿰,',
    intro: 'IQRO Quran Digital 가입이 완료되었습니다. 아래는 귀하의 계정 정보입니다:',
    usernameLabel: '사용자 이름',
    emailLabel: '이메일',
    roleLabel: '역할',
    defaultStudentRole: '학생 / 학습자',
    verifyHint: 'Firebase 인증 이메일을 받으신 경우 링크를 클릭하여 클라우드 동기화 및 Guru Ngaji 기능을 활성화해 주세요.',
    ctaLabel: 'IQRO QURAN 열기',
    linkFallback: '또는 브라우저에서 다음 링크를 열어주세요:',
    closing: '와쌀라무 알라이쿰.',
  },
  hi: {
    dir: 'ltr',
    subject: 'IQRO Quran Digital में आपका स्वागत है — आपके खाते का विवरण',
    htmlTitle: 'IQRO QURAN में आपका स्वागत है',
    tagline: 'इक़रा, क़ुरआन और तजवीद सीखें',
    greeting: 'अस्सलामु अलैकुम व रहमतुल्लाहि व बरकातुहु,',
    intro: 'IQRO Quran Digital में आपका स्वागत है। आपका खाता सफलतापूर्वक पंजीकृत हो गया है। आपके खाते का विवरण:',
    usernameLabel: 'यूज़रनेम',
    emailLabel: 'ईमेल',
    roleLabel: 'भूमिका',
    defaultStudentRole: 'छात्र / शिक्षार्थी',
    verifyHint: 'यदि आपको Firebase से सत्यापन ईमेल भी प्राप्त हुआ है, तो क्लाउड सिंक और Guru Ngaji सुविधाओं को पूरी तरह सक्षम करने के लिए लिंक पर क्लिक करें।',
    ctaLabel: 'IQRO QURAN खोलें',
    linkFallback: 'या अपने ब्राउज़र में निम्न लिंक खोलें:',
    closing: 'वस्सलामु अलैकुम।',
  },
  it: {
    dir: 'ltr',
    subject: 'Benvenuto su IQRO Quran Digital — Dettagli del tuo account',
    htmlTitle: 'Benvenuto su IQRO QURAN',
    tagline: 'Impara Iqro, il Corano e il Tajwid',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Benvenuto su IQRO Quran Digital. Il tuo account è stato registrato con successo. Ecco i dettagli del tuo account:',
    usernameLabel: 'Nome utente',
    emailLabel: 'E-mail',
    roleLabel: 'Ruolo',
    defaultStudentRole: 'Studente / Apprendista',
    verifyHint:
      'Se hai ricevuto anche un’e-mail di verifica da Firebase, clicca sul link per attivare la sincronizzazione cloud e le funzionalità Guru Ngaji.',
    ctaLabel: 'Apri IQRO QURAN',
    linkFallback: 'Oppure apri il seguente link nel tuo browser:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  fil: {
    dir: 'ltr',
    subject: 'Maligayang pagdating sa IQRO Quran Digital — Detalye ng iyong account',
    htmlTitle: 'Maligayang pagdating sa IQRO QURAN',
    tagline: "Mag-aral ng Iqro, Al-Qur'an at Tajwid",
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Maligayang pagdating sa IQRO Quran Digital. Matagumpay na nairehistro ang iyong account. Narito ang mga detalye ng iyong account:',
    usernameLabel: 'Username',
    emailLabel: 'Email',
    roleLabel: 'Tungkulin',
    defaultStudentRole: 'Mag-aaral',
    verifyHint:
      'Kung nakatanggap ka rin ng verification email mula sa Firebase, i-click ang link upang lubos na ma-enable ang cloud sync at Guru Ngaji.',
    ctaLabel: 'Buksan ang IQRO QURAN',
    linkFallback: 'O buksan ang sumusunod na link sa iyong browser:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  vi: {
    dir: 'ltr',
    subject: 'Chào mừng đến với IQRO Quran Digital — Thông tin tài khoản của bạn',
    htmlTitle: 'Chào mừng đến với IQRO QURAN',
    tagline: 'Học Iqro, Kinh Qur’an & Tajwid',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Chào mừng bạn đến với IQRO Quran Digital. Tài khoản của bạn đã được đăng ký thành công. Dưới đây là thông tin tài khoản của bạn:',
    usernameLabel: 'Tên đăng nhập',
    emailLabel: 'Email',
    roleLabel: 'Vai trò',
    defaultStudentRole: 'Học viên',
    verifyHint:
      'Nếu bạn cũng nhận được email xác minh từ Firebase, vui lòng nhấn vào liên kết để kích hoạt đầy đủ đồng bộ đám mây và Guru Ngaji.',
    ctaLabel: 'Mở IQRO QURAN',
    linkFallback: 'Hoặc mở liên kết sau trên trình duyệt của bạn:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  th: {
    dir: 'ltr',
    subject: 'ยินดีต้อนรับสู่ IQRO Quran Digital — รายละเอียดบัญชีของคุณ',
    htmlTitle: 'ยินดีต้อนรับสู่ IQRO QURAN',
    tagline: 'เรียนรู้อิกรออ์ อัลกุรอาน และตัจญ์วีด',
    greeting: 'อัสลามุอะลัยกุม วะเราะฮ์มะตุลลอฮิ วะบะเราะกาตุฮ์,',
    intro: 'ยินดีต้อนรับสู่ IQRO Quran Digital บัญชีของคุณได้รับการลงทะเบียนเรียบร้อยแล้ว นี่คือรายละเอียดบัญชีของคุณ:',
    usernameLabel: 'ชื่อผู้ใช้',
    emailLabel: 'อีเมล',
    roleLabel: 'บทบาท',
    defaultStudentRole: 'นักเรียน / ผู้เรียน',
    verifyHint: 'หากคุณได้รับอีเมลยืนยันจาก Firebase ด้วย กรุณาคลิกลิงก์ยืนยันเพื่อเปิดใช้งานการซิงค์คลาวด์และ Guru Ngaji อย่างสมบูรณ์',
    ctaLabel: 'เปิด IQRO QURAN',
    linkFallback: 'หรือเปิดลิงก์ต่อไปนี้ในเบราว์เซอร์ของคุณ:',
    closing: 'วัสลามุอะลัยกุม วะเราะฮ์มะตุลลอฮิ วะบะเราะกาตุฮ์',
  },
  fa: {
    dir: 'rtl',
    subject: 'به IQRO Quran Digital خوش آمدید — مشخصات حساب شما',
    htmlTitle: 'به IQRO QURAN خوش آمدید',
    tagline: 'آموزش اقرا، قرآن کریم و تجوید',
    greeting: 'السلام علیکم و رحمة الله و برکاته،',
    intro: 'به IQRO Quran Digital خوش آمدید. حساب شما با موفقیت ثبت شد. مشخصات حساب شما:',
    usernameLabel: 'نام کاربری',
    emailLabel: 'ایمیل',
    roleLabel: 'نقش',
    defaultStudentRole: 'دانش‌آموز / قرآن‌آموز',
    verifyHint:
      'اگر ایمیل تأیید Firebase را نیز دریافت کرده‌اید، لطفاً روی پیوند آن کلیک کنید تا همگام‌سازی ابری و بخش Guru Ngaji فعال شوند.',
    ctaLabel: 'ورود به IQRO QURAN',
    linkFallback: 'یا پیوند زیر را در مرورگر خود باز کنید:',
    closing: 'وعلیکم السلام و رحمة الله و برکاته.',
  },
  ku: {
    dir: 'rtl',
    subject: 'Bi xêr hatî IQRO Quran Digital — Agahiyên hesabê te',
    htmlTitle: 'Bi xêr hatî IQRO QURAN',
    tagline: 'Iqro, Quran û Tecwîd fêr bibe',
    greeting: 'Silav û rehmeta Xwedê li te be,',
    intro: 'Bi xêr hatî IQRO Quran Digital. Hesabê te bi serkeftî hate tomarkirin. Agahiyên hesabê te:',
    usernameLabel: 'Navê bikarhêner',
    emailLabel: 'E-name',
    roleLabel: 'Rol',
    defaultStudentRole: 'Xwendekar',
    verifyHint:
      'Heke te e-nameya piştrastkirinê ya Firebase jî wergirtibe, ji kerema xwe li lînkê bitikîne da ku hevdengkirina ewr û Guru Ngaji çalak bibin.',
    ctaLabel: 'IQRO QURAN veke',
    linkFallback: 'An vê lînkê di geroka xwe de veke:',
    closing: 'Silav û rehmeta Xwedê.',
  },
  pl: {
    dir: 'ltr',
    subject: 'Witamy w IQRO Quran Digital — Szczegóły Twojego konta',
    htmlTitle: 'Witamy w IQRO QURAN',
    tagline: 'Ucz się Iqro, Koranu i Tajwid',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Witamy w IQRO Quran Digital. Twoje konto zostało pomyślnie zarejestrowane. Oto dane Twojego konta:',
    usernameLabel: 'Nazwa użytkownika',
    emailLabel: 'E-mail',
    roleLabel: 'Rola',
    defaultStudentRole: 'Uczeń / Kursant',
    verifyHint:
      'Jeśli otrzymałeś również wiadomość weryfikacyjną z Firebase, kliknij link, aby w pełni włączyć synchronizację w chmurze i funkcje Guru Ngaji.',
    ctaLabel: 'Otwórz IQRO QURAN',
    linkFallback: 'Lub otwórz poniższy link w przeglądarce:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  sv: {
    dir: 'ltr',
    subject: 'Välkommen till IQRO Quran Digital — Dina kontouppgifter',
    htmlTitle: 'Välkommen till IQRO QURAN',
    tagline: 'Lär dig Iqro, Koranen och Tajwid',
    greeting: "Assalamu'alaikum warahmatullahi wabarakatuh,",
    intro:
      'Välkommen till IQRO Quran Digital. Ditt konto har registrerats. Här är dina kontouppgifter:',
    usernameLabel: 'Användarnamn',
    emailLabel: 'E-post',
    roleLabel: 'Roll',
    defaultStudentRole: 'Elev / Student',
    verifyHint:
      'Om du även har fått ett verifieringsmejl från Firebase, klicka på länken för att aktivera molnsynkronisering och Guru Ngaji fullt ut.',
    ctaLabel: 'Öppna IQRO QURAN',
    linkFallback: 'Eller öppna följande länk i din webbläsare:',
    closing: "Wassalamu'alaikum warahmatullahi wabarakatuh.",
  },
  uz: {
    dir: 'ltr',
    subject: 'IQRO Quran Digital ga xush kelibsiz — Hisobingiz ma’lumotlari',
    htmlTitle: 'IQRO QURAN ga xush kelibsiz',
    tagline: "Iqro, Qur'on va Tajvidni o'rganing",
    greeting: 'Assalomu alaykum va rahmatullohi va barokatuh,',
    intro:
      "IQRO Quran Digital ga xush kelibsiz. Hisobingiz muvaffaqiyatli ro'yxatdan o'tkazildi. Hisobingiz ma'lumotlari:",
    usernameLabel: 'Foydalanuvchi nomi',
    emailLabel: 'Elektron pochta',
    roleLabel: 'Rol',
    defaultStudentRole: "O'quvchi / Talaba",
    verifyHint:
      "Agar Firebase dan tasdiqlash xati ham olgan bo'lsangiz, bulutli sinxronizatsiya va Guru Ngaji imkoniyatlarini to'liq yoqish uchun havolani bosing.",
    ctaLabel: 'IQRO QURAN ni ochish',
    linkFallback: 'Yoki brauzeringizda quyidagi havolani oching:',
    closing: 'Va alaykum assalom va rahmatullohi va barokatuh.',
  },
};

const DEFAULT_STUDENT_ROLE_ALIASES = new Set([
  '',
  'siswa / santri',
  'student / learner',
  'student',
  'siswa',
  'santri',
]);

function resolveLocale(raw: unknown): string {
  if (typeof raw !== 'string') return 'en';
  const normalized = raw.trim().toLowerCase().replace(/_/g, '-');
  if (!normalized) return 'en';
  if (normalized in WELCOME_TRANSLATIONS) return normalized;
  const base = normalized.split('-')[0] || 'en';
  return base in WELCOME_TRANSLATIONS ? base : 'en';
}

const emailRateLimitBuckets = new Map<string, { count: number; resetAt: number }>();

function checkEmailRateLimit(key: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now();
  const current = emailRateLimitBuckets.get(key);
  if (!current || current.resetAt <= now) {
    emailRateLimitBuckets.set(key, { count: 1, resetAt: now + windowMs });
    if (emailRateLimitBuckets.size > 500) {
      for (const [k, v] of emailRateLimitBuckets.entries()) {
        if (v.resetAt <= now) emailRateLimitBuckets.delete(k);
      }
    }
    return true;
  }
  if (current.count >= maxRequests) {
    return false;
  }
  current.count += 1;
  return true;
}

function getClientIp(req: AccountRequest): string {
  const forwarded = req.headers['x-forwarded-for'];
  const first =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0]?.trim()
      : Array.isArray(forwarded)
      ? forwarded[0]?.trim()
      : '';
  return first || req.socket?.remoteAddress || 'unknown';
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildWelcomeEmailHtml(params: {
  locale: string;
  copy: WelcomeEmailCopy;
  username: string;
  email: string;
  role: string;
  loginUrl: string;
}): string {
  const { locale, copy } = params;
  const align = copy.dir === 'rtl' ? 'right' : 'left';
  const safeLocale = escapeHtml(locale);
  const safeDir = copy.dir;
  const safeTitle = escapeHtml(copy.htmlTitle);
  const safeTagline = escapeHtml(copy.tagline);
  const safeGreeting = escapeHtml(copy.greeting);
  const safeIntro = escapeHtml(copy.intro);
  const safeUsernameLabel = escapeHtml(copy.usernameLabel);
  const safeEmailLabel = escapeHtml(copy.emailLabel);
  const safeRoleLabel = escapeHtml(copy.roleLabel);
  const safeUsername = escapeHtml(params.username);
  const safeEmail = escapeHtml(params.email);
  const safeRole = escapeHtml(params.role);
  const safeVerifyHint = escapeHtml(copy.verifyHint);
  const safeCtaLabel = escapeHtml(copy.ctaLabel);
  const safeLinkFallback = escapeHtml(copy.linkFallback);
  const safeClosing = escapeHtml(copy.closing);
  const safeUrl = escapeHtml(params.loginUrl);

  return `<!DOCTYPE html>
<html lang="${safeLocale}" dir="${safeDir}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${safeTitle}</title>
  </head>
  <body style="margin:0;padding:0;background-color:#f4f7f6;font-family:Arial,Helvetica,sans-serif;color:#1e293b;direction:${safeDir};text-align:${align};">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #d1e7dd;">
            <tr>
              <td style="background-color:#036666;padding:24px 28px;text-align:center;">
                <h1 style="margin:0;color:#ffffff;font-size:22px;letter-spacing:0.5px;">IQRO QURAN DIGITAL</h1>
                <p style="margin:6px 0 0;color:#d1fae5;font-size:13px;">${safeTagline}</p>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;text-align:${align};">
                <p style="margin:0 0 14px;font-size:16px;font-weight:bold;color:#036666;">${safeGreeting}</p>
                <p style="margin:0 0 18px;font-size:14px;line-height:1.6;color:#334155;">
                  ${safeIntro}
                </p>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;margin:0 0 20px;">
                  <tr>
                    <td style="padding:14px 18px;font-size:14px;line-height:1.8;color:#0f172a;text-align:${align};">
                      <div><strong>${safeUsernameLabel}:</strong> ${safeUsername}</div>
                      <div><strong>${safeEmailLabel}:</strong> ${safeEmail}</div>
                      <div><strong>${safeRoleLabel}:</strong> ${safeRole}</div>
                    </td>
                  </tr>
                </table>
                <p style="margin:0 0 20px;font-size:13px;line-height:1.6;color:#475569;">
                  ${safeVerifyHint}
                </p>
                <div style="text-align:center;margin:24px 0;">
                  <a href="${safeUrl}" style="display:inline-block;background-color:#036666;color:#ffffff;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 26px;border-radius:10px;">
                    ${safeCtaLabel}
                  </a>
                </div>
                <p style="margin:0;font-size:12px;line-height:1.5;color:#64748b;word-break:break-all;">
                  ${safeLinkFallback}<br />
                  <a href="${safeUrl}" style="color:#036666;">${safeUrl}</a>
                </p>
              </td>
            </tr>
            <tr>
              <td style="background-color:#f8fafc;padding:16px 28px;text-align:center;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;">
                ${safeClosing}<br />
                © IQRO Quran Digital · Te_eR™ Inovative
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export default async function handler(req: AccountRequest, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendAccountJson(res, 405, { error: 'Method not allowed.' });
    return;
  }

  const caller = await verifyAuthorizedEmailCaller(req);
  if (!caller) {
    sendAccountJson(res, 401, {
      code: 'UNAUTHORIZED',
      error: 'Authentication is required to send welcome email.',
    });
    return;
  }

  const ip = getClientIp(req);
  if (!checkEmailRateLimit(`ip:${ip}`, 10, 15 * 60 * 1000)) {
    sendAccountJson(res, 429, {
      code: 'TOO_MANY_REQUESTS',
      error: 'Too many email requests. Please try again later.',
    });
    return;
  }

  const body = await readAccountJsonBody(req);
  const rawEmail = typeof body.email === 'string' ? body.email.trim() : '';
  const rawUsername = typeof body.username === 'string' ? body.username.trim() : '';
  const rawRole = typeof body.role === 'string' ? body.role.trim() : '';
  const locale = resolveLocale(body.locale ?? body.language);
  const copy = WELCOME_TRANSLATIONS[locale] || WELCOME_TRANSLATIONS.en;

  if (!EMAIL_RE.test(rawEmail) || rawEmail.length > 160) {
    sendAccountJson(res, 400, { code: 'INVALID_EMAIL', error: 'Invalid email address.' });
    return;
  }

  if (rawEmail.toLowerCase() !== caller.email.toLowerCase()) {
    sendAccountJson(res, 403, {
      code: 'EMAIL_MISMATCH',
      error: 'Email address does not match the authenticated account.',
    });
    return;
  }

  if (!checkEmailRateLimit(`email:${rawEmail.toLowerCase()}`, 3, 15 * 60 * 1000)) {
    sendAccountJson(res, 429, {
      code: 'TOO_MANY_REQUESTS',
      error: 'Welcome email was recently sent for this address.',
    });
    return;
  }

  const safeUsername = USERNAME_SAFE_RE.test(rawUsername)
    ? rawUsername
    : rawEmail.split('@')[0].slice(0, 32);

  const safeRole = DEFAULT_STUDENT_ROLE_ALIASES.has(rawRole.toLowerCase())
    ? copy.defaultStudentRole
    : rawRole.slice(0, 40) || copy.defaultStudentRole;

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim();
  if (!resendApiKey) {
    sendAccountJson(res, 503, {
      code: 'RESEND_NOT_CONFIGURED',
      error: 'RESEND_API_KEY is not configured on the server.',
    });
    return;
  }

  const html = buildWelcomeEmailHtml({
    locale,
    copy,
    username: safeUsername,
    email: rawEmail,
    role: safeRole,
    loginUrl: LOGIN_URL,
  });

  const text = [
    copy.greeting,
    '',
    copy.intro,
    `${copy.usernameLabel}: ${safeUsername}`,
    `${copy.emailLabel}: ${rawEmail}`,
    `${copy.roleLabel}: ${safeRole}`,
    '',
    copy.verifyHint,
    '',
    `${copy.linkFallback} ${LOGIN_URL}`,
    '',
    copy.closing,
  ].join('\n');

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        // Note: if iqroquran.online is not fully verified in Resend yet,
        // temporarily switch to: 'IQRO QURAN <onboarding@resend.dev>'
        from: DEFAULT_FROM_EMAIL,
        to: [rawEmail],
        subject: copy.subject,
        html,
        text,
      }),
      signal: AbortSignal.timeout(10000),
    });

    const data = (await resendRes.json().catch(() => ({}))) as { id?: string; message?: string };
    if (!resendRes.ok) {
      console.warn('[api/send-welcome-email] Resend API error:', resendRes.status, data?.message || '');
      sendAccountJson(res, 502, {
        code: 'EMAIL_SEND_FAILED',
        error: 'Failed to deliver welcome email.',
      });
      return;
    }

    sendAccountJson(res, 200, {
      ok: true,
      id: data.id || null,
      locale,
    });
  } catch (err) {
    console.warn(
      '[api/send-welcome-email] Request error:',
      err instanceof Error ? err.message : err
    );
    sendAccountJson(res, 502, {
      code: 'EMAIL_SEND_FAILED',
      error: 'Welcome email service could not be reached.',
    });
  }
}
