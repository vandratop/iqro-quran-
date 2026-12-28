export type SupportedLang = 'en' | 'id' | 'ru' | 'ar' | 'ms' | string;

export interface ProfileTeacherStrings {
  // Profile
  profileTitle: string;
  uploadPhoto: string;
  changePhoto: string;
  photoHint: string;
  photoInvalidType: string;
  saveChanges: string;
  saving: string;
  saveSuccess: string;
  saveError: string;
  fullName: string;
  username: string;
  gender: string;
  male: string;
  female: string;
  city: string;
  country: string;
  roleLabel: string;
  // Teacher extra fields
  teacherDetails: string;
  lastEducation: string;
  lastEducationPlaceholder: string;
  hasCertificate: string;
  yes: string;
  no: string;
  certificateInstitution: string;
  certificateInstitutionPlaceholder: string;
  teachingExperience: string;
  experienceInstitutionPlaceholder: string;
  addExperience: string;
  remove: string;
  maxExperienceNote: string;
  placePrivate: string;
  placeTPA: string;
  placeSchool: string;
  placeUniversity: string;
  willingToTeach: string;
  modeOnline: string;
  modeOffline: string;
  modeBoth: string;
  teachingSchedule: string;
  addSchedule: string;
  day: string;
  timeSlot: string;
  days: {
    Monday: string;
    Tuesday: string;
    Wednesday: string;
    Thursday: string;
    Friday: string;
    Saturday: string;
    Sunday: string;
  };
  // Teacher Directory
  directoryTabLabel: string;
  directoryTitle: string;
  directorySubtitle: string;
  directoryEmpty: string;
  protectedFemalePhoto: string;
  protectedBadgeLabel: string;
  selectGenderFirstHint: string;
  selectTeacher: string;
  selectedTeacher: string;
  cancelRequest: string;
  genderMismatchMale: string;
  genderMismatchFemale: string;
  requestPending: string;
  requestError: string;
  requestCancelled: string;
  rateTeacher: string;
  submitRating: string;
  ratingSaved: string;
  ratingError: string;
  ratingCountLabel: string;
  certifiedLabel: string;
  // Auth & Register Notifications
  registerProfileSaved: string;
  registerProfileIncomplete: string;
  emailNotVerifiedTeacher: string;
  onlyActiveTeacher: string;
  refreshRole: string;
  statusRefreshedActive: string;
  statusRefreshedPending: string;
}

const dict: Record<string, ProfileTeacherStrings> = {
  en: {
    profileTitle: 'My Profile',
    uploadPhoto: 'Upload Photo',
    changePhoto: 'Change Photo',
    photoHint: 'Automatically compressed to max 256×256px JPEG.',
    photoInvalidType: 'Please select a valid image file.',
    saveChanges: 'Save Changes',
    saving: 'Saving...',
    saveSuccess: 'Profile changes saved successfully.',
    saveError: 'Failed to save profile changes.',
    fullName: 'Full Name',
    username: 'Username',
    gender: 'Gender',
    male: 'Male',
    female: 'Female',
    city: 'City',
    country: 'Country',
    roleLabel: 'Account Role',
    teacherDetails: 'Teacher Qualifications & Schedule',
    lastEducation: 'Latest Education',
    lastEducationPlaceholder: 'e.g. Bachelor Degree - Al-Azhar University',
    hasCertificate: 'Do you have a Quran Teacher Certificate?',
    yes: 'Yes',
    no: 'No',
    certificateInstitution: 'Issuing Institution Name',
    certificateInstitutionPlaceholder: 'e.g. Lembaga Tahfidz / Ministry of Religion',
    teachingExperience: 'Teaching Experience as Quran Teacher',
    experienceInstitutionPlaceholder: 'Institution or location name',
    addExperience: '+ Add Experience',
    remove: 'Remove',
    maxExperienceNote: 'Maximum 20 entries',
    placePrivate: 'Private',
    placeTPA: 'TPA',
    placeSchool: 'School',
    placeUniversity: 'University',
    willingToTeach: 'Available to Teach',
    modeOnline: 'Online',
    modeOffline: 'Offline',
    modeBoth: 'Both (Online & Offline)',
    teachingSchedule: 'Teaching Schedule',
    addSchedule: '+ Add Schedule',
    day: 'Day',
    timeSlot: 'Time Slot',
    days: {
      Monday: 'Monday',
      Tuesday: 'Tuesday',
      Wednesday: 'Wednesday',
      Thursday: 'Thursday',
      Friday: 'Friday',
      Saturday: 'Saturday',
      Sunday: 'Sunday',
    },
    directoryTabLabel: 'Teachers',
    directoryTitle: 'Quran Teachers Directory (Ustadz / Ustadzah)',
    directorySubtitle: 'Browse verified active Quran teachers. Male students can choose an Ustadz, and female students can choose an Ustadzah.',
    directoryEmpty: 'No active Quran teachers are listed yet.',
    protectedFemalePhoto: 'Sorry, this profile photo is protected from male viewers.',
    protectedBadgeLabel: 'Protected',
    selectGenderFirstHint: 'Please set your gender in My Profile first so we can match you with the appropriate teacher.',
    selectTeacher: 'Select as Teacher',
    selectedTeacher: 'Active Teacher',
    cancelRequest: 'Cancel',
    genderMismatchMale: 'Male students can only select a male teacher (Ustadz).',
    genderMismatchFemale: 'Female students can only select a female teacher (Ustadzah).',
    requestPending: 'Request Sent (Pending)',
    requestError: 'Unable to send teacher request. Please try again.',
    requestCancelled: 'Teacher request cancelled.',
    rateTeacher: 'Rate Teacher',
    submitRating: 'Submit Rating',
    ratingSaved: 'Thank you! Your star rating has been saved.',
    ratingError: 'Unable to save rating right now.',
    ratingCountLabel: 'reviews',
    certifiedLabel: 'Certified',
    registerProfileSaved: 'Account created successfully and profile saved.',
    registerProfileIncomplete: 'Account created, but profile details were not saved yet. Please complete them on the My Profile page.',
    emailNotVerifiedTeacher: 'Your account email is not verified yet — please check your inbox or contact the Admin.',
    onlyActiveTeacher: 'Only verified active teachers (Guru / Headmaster / Admin) can add, edit, or delete shared links.',
    refreshRole: 'Reload Status',
    statusRefreshedActive: 'Teacher status refreshed from server: Active.',
    statusRefreshedPending: 'Account status refreshed from server.',
  },
  id: {
    profileTitle: 'Profil Saya',
    uploadPhoto: 'Unggah Foto',
    changePhoto: 'Ubah Foto Profil',
    photoHint: 'Otomatis dikompres ke ukuran maks 256×256px JPEG.',
    photoInvalidType: 'Silakan pilih file gambar yang valid.',
    saveChanges: 'Simpan Perubahan',
    saving: 'Menyimpan...',
    saveSuccess: 'Perubahan profil berhasil disimpan.',
    saveError: 'Gagal menyimpan perubahan profil.',
    fullName: 'Nama Lengkap',
    username: 'Username',
    gender: 'Jenis Kelamin',
    male: 'Laki-laki',
    female: 'Perempuan',
    city: 'Kota',
    country: 'Negara',
    roleLabel: 'Peran Akun',
    teacherDetails: 'Kualifikasi & Jadwal Guru Ngaji',
    lastEducation: 'Pendidikan Terakhir',
    lastEducationPlaceholder: 'Contoh: S1 Pendidikan Islam - Universitas Al-Azhar',
    hasCertificate: 'Memiliki sertifikat Guru Ngaji?',
    yes: 'Ya',
    no: 'Tidak',
    certificateInstitution: 'Nama Lembaga Penyelenggara',
    certificateInstitutionPlaceholder: 'Contoh: LPTQ / Kementerian Agama / Pesantren',
    teachingExperience: 'Pengalaman Mengajar sebagai Guru Ngaji',
    experienceInstitutionPlaceholder: 'Nama lembaga atau tempat mengajar',
    addExperience: '+ Tambah Pengalaman',
    remove: 'Hapus',
    maxExperienceNote: 'Maksimal 20 baris',
    placePrivate: 'Private',
    placeTPA: 'TPA',
    placeSchool: 'Sekolah',
    placeUniversity: 'Universitas',
    willingToTeach: 'Bersedia untuk Mengajar',
    modeOnline: 'Online',
    modeOffline: 'Offline',
    modeBoth: 'Keduanya (Online & Offline)',
    teachingSchedule: 'Waktu Mengajar',
    addSchedule: '+ Tambah Jadwal',
    day: 'Hari',
    timeSlot: 'Jam Mengajar',
    days: {
      Monday: 'Senin',
      Tuesday: 'Selasa',
      Wednesday: 'Rabu',
      Thursday: 'Kamis',
      Friday: 'Jumat',
      Saturday: 'Sabtu',
      Sunday: 'Minggu',
    },
    directoryTabLabel: 'Daftar Guru',
    directoryTitle: 'Daftar Profil Guru Ngaji (Ustadz / Ustadzah)',
    directorySubtitle: 'Lihat profil singkat guru ngaji aktif. Siswa memilih Ustadz (pria) dan siswi memilih Ustadzah (wanita).',
    directoryEmpty: 'Belum ada guru ngaji aktif yang terdaftar.',
    protectedFemalePhoto: 'Mohon maaf foto profil di proteksi untuk kaum Adam (pria)',
    protectedBadgeLabel: 'Terproteksi',
    selectGenderFirstHint: 'Silakan lengkapi jenis kelamin di halaman Profil Saya terlebih dahulu agar bisa memilih guru pembimbing.',
    selectTeacher: 'Pilih sebagai Guru',
    selectedTeacher: 'Guru Aktif',
    cancelRequest: 'Batalkan',
    genderMismatchMale: 'Siswa (santri) hanya dapat memilih Guru (Ustadz) laki-laki.',
    genderMismatchFemale: 'Siswi (santriwati) hanya dapat memilih Guru (Ustadzah) perempuan.',
    requestPending: 'Pengajuan Terkirim (Menunggu)',
    requestError: 'Gagal mengirim pengajuan guru. Silakan coba lagi.',
    requestCancelled: 'Pengajuan guru dibatalkan.',
    rateTeacher: 'Beri Rating Bintang',
    submitRating: 'Kirim Rating',
    ratingSaved: 'Terima kasih! Rating bintang berhasil disimpan.',
    ratingError: 'Gagal menyimpan rating saat ini.',
    ratingCountLabel: 'ulasan',
    certifiedLabel: 'Bersertifikat',
    registerProfileSaved: 'Akun berhasil dibuat dan biodata profil telah tersimpan.',
    registerProfileIncomplete: 'Akun berhasil dibuat, namun biodata profil belum tersimpan. Lengkapi nanti di halaman Profil Saya.',
    emailNotVerifiedTeacher: 'Email akun belum diverifikasi — silakan cek inbox atau hubungi Admin.',
    onlyActiveTeacher: 'Hanya guru aktif terverifikasi (Guru / Kepala Sekolah / Admin) yang dapat menambah, mengubah, atau menghapus tautan bersama.',
    refreshRole: 'Muat Ulang',
    statusRefreshedActive: 'Status guru dimuat ulang dari server: Aktif.',
    statusRefreshedPending: 'Status akun dimuat ulang dari server.',
  },
  ru: {
    profileTitle: 'Мой профиль',
    uploadPhoto: 'Загрузить фото',
    changePhoto: 'Изменить фото',
    photoHint: 'Автоматическое сжатие до 256×256px JPEG.',
    photoInvalidType: 'Пожалуйста, выберите изображение.',
    saveChanges: 'Сохранить изменения',
    saving: 'Сохранение...',
    saveSuccess: 'Профиль успешно сохранен.',
    saveError: 'Не удалось сохранить профиль.',
    fullName: 'Полное имя',
    username: 'Имя пользователя',
    gender: 'Пол',
    male: 'Мужской',
    female: 'Женский',
    city: 'Город',
    country: 'Страна',
    roleLabel: 'Роль аккаунта',
    teacherDetails: 'Квалификация и расписание учителя',
    lastEducation: 'Образование',
    lastEducationPlaceholder: 'Например: Бакалавр - Университет Аль-Азхар',
    hasCertificate: 'Есть ли сертификат преподавателя Корана?',
    yes: 'Да',
    no: 'Нет',
    certificateInstitution: 'Название учебного заведения',
    certificateInstitutionPlaceholder: 'Название организации',
    teachingExperience: 'Опыт преподавания',
    experienceInstitutionPlaceholder: 'Название учреждения',
    addExperience: '+ Добавить опыт',
    remove: 'Удалить',
    maxExperienceNote: 'Максимум 20 записей',
    placePrivate: 'Частные уроки',
    placeTPA: 'ТПА / Медресе',
    placeSchool: 'Школа',
    placeUniversity: 'Университет',
    willingToTeach: 'Готов преподавать',
    modeOnline: 'Онлайн',
    modeOffline: 'Офлайн',
    modeBoth: 'Оба (Онлайн и Офлайн)',
    teachingSchedule: 'Время занятий',
    addSchedule: '+ Добавить время',
    day: 'День',
    timeSlot: 'Время',
    days: {
      Monday: 'Понедельник',
      Tuesday: 'Вторник',
      Wednesday: 'Среда',
      Thursday: 'Четверг',
      Friday: 'Пятница',
      Saturday: 'Суббота',
      Sunday: 'Воскресенье',
    },
    directoryTabLabel: 'Учителя',
    directoryTitle: 'Список учителей Корана',
    directorySubtitle: 'Активные учителя Корана. Ученики выбирают учителя-мужчину, ученицы — женщину.',
    directoryEmpty: 'Активных учителей пока нет.',
    protectedFemalePhoto: 'Извините, фото профиля защищено от просмотра мужчинами.',
    protectedBadgeLabel: 'Защищено',
    selectGenderFirstHint: 'Пожалуйста, укажите пол в разделе «Мой профиль».',
    selectTeacher: 'Выбрать учителя',
    selectedTeacher: 'Активный учитель',
    cancelRequest: 'Отменить',
    genderMismatchMale: 'Ученики могут выбрать только учителя-мужчину.',
    genderMismatchFemale: 'Ученицы могут выбрать только учителя-женщину.',
    requestPending: 'Запрос отправлен',
    requestError: 'Не удалось отправить запрос.',
    requestCancelled: 'Запрос отменен.',
    rateTeacher: 'Оценить учителя',
    submitRating: 'Отправить оценку',
    ratingSaved: 'Спасибо! Оценка сохранена.',
    ratingError: 'Не удалось сохранить оценку.',
    ratingCountLabel: 'отзывов',
    certifiedLabel: 'Сертификат',
    registerProfileSaved: 'Аккаунт создан и профиль сохранен.',
    registerProfileIncomplete: 'Аккаунт создан, но данные профиля еще не сохранены. Заполните их в разделе «Мой профиль».',
    emailNotVerifiedTeacher: 'Email аккаунта еще не подтвержден — проверьте почту или обратитесь к администратору.',
    onlyActiveTeacher: 'Только активные подтвержденные учителя могут управлять общими ссылками.',
    refreshRole: 'Обновить статус',
    statusRefreshedActive: 'Статус учителя обновлен с сервера: Активен.',
    statusRefreshedPending: 'Статус аккаунта обновлен с сервера.',
  },
  ar: {
    profileTitle: 'ملفي الشخصي',
    uploadPhoto: 'رفع صورة',
    changePhoto: 'تغيير الصورة',
    photoHint: 'يتم ضغط الصورة تلقائيًا حتى 256×256 بكسل JPEG.',
    photoInvalidType: 'يرجى اختيار ملف صورة صالح.',
    saveChanges: 'حفظ التغييرات',
    saving: 'جارٍ الحفظ...',
    saveSuccess: 'تم حفظ تغييرات الملف الشخصي بنجاح.',
    saveError: 'فشل حفظ تغييرات الملف الشخصي.',
    fullName: 'الاسم الكامل',
    username: 'اسم المستخدم',
    gender: 'الجنس',
    male: 'ذكر',
    female: 'أنثى',
    city: 'المدينة',
    country: 'الدولة',
    roleLabel: 'نوع الحساب',
    teacherDetails: 'مؤهلات وجدول المعلم',
    lastEducation: 'آخر مؤهل علمي',
    lastEducationPlaceholder: 'مثال: بكالوريوس - جامعة الأزهر',
    hasCertificate: 'هل لديك شهادة معلم قرآن؟',
    yes: 'نعم',
    no: 'لا',
    certificateInstitution: 'اسم الجهة المانحة',
    certificateInstitutionPlaceholder: 'اسم المؤسسة أو المعهد',
    teachingExperience: 'خبرة التدريس',
    experienceInstitutionPlaceholder: 'اسم الجهة أو المكان',
    addExperience: '+ إضافة خبرة',
    remove: 'حذف',
    maxExperienceNote: 'الحد الأقصى 20 سطرًا',
    placePrivate: 'خاص',
    placeTPA: 'حلقة / معهد',
    placeSchool: 'مدرسة',
    placeUniversity: 'جامعة',
    willingToTeach: 'طريقة التدريس المتاحة',
    modeOnline: 'عن بعد (أونلاين)',
    modeOffline: 'حضوري',
    modeBoth: 'كلاهما',
    teachingSchedule: 'أوقات التدريس',
    addSchedule: '+ إضافة وقت',
    day: 'اليوم',
    timeSlot: 'الوقت',
    days: {
      Monday: 'الاثنين',
      Tuesday: 'الثلاثاء',
      Wednesday: 'الأربعاء',
      Thursday: 'الخميس',
      Friday: 'الجمعة',
      Saturday: 'السبت',
      Sunday: 'الأحد',
    },
    directoryTabLabel: 'المعلمون',
    directoryTitle: 'قائمة معلمي القرآن',
    directorySubtitle: 'تصفح معلمي القرآن النشطين. يختار الطالب معلمًا وتختار الطالبة معلمة.',
    directoryEmpty: 'لا يوجد معلمون نشطون حاليًا.',
    protectedFemalePhoto: 'عذرًا، صورة الملف الشخصي محمية عن الرجال.',
    protectedBadgeLabel: 'محمية',
    selectGenderFirstHint: 'يرجى تحديد الجنس في صفحة ملفي الشخصي أولًا.',
    selectTeacher: 'اختيار كمعلم',
    selectedTeacher: 'المعلم الحالي',
    cancelRequest: 'إلغاء',
    genderMismatchMale: 'يمكن للطلاب الذكور اختيار معلم ذكر فقط.',
    genderMismatchFemale: 'يمكن للطالبات اختيار معلمة أنثى فقط.',
    requestPending: 'تم إرسال الطلب',
    requestError: 'تعذر إرسال الطلب حاليًا.',
    requestCancelled: 'تم إلغاء الطلب.',
    rateTeacher: 'تقييم المعلم',
    submitRating: 'إرسال التقييم',
    ratingSaved: 'شكرًا لك! تم حفظ التقييم.',
    ratingError: 'تعذر حفظ التقييم حاليًا.',
    ratingCountLabel: 'تقييمات',
    certifiedLabel: 'معتمد',
    registerProfileSaved: 'تم إنشاء الحساب وحفظ البيانات بنجاح.',
    registerProfileIncomplete: 'تم إنشاء الحساب، لكن لم يتم حفظ بيانات الملف الشخصي بعد. أكملها من صفحة ملفي الشخصي.',
    emailNotVerifiedTeacher: 'لم يتم تأكيد البريد الإلكتروني بعد — يرجى التحقق من بريدك أو التواصل مع الإدارة.',
    onlyActiveTeacher: 'فقط المعلمون النشطون والمعتمدون يمكنهم إدارة الروابط المشتركة.',
    refreshRole: 'إعادة التحميل',
    statusRefreshedActive: 'تم تحديث حالة المعلم من الخادم: نشط.',
    statusRefreshedPending: 'تم تحديث حالة الحساب من الخادم.',
  },
  ms: {
    profileTitle: 'Profil Saya',
    uploadPhoto: 'Muat Naik Foto',
    changePhoto: 'Tukar Foto Profil',
    photoHint: 'Dimampatkan secara automatik ke saiz maks 256×256px JPEG.',
    photoInvalidType: 'Sila pilih fail imej yang sah.',
    saveChanges: 'Simpan Perubahan',
    saving: 'Menyimpan...',
    saveSuccess: 'Perubahan profil berjaya disimpan.',
    saveError: 'Gagal menyimpan perubahan profil.',
    fullName: 'Nama Penuh',
    username: 'Nama Pengguna',
    gender: 'Jantina',
    male: 'Lelaki',
    female: 'Perempuan',
    city: 'Bandar',
    country: 'Negara',
    roleLabel: 'Peranan Akaun',
    teacherDetails: 'Kelayakan & Jadual Guru Ngaji',
    lastEducation: 'Pendidikan Terakhir',
    lastEducationPlaceholder: 'Contoh: Sarjana Muda - Universiti Al-Azhar',
    hasCertificate: 'Memiliki sijil Guru Ngaji?',
    yes: 'Ya',
    no: 'Tidak',
    certificateInstitution: 'Nama Lembaga Penganjur',
    certificateInstitutionPlaceholder: 'Nama institusi / majlis agama',
    teachingExperience: 'Pengalaman Mengajar',
    experienceInstitutionPlaceholder: 'Nama institusi atau lokasi',
    addExperience: '+ Tambah Pengalaman',
    remove: 'Padam',
    maxExperienceNote: 'Maksimum 20 baris',
    placePrivate: 'Persendirian',
    placeTPA: 'TPA',
    placeSchool: 'Sekolah',
    placeUniversity: 'Universiti',
    willingToTeach: 'Bersedia Mengajar',
    modeOnline: 'Dalam Talian',
    modeOffline: 'Bersemuka',
    modeBoth: 'Kedua-duanya',
    teachingSchedule: 'Waktu Mengajar',
    addSchedule: '+ Tambah Jadual',
    day: 'Hari',
    timeSlot: 'Masa',
    days: {
      Monday: 'Isnin',
      Tuesday: 'Selasa',
      Wednesday: 'Rabu',
      Thursday: 'Khamis',
      Friday: 'Jumaat',
      Saturday: 'Sabtu',
      Sunday: 'Ahad',
    },
    directoryTabLabel: 'Senarai Guru',
    directoryTitle: 'Senarai Profil Guru Ngaji',
    directorySubtitle: 'Lihat profil guru ngaji aktif. Pelajar lelaki memilih Ustaz dan pelajar perempuan memilih Ustadzah.',
    directoryEmpty: 'Tiada guru ngaji aktif buat masa ini.',
    protectedFemalePhoto: 'Maaf, foto profil ini dilindungi daripada tatapan lelaki.',
    protectedBadgeLabel: 'Dilindungi',
    selectGenderFirstHint: 'Sila lengkapkan jantina anda di halaman Profil Saya terlebih dahulu.',
    selectTeacher: 'Pilih sebagai Guru',
    selectedTeacher: 'Guru Aktif',
    cancelRequest: 'Batal',
    genderMismatchMale: 'Pelajar lelaki hanya boleh memilih Guru (Ustaz) lelaki.',
    genderMismatchFemale: 'Pelajar perempuan hanya boleh memilih Guru (Ustadzah) perempuan.',
    requestPending: 'Permohonan Dihantar',
    requestError: 'Gagal menghantar permohonan.',
    requestCancelled: 'Permohonan dibatalkan.',
    rateTeacher: 'Beri Penilaian Bintang',
    submitRating: 'Hantar Penilaian',
    ratingSaved: 'Terima kasih! Penilaian anda telah disimpan.',
    ratingError: 'Gagal menyimpan penilaian.',
    ratingCountLabel: 'ulasan',
    certifiedLabel: 'Bertauliah',
    registerProfileSaved: 'Akaun berjaya dibuat dan profil telah disimpan.',
    registerProfileIncomplete: 'Akaun berjaya dibuat, namun maklumat profil belum disimpan. Sila lengkapkan di halaman Profil Saya.',
    emailNotVerifiedTeacher: 'E-mel akaun belum disahkan — sila semak peti masuk atau hubungi Admin.',
    onlyActiveTeacher: 'Hanya guru aktif yang disahkan boleh mengurus pautan bersama.',
    refreshRole: 'Muat Semula',
    statusRefreshedActive: 'Status guru dikemas kini dari pelayan: Aktif.',
    statusRefreshedPending: 'Status akaun dikemas kini dari pelayan.',
  },
};

export function getProfileStrings(lang?: string): ProfileTeacherStrings {
  const normalized = (lang || 'en').toLowerCase().slice(0, 2);
  return dict[normalized] || dict.en;
}
