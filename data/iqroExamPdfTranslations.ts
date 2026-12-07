export interface PdfExamItemTranslation {
    q: string;
    exp: string;
    opts?: [string, string, string, string];
}

export const PDF_EXAM_TRANSLATIONS: Record<
    string,
    Record<string, PdfExamItemTranslation>
> = {
    "ar": {
        "IQ1-01": {
            "q": "كيف تقرأ مجموعة الحروف المفردة التالية مباشرةً دون تهجئة أسمائها؟",
            "exp": "نقطة تحتية واحدة = با، نقطتان فوقيتان = تا، ثلاث نقاط فوقية = ثا."
        },
        "IQ1-02": {
            "q": "أيُّ حرفٍ هجائيٍّ مفتوحٍ يخلو من النقاط ويُلفظ نقيًّا من وسط الحلق (حَ)؟",
            "exp": "حرف الحاء (حَ) خالٍ من النقاط ويخرج نقيًّا من وسط الحلق."
        },
        "IQ1-03": {
            "q": "ما الترتيب الصحيح لنطق هذه المجموعة من الحروف؟",
            "exp": "الدال (بلا نقطة)، الذال (نقطة واحدة)، الراء (بلا نقطة)، الزاي (نقطة واحدة)."
        },
        "IQ1-04": {
            "q": "أيُّ حرفٍ ممّا يلي ينتمي إلى مجموعة حروف التفخيم والاستعلاء ليبدو صوت الفتحة فيه مفخّمًا ومستديرًا؟",
            "exp": "حرف الصاد (صَ) من حروف الاستعلاء المفخّمة التي تُنطق بقوة."
        },
        "IQ1-05": {
            "q": "ما القراءة اللاتينية الصحيحة بالترتيب لهذه الحروف الثلاثة؟",
            "exp": "من اليمين إلى اليسار: ضاد (ضَ)، طاء (طَ)، وظاء (ظَ)."
        },
        "IQ1-06": {
            "q": "ما الفرق الرئيس بين نطق العين (عَ) والألف (اَ) في إقرأ الجزء الأول؟",
            "opts": [
                "تُمدّ العين بمقدار حركتين",
                "تُضغط العين بوضوح من وسط الحلق",
                "تُغنّ العين عبر الخيشوم",
                "كلاهما يخرج من المخرج نفسه تمامًا"
            ],
            "exp": "مخرج العين يتحقق بوضوح في وسط الحلق على خلاف الألف."
        },
        "IQ1-07": {
            "q": "أيُّ زوجين يتشاركان الشكل الأساسي نفسه ويُفرّق بينهما بنقطة فوقية (فَ) مقابل نقطتين فوقيتين (قَ)؟",
            "exp": "الفاء (فَ) بنقطة واحدة فوقها، بينما القاف (قَ) بنقطتين فوقها."
        },
        "IQ1-08": {
            "q": "ما الترتيب الصحيح لأصوات هذه الحروف الثلاثة؟",
            "exp": "الشين (3 نقاط)، الصاد (مفخّم بلا نقطة)، الضاد (مفخّم بنقطة واحدة)."
        },
        "IQ1-09": {
            "q": "من أين يخرج مخرج حرف الهاء (هَـ)؟",
            "opts": [
                "أقصى الحلق (من جهة الصدر)",
                "طرف اللسان مع أطراف الثنايا العليا",
                "انطباق الشفتين معًا بإحكام",
                "الخيشوم مع صوت الغنّة"
            ],
            "exp": "الهاء الكبيرة (هَـ) تخرج من أعمق نقطة في أقصى الحلق."
        },
        "IQ1-10": {
            "q": "كم حركةً يجب قراءة كل حرفٍ مفردٍ مفتوحٍ في جميع صفحات إقرأ الجزء الأول؟",
            "opts": [
                "حركتان طويلتان",
                "حركة واحدة قصيرة وحاسمة",
                "4 حركات متأرجحة",
                "6 حركات كاملة"
            ],
            "exp": "كل الحروف المفتوحة القصيرة في إقرأ 1 تُقرأ بإيجاز في حركة واحدة."
        },
        "IQ2-01": {
            "q": "ما القراءة الصحيحة لهذه الكلمة المتصلة المكونة من ثلاثة حروف؟",
            "exp": "نون (نقطة فوق)، باء (نقطة تحت)، تاء (نقطتان فوق) -> nabata."
        },
        "IQ2-02": {
            "q": "أيُّ مجموعة تضم الحروف الهجائية الستة التي لا تتصل بما بعدها من جهة اليسار؟",
            "exp": "الألف والدال والذال والراء والزاي والواو تتصل من اليمين فقط ولا تتصل يسارًا أبدًا."
        },
        "IQ2-03": {
            "q": "ما الحروف الثلاثة المفردة التي تتكوّن منها الكلمة المتصلة كَتَبَ؟",
            "opts": [
                "لام - تاء - باء",
                "كاف - نون - تاء",
                "كاف - تاء - باء",
                "قاف - تاء - باء"
            ],
            "exp": "الشكل الأول كـ هو الكاف، يليه التاء (ـتـ) والباء (ـب)."
        },
        "IQ2-04": {
            "q": "في كلمة قَالَ، أيُّ مقطعٍ يُمدّ بمقدار حركتين (مد طبيعي)؟",
            "opts": [
                "المقطع الأخير فقط (لَ)",
                "كلا المقطعين يُقرآن قصيرين",
                "كلا المقطعين يُقرآن طويلين",
                "المقطع الافتتاحي (قَا)"
            ],
            "exp": "الألف الساكنة بعد القاف المفتوحة تمدّ (قَا) حركتين بينما يبقى (لَ) حركة واحدة."
        },
        "IQ2-05": {
            "q": "كم حركةً تُقرأ علامة الفتحة القائمة في كلمات مثل هٰذَا وذٰلِكَ؟",
            "opts": [
                "حركتان (تساوي مدّ الألف)",
                "حركة واحدة قصيرة",
                "5 حركات كاملة",
                "6 حركات كاملة"
            ],
            "exp": "الفتحة القائمة تساوي مدًّا طبيعيًّا بمقدار حركتين."
        },
        "IQ2-06": {
            "q": "أيُّ نطقٍ يضع المدّ بمقدار حركتين في موضعه الصحيح في كلمة جَاهَدَ؟",
            "opts": [
                "جَهَدَا (طويل في الآخر)",
                "جَاهَدَ (طويل في الأول)",
                "جَهَادَ (طويل في الوسط)",
                "جَاهَادَا (طويل في الأول والآخر)"
            ],
            "exp": "جَا (حركتان بالألف)، هَـ (حركة)، دَ (حركة)."
        },
        "IQ2-07": {
            "q": "ما الحرف الأوسط في الكلمة المتصلة جَعَلَ؟",
            "opts": [
                "حاء (ح)",
                "ميم (م)",
                "عين (ع)",
                "غين (غ)"
            ],
            "exp": "عند اتصال العين في وسط الكلمة تنغلق على هيئة حلقة مثلثة (ـعـ)."
        },
        "IQ2-08": {
            "q": "لماذا كُتبت حروف كلمة رَزَقَ منفصلةً بدلاً من اتصالها؟",
            "opts": [
                "حروف مدّ مطوّلة",
                "حروف قلقلة مرتدّة",
                "حروف إدغام مدمجة",
                "حروف لا تتصل بجهة اليسار"
            ],
            "exp": "الراء والزاي كلاهما لا يقبل الاتصال بالحرف التالي لهما جهة اليسار."
        },
        "IQ2-09": {
            "q": "أيُّ خيارٍ يُظهر الكتابة المتصلة الصحيحة لهذه الحروف؟",
            "exp": "الصاد تتصل بالألف، والألف تنقطع قبل الحاء، والحاء تتصل بالباء -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "ما الخطأ الشائع في القراءة الذي يجب تجنّبه عند نطق كَانَ؟",
            "opts": [
                "مدّ (كَا) بمقدار حركتين",
                "مدّ الحرف الأخير (نَ) خطأً",
                "قراءة (نَ) بحسم في حركة واحدة",
                "نطق (كَا) بترقيق خفيف"
            ],
            "exp": "المقطع (كَا) وحده فيه مدّ بالألف (حركتان)، أمّا (نَ) الأخير ففتحته قصيرة وتبقى حركة واحدة."
        },
        "IQ3-01": {
            "q": "ما النطق الصحيح لهذه الكلمة؟",
            "exp": "المقاطع الثلاثة كلها قصيرة (حركة واحدة لكل منها): سَ-مِ-عَ."
        },
        "IQ3-02": {
            "q": "في كلمة قِيلَ، ما وظيفة الياء الساكنة (يْ) بعد الكسرة؟",
            "opts": [
                "علامة وقف إلزامية",
                "تمدّ صوت الكسرة «إي» حركتين (مدّ)",
                "تُحدث ارتداد القلقلة",
                "تشدّد الحرف الساكن التالي"
            ],
            "exp": "الكسرة المتبوعة بياء ساكنة تُنشئ مدًّا طبيعيًّا بمقدار حركتين (قِيـ)."
        },
        "IQ3-03": {
            "q": "أيُّ قراءةٍ تطابق ترتيب الضمة والكسرة والفتحة في رُزِقَ؟",
            "exp": "ضمة (رُ) - كسرة (زِ) - فتحة (قَ)."
        },
        "IQ3-04": {
            "q": "في كلمة يَقُولُ، أيُّ مقطعٍ يُمدّ بمقدار حركتين؟",
            "opts": [
                "يَـ",
                "ـلُ",
                "كل المقاطع",
                "قُو"
            ],
            "exp": "الضمة مع الواو الساكنة تمدّ مقطع (قُو) بمقدار حركتين."
        },
        "IQ3-05": {
            "q": "كم حركةً تُمدّ الضمة المقلوبة (ـٗ) والكسرة القائمة (ـٖ)؟",
            "opts": [
                "حركتان (مدّ الصلة)",
                "حركة واحدة قصيرة",
                "4 حركات",
                "6 حركات"
            ],
            "exp": "الضمة المقلوبة والكسرة القائمة تدلّان على مدّ بمقدار حركتين."
        },
        "IQ3-06": {
            "q": "ما وظيفة الألف الصامتة اللاحقة للواو في أفعال الجمع مثل كَفَرُوا وعَمِلُوا؟",
            "opts": [
                "تطويل الحركة إلى 4 حركات",
                "علامة إملائية للجمع (الألف الفارقة، لا تُنطق)",
                "تُنطق ألفًا قصيرة في النهاية",
                "تشير إلى غنّة خيشومية"
            ],
            "exp": "الألف الفارقة لا تُقرأ؛ وتبقى (رُو) و(لُو) بمقدار حركتين."
        },
        "IQ3-07": {
            "q": "في كلمة نُوحِيهَا، ما حروف المدّ الثلاثة المتتالية بمقدار حركتين بالترتيب؟",
            "opts": [
                "ألف - واو - ياء",
                "ياء - ألف - واو",
                "واو - ياء - ألف",
                "واو - ألف - ياء"
            ],
            "exp": "نُو (واو) - حِي (ياء) - هَا (ألف)."
        },
        "IQ3-08": {
            "q": "كيف يجب نطق حركتَي الكسرة ( ـِ ) والضمة ( ـُ )؟",
            "opts": [
                "إمالة الكسرة نحو e والضمة نحو o",
                "تليينهما معًا داخل الخيشوم",
                "إطالة الكسرة دائمًا حركتين",
                "كسرٌ نقيٌّ صريح (i) للكسرة وضمٌّ مستدير (u) للضمة"
            ],
            "exp": "حافظ على نقاء الكسرة (i) واستدارة الضمة (u) دون إمالة نحو e أو o."
        },
        "IQ3-09": {
            "q": "أيُّ نقلٍ صوتيٍّ يحافظ بدقة على المقاطع القصيرة والممدودة حركتين في يُجَادِلُونَ؟",
            "exp": "يُ (حركة واحدة)، جَا (حركتان)، دِ (1)، لُو (2)، نَ (1)."
        },
        "IQ3-10": {
            "q": "أيُّ كلمةٍ تحتوي على مدٍّ بالياء بمقدار حركتين؟",
            "exp": "كلمة عَظِيمٍ فيها ياء ساكنة بعد كسرة الظاء."
        },
        "IQ4-01": {
            "q": "ما الترتيب الدقيق لأصوات التنوين في هذه الأشكال الثلاثة؟",
            "exp": "فتحتان (-an)، كسرتان (-in)، ضمتان (-un)."
        },
        "IQ4-02": {
            "q": "أيُّ مجموعةٍ تتكون حصرًا من حروف القلقلة الخمسة عند سكونها؟",
            "exp": "حروف القلقلة الخمسة مجموعة في عبارة: قُطْبُ جَدٍّ (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "كيف يجب نطق حروف اللام والميم والنون الساكنة في الْحَمْدُ وأَنْعَمْتَ؟",
            "opts": [
                "مع ارتداد القلقلة",
                "مدّها حركتين كاملتين",
                "الوقف عليها بصفاء دون أيّ ارتداد",
                "إسقاطها وعدم نطقها"
            ],
            "exp": "تجنّب أبدًا قلقلة الحروف غير المقلقلة مثل اللام والميم والنون عند سكونها."
        },
        "IQ4-04": {
            "q": "لماذا تُنتج كلمتا خَوْفٌ وبَيْتٌ صوتَ انزلاقٍ ليّنٍ (حرف لين)؟",
            "opts": [
                "واو أو ياء ساكنة بعد ضمة",
                "واو أو ياء مشدّدة في الآخر",
                "واو أو ياء ساكنة بعد كسرة",
                "واو أو ياء ساكنة بعد فتحة"
            ],
            "exp": "الفتحة إذا تبعها واو ساكنة أو ياء ساكنة أعطت صوتًا ليّنًا سلسًا (لين)."
        },
        "IQ4-05": {
            "q": "في يَقْطَعُونَ ويَدْخُلُونَ، ما الحكم الذي ينطبق على القاف والدال الساكنتين وسط الكلمة؟",
            "opts": [
                "قلقلة صغرى (ارتداد خفيف وسط الكلمة)",
                "إظهار حلقي",
                "إدغام بغنة",
                "مدّ طبيعي"
            ],
            "exp": "حرف القلقلة الساكن وسط الكلمة يُقرأ قلقلةً صغرى."
        },
        "IQ4-06": {
            "q": "لماذا تُقرأ النون الساكنة هنا بوضوح دون غنّة (إظهار حلقي)؟",
            "opts": [
                "لأنها قبل حرف قلقلة",
                "لأنها لاقت أحد حروف الحلق (ء / ع)",
                "لأنها في نهاية الآية",
                "لأنها تحمل شدّة"
            ],
            "exp": "حروف الحلق الستة للإظهار الحلقي هي: ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "أيُّ زوجٍ من العبارات يطبّق كلتاهما حكم الإظهار الحلقي الواضح؟",
            "exp": "التنوين عند لقائه حرفَي الحلق العين (ع) والحاء (ح) يُنطق بوضوح تام."
        },
        "IQ4-08": {
            "q": "ما القراءة اللاتينية الدقيقة لهذه العبارة؟",
            "exp": "النون الساكنة التقت بالغين (حرف حلقي)، لذا تُنطق «min» واضحة دون غنّة."
        },
        "IQ4-09": {
            "q": "أيُّ حرفٍ يحمل السكون في مَسْجِدٌ ويجب أن يجري بصفاء دون قلقلة؟",
            "opts": [
                "السين (سْ)",
                "الجيم (ج)",
                "الميم (م)",
                "الدال (دٌ)"
            ],
            "exp": "مَسْجِدٌ: اترك السين تجري بهمسها وصفيرها اللطيف دون قلقلة."
        },
        "IQ4-10": {
            "q": "بعد قلقلة الباء الساكنة قلقلةً خفيفةً في يَبْتَغُونَ، ما الحرف المنقوط بنقطة واحدة فوقه الذي يلي التاء؟",
            "opts": [
                "العين (ع)",
                "الغين (غ)",
                "الفاء (ف)",
                "الخاء (خ)"
            ],
            "exp": "كلمة يَبْتَغُونَ تستعمل حرف الغين (غ) الذي يحمل نقطةً واحدةً فوقه."
        },
        "IQ5-01": {
            "q": "كيف يُنطق رأس الآية حَكِيمًا عند الوقف عليه؟",
            "opts": [
                "عَلِيمًا حَكِيمَا (مدّ عوض حركتان)",
                "عَلِيمًا حَكِيمَنْ",
                "عَلِيمًا حَكِيمَهْ",
                "عَلِيمًا حَكِيمْ"
            ],
            "exp": "الوقف على الفتحتين يبدّل «ـًا» إلى ألف مدٍّ بمقدار حركتين (مدّ العوض)."
        },
        "IQ5-02": {
            "q": "عند الوقف في نهاية الكلمة، كيف يُنطق كلٌّ من رَحْمَةً وجَنَّةً؟",
            "opts": [
                "رحمتَا وجنّتَا",
                "رحمَهْ وجنّـهْ (هاء ساكنة مهموسة)",
                "رحمَتْ وجنّتْ",
                "رحمةً وجنةً بالتنوين"
            ],
            "exp": "التاء المربوطة (ة) تنقلب هاءً ساكنة (ـهْ) كلما وقفت عليها."
        },
        "IQ5-03": {
            "q": "ما الحرفان المشدّدان اللذان يوجبان إبقاء الغنّة الخيشومية بمقدار حركتين كاملتين (غنّة مشدّدة)؟",
            "opts": [
                "بّ و دّ",
                "لّ و رّ",
                "نّ و مّ",
                "سّ و شّ"
            ],
            "exp": "النون المشدّدة (نّ) والميم المشدّدة (مّ) تلازمهما غنّة حركتين دائمًا (مثل: إِنَّ، ثُمَّ)."
        },
        "IQ5-04": {
            "q": "أيُّ زوج كلمات يوضّح الفرق بين اللام القمرية واللام الشمسية؟",
            "opts": [
                "الشَّمْسُ و الرَّحْمٰنُ",
                "الْقَمَرُ و الْكِتَابُ",
                "النَّاسُ و الضَّالِّينَ",
                "الْقَمَرُ و الشَّمْسُ"
            ],
            "exp": "الْقَمَرُ تُظهر اللام بوضوح (قمرية)، بينما الشَّمْسُ تدغم اللام في الشين (شمسية)."
        },
        "IQ5-05": {
            "q": "في هذه الأمثلة، تدغم النون الساكنة مع غنّة بمقدار حركتين بسبب أيّ حكم؟",
            "opts": [
                "إدغام بغنة",
                "إدغام بلا غنة",
                "إظهار حلقي",
                "قلقلة كبرى"
            ],
            "exp": "النون الساكنة أو التنوين عند ملاقاة (ي ن م و) يُدغمان بغنة حركتين."
        },
        "IQ5-06": {
            "q": "ما القراءة الدقيقة لعبارتَي الإدغام بلا غنة الآتيتين؟",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (بلا غنة)",
                "Mir-rabbihim مع غنة حركتين",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "عند لقاء النون الساكنة أو التنوين للام أو الراء، يُدغمان إدغامًا كاملاً بلا غنة."
        },
        "IQ5-07": {
            "q": "تُقرأ اللام في لفظ الجلالة مرقّقةً هنا لأن الحرف الذي قبلها مكسور بـ ...",
            "opts": [
                "الفتحة",
                "الضمة",
                "الكسرة",
                "السكون"
            ],
            "exp": "الكسرة السابقة تجعل لام لفظ الجلالة مرقّقةً خفيفة."
        },
        "IQ5-08": {
            "q": "وعلى العكس، يُفخّم لفظ الجلالة في هذه الأمثلة لأنه مسبوق بـ ...",
            "opts": [
                "كسرة أو سكون",
                "كسرتين",
                "تنوين فقط",
                "فتحة أو ضمة"
            ],
            "exp": "الفتحة أو الضمة السابقة تجعل لام لفظ الجلالة مفخّمةً ممتلئة."
        },
        "IQ5-09": {
            "q": "كم حركةً يُمدّ حرف المدّ قبل الضغط على الحرف المشدّد في المدّ اللازم؟",
            "opts": [
                "6 حركات كاملة (مدّ لازم)",
                "حركتان",
                "3 حركات",
                "حركة واحدة قصيرة"
            ],
            "exp": "حرف المدّ المتبوع مباشرةً بشدّة في كلمة واحدة يُمدّ 6 حركات."
        },
        "IQ5-10": {
            "q": "أيُّ الكلمات تُعدّ استثناءً تحت حكم الإظهار المطلق (نون ساكنة + ياء/واو في كلمة واحدة تُقرأ واضحة)؟",
            "exp": "كلمات الإظهار المطلق الأربع هي: الدُّنْيَا، بُنْيَانٌ، قِنْوَانٌ، وصِنْوَانٌ."
        },
        "IQ6-01": {
            "q": "تغيير النون الساكنة أو التنوين قبل الباء إلى ميمٍ خفيفةٍ بغنّة حركتين يُسمّى ...",
            "opts": [
                "إقلاب",
                "إظهار حلقي",
                "إدغام بلا غنة",
                "قلقلة"
            ],
            "exp": "الإقلاب يحوّل النون أو التنوين قبل الباء إلى صوت ميم لطيف مع غنّة حركتين."
        },
        "IQ6-02": {
            "q": "كيف تُنطق الميم الساكنة عندما يليها حرف الواو أو الفاء؟",
            "opts": [
                "إخفاء شفوي (بغنة)",
                "إظهار شفوي (بوضوح من الشفتين)",
                "إدغام ميمي",
                "إقلاب"
            ],
            "exp": "الميم الساكنة عند لقائها الواو أو الفاء يجب إظهارها بشدّة من الشفتين دون غنّة."
        },
        "IQ6-03": {
            "q": "عند الوقف على نهاية «قدير»، كيف يُنطق حرف الراء الأخير؟",
            "opts": [
                "مفخّمًا (تفخيم)",
                "مقلقلاً (قلقلة)",
                "مرقّقًا (ترقيق) لوقوعه بعد ياء ساكنة",
                "ممدودًا بغنة حركتين"
            ],
            "exp": "الوقف على الراء المسبوقة مباشرةً بياء ساكنة يوجب ترقيق الراء."
        },
        "IQ6-04": {
            "q": "ما مقادير المدّ التي تُقرأ بها فواتح السور طه و يس؟",
            "opts": [
                "طَا (6)، هَا (6) و يَا (6)، سِين (2)",
                "طَا (1)، هَا (1) و يَا (1)، سِين (1)",
                "طَا (4)، هَا (2) و يَا (4)، سِين (6)",
                "طَا (2)، هَا (2) و يَا (2)، سِين (6)"
            ],
            "exp": "حروف (حي طهر) تُمدّ حركتين (طاء، هاء، ياء = حركتان لكل منها)؛ أمّا السين (س) فتُمدّ 6 حركات."
        },
        "IQ6-05": {
            "q": "ما معنى علامتَي الوقف في المصحف قلى (الوقف أولى) وصلى (الوصل أولى)؟",
            "opts": [
                "قلى = الوقف أولى؛ صلى = الوصل أولى",
                "قلى = ممنوع الوقف؛ صلى = يجب الوقف",
                "كلتا العلامتين توجبان الوقف الإلزامي",
                "كلتا العلامتين تمنعان الوقف"
            ],
            "exp": "علامة (قلى) تُفضّل الوقف؛ وعلامة (صلى) تُفضّل الوصل دون توقف."
        },
        "IQ6-06": {
            "q": "عند البدء (الابتداء) بالفعلين ادْعُ واهْدِنَا، ما حركة الابتداء الصحيحة لهمزة الوصل؟",
            "opts": [
                "إدْعُ و أُهدِنا",
                "أُدْعُ و إهدِنا",
                "أَدْعُ و أَهدِنا",
                "أُدْعُ و أُهدِنا"
            ],
            "exp": "انظر إلى الحرف الثالث من الفعل: إن كان مضمومًا بدأنا بضم (أُ)، وإن كان مكسورًا أو مفتوحًا بدأنا بكسر (إِ)."
        },
        "IQ6-07": {
            "q": "كيف تُقرأ علامة السكتة (سكته) في القرآن الكريم؟",
            "opts": [
                "التوقف تمامًا وأخذ نفسٍ عميق",
                "إدغام اللام في الراء بغنّة",
                "سكتة لطيفة نحو حركتين دون تنفّس",
                "مدّ الحركة السابقة 6 حركات"
            ],
            "exp": "السكتة هي قطع الصوت زمنًا لطيفًا (~حركتين) دون أخذ نفس جديد ثم المواصلة."
        },
        "IQ6-08": {
            "q": "في رواية حفص عن عاصم، أيُّ كلمةٍ تقع فيها الإمالة الكبرى (إمالة الراء نحو الكسر)؟",
            "exp": "في سورة هود الآية 41، تُقرأ كلمة مَجْرٰىهَا بالإمالة «مجرِيها»."
        },
        "IQ6-09": {
            "q": "مع وجود الصفر المستطيل فوق ألف أَنَا، كيف تُقرأ عند الوصل؟",
            "opts": [
                "وَلَا أَنَ عَابِدٌ (أنا قصيرة، حركة واحدة)",
                "وَلَا أَنَا عَابِدٌ (أنا طويلة، حركتان)",
                "وَلَا أَنَا عَابِدٌ (أنا طويلة، 4 حركات)",
                "وَلَا أَنْ عَابِدٌ (نون ساكنة)"
            ],
            "exp": "الصفر المستطيل يُسقط مدّ الألف حال الوصل فتبقى «أنا» بحركة واحدة قصيرة."
        },
        "IQ6-10": {
            "q": "في سورة الإخلاص، ما الحكم الذي ينطبق على الدال الأخيرة عند الوقف في نهاية الآيتين؟",
            "opts": [
                "إدغام بلا غنة",
                "قلقلة كبرى (نبرة ارتداد قوية عند الوقف)",
                "إخفاء حقيقي",
                "مدّ عوض"
            ],
            "exp": "حرف القلقلة الموقوف عليه في آخر الآية (الساكن بسبب الوقف) يُقرأ قلقلةً كبرى."
        }
    },
    "de": {
        "IQ1-01": {
            "q": "Wie liest man die folgende Reihe einzelner Buchstaben direkt, ohne ihre Namen zu buchstabieren?",
            "exp": "1 Punkt unten = Ba, 2 Punkte oben = Ta, 3 Punkte oben = Tsa."
        },
        "IQ1-02": {
            "q": "Welcher Hijaiyah-Buchstabe mit Fathah hat keine Punkte und wird sauber aus der Mitte der Kehle (ha) ausgesprochen?",
            "exp": "Der Buchstabe Ha (حَ) hat keinen Punkt und kommt sauber aus der Kehlmitte."
        },
        "IQ1-03": {
            "q": "In welcher genauen Reihenfolge wird diese Gruppe von Buchstaben ausgesprochen?",
            "exp": "Dal (ohne Punkt), Dzal (1 Punkt), Ra (ohne Punkt), Za (1 Punkt)."
        },
        "IQ1-04": {
            "q": "Welcher Buchstabe unten gehört zur schweren Gruppe (Isti‘la), sodass sein Fathah-Vokal tief und rund klingt?",
            "exp": "Shad (صَ) ist ein erhabener schwerer Buchstabe, der kräftig ausgesprochen wird (sha/sho)."
        },
        "IQ1-05": {
            "q": "Wie lautet die richtige fortlaufende lateinische Lesung für diese drei Buchstaben?",
            "exp": "Von rechts nach links: Dhad (ضَ), Tha (طَ) und Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Was ist der Hauptunterschied zwischen der Aussprache von 'Ain (عَ) und Alif (اَ) in Iqro Band 1?",
            "opts": [
                "'Ain wird 2 Takte lang gehalten",
                "'Ain wird deutlich in der Mitte der Kehle gedrückt",
                "'Ain wird durch die Nase genäselt",
                "Beide haben genau dieselbe Artikulation"
            ],
            "exp": "Der Makhraj von 'Ain wird anders als Alif deutlich aus der Kehlmitte artikuliert."
        },
        "IQ1-07": {
            "q": "Welches Paar teilt dieselbe Grundform und unterscheidet sich durch 1 Punkt oben (fa) vs. 2 Punkte oben (qa)?",
            "exp": "Fa (فَ) hat 1 Punkt oben, während Qaf (قَ) 2 Punkte oben hat."
        },
        "IQ1-08": {
            "q": "Wie lautet die genaue Reihenfolge der Laute für diese drei Buchstaben?",
            "exp": "Syin (3 Punkte), Shad (schwer, ohne Punkt), Dhad (schwer, 1 Punkt)."
        },
        "IQ1-09": {
            "q": "Wo entspringt der Makhraj des Buchstabens Ha (هَـ)?",
            "opts": [
                "Kehlansatz (tiefe Brustresonanz)",
                "Zungenspitze an den oberen Zähnen",
                "Festes Schließen beider Lippen",
                "Nasenraum mit summender Resonanz"
            ],
            "exp": "Das große Ha (هَـ) entspringt dem tiefsten Teil des Kehlansatzes."
        },
        "IQ1-10": {
            "q": "Wie viele Takte lang sollte jeder einzelne Fathah-Buchstabe auf allen Seiten von Iqro Band 1 gelesen werden?",
            "opts": [
                "2 lange Takte",
                "1 kurzer und klarer Takt",
                "4 schwingende Takte",
                "Volle 6 Takte"
            ],
            "exp": "Alle kurzen Fathah-Buchstaben in Iqro 1 müssen knapp in 1 Takt gelesen werden."
        },
        "IQ2-01": {
            "q": "Was ist die richtige Lesung für dieses dreibuchstabige verbundene Wort?",
            "exp": "Nun (1 Punkt oben), Ba (1 Punkt unten), Ta (2 Punkte oben) -> nabata."
        },
        "IQ2-02": {
            "q": "Welche Gruppe listet die 6 Hijaiyah-Buchstaben auf, die sich NICHT nach links mit dem folgenden Buchstaben verbinden können?",
            "exp": "Alif, Dal, Dzal, Ra, Za und Wawu schließen nur von rechts an und verbinden niemals nach links."
        },
        "IQ2-03": {
            "q": "Welche drei Einzelbuchstaben bilden das verbundene Wort كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Die Anfangsform كـ ist Kaf, gefolgt von Ta (ـتـ) und Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Welche Silbe wird im Wort قَالَ für 2 Takte gedehnt (Mad Thabi‘i)?",
            "opts": [
                "Nur die Endsilbe (la)",
                "Beide Silben werden kurz gelesen",
                "Beide Silben werden lang gelesen",
                "Die Anfangssilbe (qā)"
            ],
            "exp": "Stilles Alif nach Qaf mit Fathah dehnt qā auf 2 Takte, während la 1 Takt bleibt."
        },
        "IQ2-05": {
            "q": "Wie viele Takte lang wird das stehende Fathah-Zeichen auf Wörtern wie هٰذَا und ذٰلِكَ gelesen?",
            "opts": [
                "2 Takte (entspricht Mad Alif)",
                "1 kurzer Takt",
                "Volle 5 Takte",
                "Volle 6 Takte"
            ],
            "exp": "Ein stehendes Fathah entspricht einer 2-Takt-Dehnung von Mad Thabi'i."
        },
        "IQ2-06": {
            "q": "Welche Aussprache setzt die 2-Takt-Dehnung in جَاهَدَ an die richtige Stelle?",
            "opts": [
                "jahadā (lang am Ende)",
                "jāhada (lang am Anfang)",
                "jahāda (lang in der Mitte)",
                "jāhādā (lang am Anfang und Ende)"
            ],
            "exp": "Jā (2 Takte mit Alif), ha (1 Takt), da (1 Takt)."
        },
        "IQ2-07": {
            "q": "Was ist der mittlere Buchstabe im verbundenen Wort جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Wenn 'Ain in der Mitte verbunden wird, schließt es sich zu einer dreieckigen Schleife (ـعـ)."
        },
        "IQ2-08": {
            "q": "Warum werden die Buchstaben in رَزَقَ getrennt statt verbunden geschrieben?",
            "opts": [
                "Mad-Dehnungsbuchstaben",
                "Qalqalah-Prallbuchstaben",
                "Idgham-Verschmelzungsbuchstaben",
                "Nicht nach links verbindende Buchstaben"
            ],
            "exp": "Sowohl Ra als auch Za können nicht mit dem Buchstaben links nach ihnen verbunden werden."
        },
        "IQ2-09": {
            "q": "Welche Option zeigt die richtige verbundene Schreibweise für diese Buchstaben?",
            "exp": "Shad verbindet Alif, Alif bricht vor Ha ab und Ha verbindet Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Welcher häufige Lesefehler muss bei der Aussprache von كَانَ vermieden werden?",
            "opts": [
                "kā für 2 Takte zu halten",
                "Versehentlich das finale na zu dehnen",
                "na klar in 1 Takt zu lesen",
                "kā leicht auszusprechen"
            ],
            "exp": "Nur kā hat Alif Mad (2 Takte); das finale na hat kurzes Fathah und bleibt 1 Takt."
        },
        "IQ3-01": {
            "q": "Wie lautet die richtige Aussprache dieses Wortes?",
            "exp": "Alle drei Silben sind kurz (je 1 Takt): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Welche Rolle spielt das stille Ya (يْ) nach Kasrah in قِيلَ?",
            "opts": [
                "Pflichtstopp-Zeichen (Waqaf)",
                "Dehnt den 'i'-Vokal auf 2 Takte (Mad)",
                "Löst Qalqalah-Rückprall aus",
                "Verdoppelt den folgenden Konsonanten"
            ],
            "exp": "Kasrah gefolgt von stillem Ya erzeugt ein 2-Takt-Mad Thabi'i ('ī')."
        },
        "IQ3-03": {
            "q": "Welche Lesung passt zur Reihenfolge von Dhammah, Kasrah und Fathah in رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Welche Silbe wird in يَقُولُ für 2 Takte gehalten?",
            "opts": [
                "ya",
                "lu",
                "Alle Silben",
                "qū"
            ],
            "exp": "Dhammah plus stilles Wawu dehnt die Silbe qū auf 2 Takte."
        },
        "IQ3-05": {
            "q": "Wie lange werden umgekehrtes Dhammah (ـٗ) und stehendes Kasrah (ـٖ) gedehnt?",
            "opts": [
                "2 Takte (Mad Shilah)",
                "1 kurzer Takt",
                "4 Takte",
                "6 Takte"
            ],
            "exp": "Umgekehrtes Dhammah und stehendes Kasrah zeigen eine 2-Takt-Dehnung an."
        },
        "IQ3-06": {
            "q": "Welche Funktion hat das stumme End-Alif nach Wawu in Pluralverben wie كَفَرُوا und عَمِلُوا?",
            "opts": [
                "Dehnt den Vokal auf 4 Takte",
                "Plural-Schreibzeichen (Alif Far'iyah, stumm)",
                "Am Ende als kurzes 'a' gesprochen",
                "Markiert nasales Summen"
            ],
            "exp": "Alif Far'iyah ist stumm; rū und lū bleiben 2 Takte."
        },
        "IQ3-07": {
            "q": "Was sind die drei aufeinanderfolgenden 2-Takt-Mad-Buchstaben in نُوحِيهَا der Reihe nach?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Wie müssen die Vokale Kasrah ( ـِ ) und Dhammah ( ـُ ) ausgesprochen werden?",
            "opts": [
                "Kasrah zu 'e' geneigt, Dhammah zu 'o' geneigt",
                "Beide in der Nase abgeschwächt",
                "Kasrah immer 2 Takte gehalten",
                "Reines klares 'i' für Kasrah und rundes 'u' für Dhammah"
            ],
            "exp": "Halte Kasrah klar 'i' und Dhammah rund 'u', ohne zu 'e' oder 'o' abzurutschen."
        },
        "IQ3-09": {
            "q": "Welche lateinische Umschrift bewahrt die kurzen und 2-Takt-Silben von يُجَادِلُونَ genau?",
            "exp": "Yu (1 Takt), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Welches Wort enthält eine 2-Takt-Dehnung von Mad Ya?",
            "exp": "'Azhīmin hat ein stilles Ya nach einem Kasrah auf Zha."
        },
        "IQ4-01": {
            "q": "Was ist die genaue Reihenfolge der Tanwin-Laute in diesen drei Formen?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Welche Gruppe besteht ausschließlich aus den fünf Qalqalah-Buchstaben (mit Rückprall), wenn sie Sukun tragen?",
            "exp": "Die fünf Qalqalah-Buchstaben sind in Quthbu Jadin (ق ط ب ج د) versammelt."
        },
        "IQ4-03": {
            "q": "Wie sollten die Sukun-Buchstaben Lam, Mim und Nun in الْحَمْدُ und أَنْعَمْتَ ausgesprochen werden?",
            "opts": [
                "Mit einem Qalqalah-Rückprall",
                "Volle 2 Takte gehalten",
                "Sauber ohne jeden Rückprall gestoppt",
                "Stumm ausgelassen"
            ],
            "exp": "Lasse Nicht-Qalqalah-Konsonanten wie Lam, Mim oder Nun bei Stille niemals abprallen."
        },
        "IQ4-04": {
            "q": "Warum erzeugen خَوْفٌ und بَيْتٌ einen weich gleitenden Laut (Harf Lin)?",
            "opts": [
                "Wawu oder Ya Sukun nach Dhammah",
                "Verdoppeltes Wawu oder Ya am Ende",
                "Wawu oder Ya Sukun nach Kasrah",
                "Wawu oder Ya Sukun nach Fathah"
            ],
            "exp": "Fathah gefolgt von stillem Wawu oder stillem Ya gleitet weich (Lin)."
        },
        "IQ4-05": {
            "q": "Welche Regel gilt in يَقْطَعُونَ und يَدْخُلُونَ für Qaf und Dal Sukun in der Wortmitte?",
            "opts": [
                "Qalqalah Sughra (leichter Rückprall in der Wortmitte)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Ein Qalqalah-Buchstabe mit Sukun in der Wortmitte ist Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Warum wird Nun Sukun hier deutlich ohne nasales Summen gelesen (Izhar Halqi)?",
            "opts": [
                "Es steht vor einem Qalqalah-Buchstaben",
                "Es trifft auf Kehllaute (ء / ع)",
                "Es steht am Versende",
                "Es trägt Tasydid"
            ],
            "exp": "Die 6 Kehllaute des Izhar Halqi sind ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Welches Phrasenpaar wendet BEIDE Male die deutliche Izhar-Halqi-Regel an?",
            "exp": "Tanwin vor den Kehllauten 'Ain (ع) und Ha (ح) wird deutlich ausgesprochen."
        },
        "IQ4-08": {
            "q": "Wie lautet die genaue lateinische Lesung für diese Wendung?",
            "exp": "Nun Sukun trifft auf Ghain (Kehllaut), daher wird 'min' klar ohne Nasalierung gesprochen."
        },
        "IQ4-09": {
            "q": "Welcher Buchstabe trägt in مَسْجِدٌ Sukun und muss sauber ohne Rückprall fließen?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: Lass Sin weich mit seinem sauberen Zischlaut ohne Rückprall fließen."
        },
        "IQ4-10": {
            "q": "Welcher Buchstabe mit einem Punkt oben folgt nach leichtem Rückprall von Ba Sukun in يَبْتَغُونَ auf Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na verwendet Ghain (غ), das 1 Punkt oben trägt."
        },
        "IQ5-01": {
            "q": "Wie wird das Versende حَكِيمًا beim Anhalten (Waqaf) ausgesprochen?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 Takte)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Das Anhalten auf Fathatain wandelt '-an' in einen 2-Takt-Laut '-ā' (Mad 'Iwadh) um."
        },
        "IQ5-02": {
            "q": "Wie klingen رَحْمَةً und جَنَّةً beim Anhalten (Waqaf) am Ende?",
            "opts": [
                "rahmatā und jannatā",
                "rahmah und jannah (hauchiges h)",
                "rahmat und jannat",
                "rahmatan und jannatan"
            ],
            "exp": "Ta Marbuthah (ة) wird jedes Mal zu einem ruhigen Ha (ـهْ), wenn man darauf anhält."
        },
        "IQ5-03": {
            "q": "Welche zwei verdoppelten Buchstaben erfordern das Halten nasaler Ghunnah für volle 2 Takte (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ und دّ",
                "لّ und رّ",
                "نّ und مّ",
                "سّ und شّ"
            ],
            "exp": "Verdoppeltes Nun (نّ) und verdoppeltes Mim (مّ) tragen immer eine 2-Takt-Nasalhaltung (z. B. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Welches Wortpaar zeigt deutlich Alif Lam Qamariyah vs. Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ und الرَّحْمٰنُ",
                "الْقَمَرُ und الْكِتَابُ",
                "النَّاسُ und الضَّالِّينَ",
                "الْقَمَرُ und الشَّمْسُ"
            ],
            "exp": "Al-qamaru spricht Lam klar aus (Qamariyah), während Asy-syamsu Lam in Syin verschmilzt (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Durch welche Regel verschmilzt Nun Sukun in diesen Beispielen mit einem 2-Takt-Nasalsummen?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin vor ي ن م و verschmilzt mit 2-Takt-Nasalierung (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Wie lautet die genaue Lesung für diese Idgham-Bilaghunnah-Wendungen?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (ohne Nasal)",
                "Mir-rabbihim mit 2-Takt-Nasal",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Wenn Nun Sukun/Tanwin auf ل oder ر trifft, verschmelze vollständig ohne Nasalierung."
        },
        "IQ5-07": {
            "q": "Das Lam in Lafaz Allah wird hier leicht (Tarqiq) gelesen, weil der vorangehende Vokal ... ist.",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Ein vorangehendes Kasrah macht das Lam in Allah leicht/dünn (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Umgekehrt wird Lafaz Allah in diesen Beispielen schwer (Tafkhim) gelesen, weil es auf ... folgt.",
            "opts": [
                "Kasrah oder Sukun",
                "Kasratain",
                "Nur Tanwin",
                "Fathah oder Dhammah"
            ],
            "exp": "Ein vorangehendes Fathah oder Dhammah macht das Lam in Allah voll und schwer (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Wie viele Takte wird der Vokal vor dem Drücken des Tasydid-Konsonanten bei Mad Lazim gedehnt?",
            "opts": [
                "Volle 6 Takte (Mad Lazim)",
                "2 Takte",
                "3 Takte",
                "1 kurzer Takt"
            ],
            "exp": "Ein Mad-Buchstabe direkt gefolgt von Tasydid innerhalb eines Wortes wird 6 Takte gehalten."
        },
        "IQ5-10": {
            "q": "Welche Wörter sind Ausnahmen unter Izhar Mutlaq (Nun Sukun + Ya/Wawu in einem Wort deutlich gelesen)?",
            "exp": "Die vier Izhar-Mutlaq-Wörter sind Ad-dunyā, Bun-yān, Qin-wān und Shin-wān."
        },
        "IQ6-01": {
            "q": "Die Umwandlung von Nun Sukun oder Tanwin vor Ba in einen 2-Takt-Nasal-'m'-Laut heißt ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab wandelt Nun/Tanwin vor Ba in einen leichten Mim-Laut mit 2 Takten Ghunnah um."
        },
        "IQ6-02": {
            "q": "Wie wird Mim Sukun ausgesprochen, wenn Wawu oder Fa folgt?",
            "opts": [
                "Ikhfa Syafawi (genäselt)",
                "Izhar Syafawi (deutlich an den Lippen)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun vor Wawu oder Fa muss besonders deutlich an den Lippen ohne nasale Verzögerung artikuliert werden."
        },
        "IQ6-03": {
            "q": "Wie wird beim Anhalten am Ende von qadīr der letzte Buchstabe Ra ausgesprochen?",
            "opts": [
                "Schwer (Tafkhim)",
                "Prallend (Qalqalah)",
                "Dünn (Tarqiq), weil es auf stilles Ya folgt",
                "Mit 2 Takten Nasalsummen gehalten"
            ],
            "exp": "Das Anhalten auf Ra direkt nach stillem Ya macht das Ra dünn (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Mit welchen Taktlängen werden die Suren-Eröffnungsbuchstaben طه und يس rezitiert?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Buchstaben in حي طهر nehmen 2 Takte (Thā, Hā, Yā = je 2 Takte); Sīn (س) nimmt 6 Takte."
        },
        "IQ6-05": {
            "q": "Was bedeuten die Mushaf-Pausenzeichen قلى (Al-Waqfu Aula) und صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = Anhalten bevorzugt; صلى = Weiterlesen bevorzugt",
                "قلى = Anhalten verboten; صلى = Anhalten Pflicht",
                "Beide Zeichen erfordern einen Pflichtstopp",
                "Beide Zeichen verbieten das Anhalten"
            ],
            "exp": "Qif / Al-Waqfu Aula bevorzugt das Anhalten; Shil / Al-Washlu Aula bevorzugt das Weiterlesen ohne Stopp."
        },
        "IQ6-06": {
            "q": "Welche Anfangsvokale gelten beim Beginn der Rezitation (Ibtida’) ab den Verben ادْعُ und اهْدِنَا für Hamzah Washal?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "Sieh auf den 3. Buchstaben des Verbs: Dhammah beginnt mit 'U', während Kasrah/Fathah mit 'I' beginnt."
        },
        "IQ6-07": {
            "q": "Wie wird ein Saktah-Zeichen (سكته) im Qur’an gelesen?",
            "opts": [
                "Vollständig anhalten und tief Luft holen",
                "Lam mit Nasallaut in Ra verschmelzen",
                "Still für ~2 Takte pausieren, OHNE Luft zu holen",
                "Den vorherigen Vokal 6 Takte dehnen"
            ],
            "exp": "Saktah ist eine knappe stille Pause (~2 Takte), ohne vor dem Weiterlesen den Atem zu unterbrechen."
        },
        "IQ6-08": {
            "q": "Welches Wort weist in der Überlieferung Hafs ‘an ‘Ashim Imalah Kubra (Neigung von rā zu rē) auf?",
            "exp": "In Sure Hud: 41 wird مَجْرٰىهَا mit Imalah als 'majrēhā' gelesen."
        },
        "IQ6-09": {
            "q": "Wie wird أَنَا mit dem ovalen Shifr Mustathil über dem Alif beim Weiterlesen (Washal) gelesen?",
            "opts": [
                "walā ana 'ābidun (kurzes ana, 1 Takt)",
                "walā anā 'ābidun (langes anā, 2 Takte)",
                "walā anā 'ābidun (langes anā, 4 Takte)",
                "walā an 'ābidun (stummes nun)"
            ],
            "exp": "Shifr Mustathil lässt die Alif-Dehnung beim flüssigen Weiterlesen (washal) weg und hält ana bei 1 Takt."
        },
        "IQ6-10": {
            "q": "Welche Regel gilt in Sure Al-Ikhlas für den Endbuchstaben Dal beim Anhalten am Ende beider Verse?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (starker Endrückprall)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Wenn ein Qalqalah-Buchstabe am Versende angehalten wird (durch Waqaf zum Sukun wird), löst er Qalqalah Kubra aus."
        }
    },
    "es": {
        "IQ1-01": {
            "q": "¿Cómo se lee directamente la siguiente secuencia de letras sueltas sin deletrear sus nombres?",
            "exp": "1 punto abajo = Ba, 2 puntos arriba = Ta, 3 puntos arriba = Tsa."
        },
        "IQ1-02": {
            "q": "¿Qué letra Hijaiyah con Fathah no tiene puntos y se pronuncia limpiamente desde la mitad de la garganta (ha)?",
            "exp": "La letra Ha (حَ) no tiene puntos y sale limpiamente de la mitad de la garganta."
        },
        "IQ1-03": {
            "q": "¿En qué secuencia exacta se pronuncia este grupo de letras?",
            "exp": "Dal (sin punto), Dzal (1 punto), Ra (sin punto), Za (1 punto)."
        },
        "IQ1-04": {
            "q": "¿Qué letra abajo pertenece al grupo enfático (Isti‘la) haciendo que su vocal Fathah suene profunda y redonda?",
            "exp": "Shad (صَ) es una letra elevada y gruesa pronunciada con firmeza (sha/sho)."
        },
        "IQ1-05": {
            "q": "¿Cuál es la lectura latina secuencial correcta para estas tres letras?",
            "exp": "De derecha a izquierda: Dhad (ضَ), Tha (طَ) y Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "¿Cuál es la diferencia principal entre pronunciar 'Ain (عَ) y Alif (اَ) en Iqro Vol. 1?",
            "opts": [
                "'Ain se mantiene 2 tiempos",
                "'Ain se presiona claramente en el centro de la garganta",
                "'Ain se nasaliza por la nariz",
                "Ambas tienen exactamente la misma articulación"
            ],
            "exp": "El makhraj de 'Ain se articula claramente desde la mitad de la garganta, a diferencia de Alif."
        },
        "IQ1-07": {
            "q": "¿Qué par comparte la misma forma base y se distingue por 1 punto arriba (fa) frente a 2 puntos arriba (qa)?",
            "exp": "Fa (فَ) tiene 1 punto arriba, mientras que Qaf (قَ) tiene 2 puntos arriba."
        },
        "IQ1-08": {
            "q": "¿Cuál es el orden exacto de sonidos para estas tres letras?",
            "exp": "Syin (3 puntos), Shad (gruesa, sin punto), Dhad (gruesa, 1 punto)."
        },
        "IQ1-09": {
            "q": "¿De dónde se origina el makhraj de la letra Ha (هَـ)?",
            "opts": [
                "Base de la garganta (resonancia profunda del pecho)",
                "Punta de la lengua tocando los dientes superiores",
                "Cerrando ambos labios con firmeza",
                "Cavidad nasal con zumbido"
            ],
            "exp": "La Ha grande (هَـ) se origina en la parte más profunda de la base de la garganta."
        },
        "IQ1-10": {
            "q": "¿Cuántos tiempos debe leerse cada letra Fathah suelta en todas las páginas de Iqro Vol. 1?",
            "opts": [
                "2 tiempos largos",
                "1 tiempo corto y firme",
                "4 tiempos oscilantes",
                "6 tiempos completos"
            ],
            "exp": "Todas las letras cortas con Fathah en Iqro 1 deben leerse de forma concisa en 1 tiempo."
        },
        "IQ2-01": {
            "q": "¿Cuál es la lectura correcta para esta palabra unida de tres letras?",
            "exp": "Nun (1 punto arriba), Ba (1 punto abajo), Ta (2 puntos arriba) -> nabata."
        },
        "IQ2-02": {
            "q": "¿Qué grupo enumera las 6 letras Hijaiyah que NO pueden unirse hacia la izquierda con la letra siguiente?",
            "exp": "Alif, Dal, Dzal, Ra, Za y Wawu solo se unen por la derecha y nunca hacia la izquierda."
        },
        "IQ2-03": {
            "q": "¿Qué tres letras independientes forman la palabra unida كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "La forma inicial كـ es Kaf, seguida de Ta (ـتـ) y Ba (ـب)."
        },
        "IQ2-04": {
            "q": "En la palabra قَالَ, ¿qué sílaba se alarga durante 2 tiempos (Mad Thabi‘i)?",
            "opts": [
                "Solo la sílaba final (la)",
                "Ambas sílabas se leen cortas",
                "Ambas sílabas se leen largas",
                "La sílaba inicial (qā)"
            ],
            "exp": "El Alif mudo tras Qaf con Fathah alarga qā a 2 tiempos mientras la queda en 1 tiempo."
        },
        "IQ2-05": {
            "q": "¿Durante cuántos tiempos se lee la marca Fathah vertical en palabras como هٰذَا y ذٰلِكَ?",
            "opts": [
                "2 tiempos (equivalente a Mad Alif)",
                "1 tiempo corto",
                "5 tiempos completos",
                "6 tiempos completos"
            ],
            "exp": "Un Fathah vertical equivale a un alargamiento Mad Thabi'i de 2 tiempos."
        },
        "IQ2-06": {
            "q": "¿Qué pronunciación coloca correctamente el alargamiento de 2 tiempos en جَاهَدَ?",
            "opts": [
                "jahadā (larga al final)",
                "jāhada (larga al inicio)",
                "jahāda (larga en el medio)",
                "jāhādā (larga al inicio y al final)"
            ],
            "exp": "Jā (2 tiempos con Alif), ha (1 tiempo), da (1 tiempo)."
        },
        "IQ2-07": {
            "q": "¿Cuál es la letra central dentro de la palabra unida جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Cuando se une en el medio, 'Ain se cierra en un lazo triangular (ـعـ)."
        },
        "IQ2-08": {
            "q": "¿Por qué las letras de رَزَقَ se escriben separadas en lugar de unidas?",
            "opts": [
                "Letras de alargamiento Mad",
                "Letras de rebote Qalqalah",
                "Letras de fusión Idgham",
                "Letras que no se conectan a la izquierda"
            ],
            "exp": "Tanto Ra como Za no pueden conectarse con la letra que les sigue a la izquierda."
        },
        "IQ2-09": {
            "q": "¿Qué opción muestra la escritura unida correcta para estas letras?",
            "exp": "Shad se une a Alif, Alif se corta antes de Ha, y Ha se une a Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "¿Qué error común de lectura debe evitarse al pronunciar كَانَ?",
            "opts": [
                "Mantener kā durante 2 tiempos",
                "Alargar accidentalmente la na final",
                "Leer na con firmeza en 1 tiempo",
                "Pronunciar kā con articulación suave"
            ],
            "exp": "Solo kā tiene Alif Mad (2 tiempos); la na final tiene Fathah corto y queda en 1 tiempo."
        },
        "IQ3-01": {
            "q": "¿Cuál es la pronunciación correcta de esta palabra?",
            "exp": "Las tres sílabas son cortas (1 tiempo cada una): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "En قِيلَ, ¿qué función cumple el Ya mudo (يْ) después de Kasrah?",
            "opts": [
                "Marcador de pausa obligatoria (Waqaf)",
                "Alarga la vocal 'i' a 2 tiempos (Mad)",
                "Activa el rebote Qalqalah",
                "Duplica la consonante siguiente"
            ],
            "exp": "Kasrah seguido de Ya mudo crea un Mad Thabi'i de 2 tiempos ('ī')."
        },
        "IQ3-03": {
            "q": "¿Qué lectura coincide con la secuencia de Dhammah, Kasrah y Fathah en رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "En يَقُولُ, ¿qué sílaba se sostiene durante 2 tiempos?",
            "opts": [
                "ya",
                "lu",
                "Todas las sílabas",
                "qū"
            ],
            "exp": "Dhammah más Wawu mudo alarga la sílaba qū a 2 tiempos."
        },
        "IQ3-05": {
            "q": "¿Por cuánto tiempo se alargan Dhammah invertido (ـٗ) y Kasrah vertical (ـٖ)?",
            "opts": [
                "2 tiempos (Mad Shilah)",
                "1 tiempo corto",
                "4 tiempos",
                "6 tiempos"
            ],
            "exp": "Dhammah invertido y Kasrah vertical indican un alargamiento de 2 tiempos."
        },
        "IQ3-06": {
            "q": "¿Cuál es la función del Alif mudo final tras Wawu en verbos plurales como كَفَرُوا y عَمِلُوا?",
            "opts": [
                "Extiende la vocal a 4 tiempos",
                "Marca ortográfica de plural (Alif Far'iyah, mudo)",
                "Se pronuncia como una 'a' corta al final",
                "Marca zumbido nasal"
            ],
            "exp": "Alif Far'iyah es mudo; rū y lū permanecen en 2 tiempos."
        },
        "IQ3-07": {
            "q": "En نُوحِيهَا, ¿cuáles son en orden las tres letras Mad consecutivas de 2 tiempos?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "¿Cómo deben pronunciarse las vocales Kasrah ( ـِ ) y Dhammah ( ـُ )?",
            "opts": [
                "Kasrah inclinada a 'e', Dhammah inclinada a 'o'",
                "Ambas suavizadas dentro de la nariz",
                "Kasrah siempre sostenida 2 tiempos",
                "'i' pura y clara para Kasrah y 'u' redonda para Dhammah"
            ],
            "exp": "Mantén Kasrah clara 'i' y Dhammah redonda 'u' sin deslizarse hacia 'e' u 'o'."
        },
        "IQ3-09": {
            "q": "¿Qué transliteración latina conserva con precisión las sílabas cortas y de 2 tiempos de يُجَادِلُونَ?",
            "exp": "Yu (1 tiempo), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "¿Qué palabra contiene un alargamiento Mad Ya de 2 tiempos?",
            "exp": "'Azhīmin tiene un Ya mudo después de Kasrah en Zha."
        },
        "IQ4-01": {
            "q": "¿Cuál es la secuencia exacta de sonidos Tanwin en estas tres formas?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "¿Qué grupo consta estrictamente de las cinco letras Qalqalah (con rebote) cuando llevan Sukun?",
            "exp": "Las cinco letras Qalqalah se reúnen en Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "¿Cómo deben pronunciarse las letras con Sukun Lam, Mim y Nun en الْحَمْدُ y أَنْعَمْتَ?",
            "opts": [
                "Con un rebote Qalqalah",
                "Sostenidas 2 tiempos completos",
                "Detenidas limpiamente sin ningún rebote",
                "Omitidas en silencio"
            ],
            "exp": "Nunca hagas rebotar consonantes no Qalqalah como Lam, Mim o Nun cuando están mudas."
        },
        "IQ4-04": {
            "q": "¿Por qué خَوْفٌ y بَيْتٌ producen un sonido suave deslizante (Harf Lin)?",
            "opts": [
                "Wawu o Ya Sukun tras Dhammah",
                "Wawu o Ya duplicado al final",
                "Wawu o Ya Sukun tras Kasrah",
                "Wawu o Ya Sukun tras Fathah"
            ],
            "exp": "Fathah seguido de Wawu mudo o Ya mudo se desliza suavemente (Lin)."
        },
        "IQ4-05": {
            "q": "En يَقْطَعُونَ y يَدْخُلُونَ, ¿qué regla aplica a Qaf y Dal Sukun en medio de la palabra?",
            "opts": [
                "Qalqalah Sughra (rebote ligero en medio de palabra)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Una letra Qalqalah con Sukun en medio de una palabra es Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "¿Por qué Nun Sukun se lee aquí claramente sin zumbido nasal (Izhar Halqi)?",
            "opts": [
                "Precede a una letra Qalqalah",
                "Encuentra letras guturales (ء / ع)",
                "Está al final de un versículo",
                "Lleva Tasydid"
            ],
            "exp": "Las 6 letras guturales de Izhar Halqi son ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "¿Qué par de frases aplica AMBAS la regla clara de Izhar Halqi?",
            "exp": "Tanwin al encontrar las letras guturales 'Ain (ع) y Ha (ح) se pronuncia con claridad."
        },
        "IQ4-08": {
            "q": "¿Cuál es la lectura latina exacta para esta frase?",
            "exp": "Nun Sukun encuentra Ghain (letra gutural), por lo que 'min' se pronuncia claramente sin nasalización."
        },
        "IQ4-09": {
            "q": "¿Qué letra lleva Sukun en مَسْجِدٌ y debe fluir limpiamente sin rebotar?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: deja que Sin fluya suavemente con su silbido limpio sin rebotar."
        },
        "IQ4-10": {
            "q": "Después de rebotar ligeramente Ba Sukun en يَبْتَغُونَ, ¿qué letra con un punto arriba sigue a Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na utiliza Ghain (غ), que lleva 1 punto arriba."
        },
        "IQ5-01": {
            "q": "¿Cómo se pronuncia el final de versículo حَكِيمًا al detenerse (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 tiempos)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Detenerse en Fathatain cambia '-an' a un sonido '-ā' de 2 tiempos (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Al detenerse (Waqaf) al final, ¿cómo suenan رَحْمَةً y جَنَّةً?",
            "opts": [
                "rahmatā y jannatā",
                "rahmah y jannah (h aspirada)",
                "rahmat y jannat",
                "rahmatan y jannatan"
            ],
            "exp": "Ta Marbuthah (ة) se convierte en un Ha tranquilo (ـهْ) cada vez que te detienes en ella."
        },
        "IQ5-03": {
            "q": "¿Qué dos letras duplicadas requieren mantener Ghunnah nasal durante 2 tiempos completos (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ y دّ",
                "لّ y رّ",
                "نّ y مّ",
                "سّ y شّ"
            ],
            "exp": "Nun duplicado (نّ) y Mim duplicado (مّ) siempre llevan retención nasal de 2 tiempos (ej. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "¿Qué par de palabras demuestra claramente Alif Lam Qamariyah frente a Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ y الرَّحْمٰنُ",
                "الْقَمَرُ y الْكِتَابُ",
                "النَّاسُ y الضَّالِّينَ",
                "الْقَمَرُ y الشَّمْسُ"
            ],
            "exp": "Al-qamaru pronuncia Lam claramente (Qamariyah), mientras Asy-syamsu funde Lam en Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "En estos ejemplos, Nun Sukun se funde con un zumbido nasal de 2 tiempos debido a qué regla?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin al encontrar ي ن م و se mezcla con nasalización de 2 tiempos (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "¿Cuál es la lectura exacta para estas frases de Idgham Bilaghunnah?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (sin nasal)",
                "Mir-rabbihim con nasal de 2 tiempos",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Cuando Nun Sukun/Tanwin encuentra ل o ر, fúndelo completamente sin nasalización."
        },
        "IQ5-07": {
            "q": "El Lam en Lafaz Allah se lee ligero (Tarqiq) aquí porque la vocal precedente es ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Un Kasrah precedente hace que el Lam en Allah sea ligero/fino (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Por el contrario, Lafaz Allah se lee grueso (Tafkhim) en estos ejemplos porque sigue a ...",
            "opts": [
                "Kasrah o Sukun",
                "Kasratain",
                "Solo Tanwin",
                "Fathah o Dhammah"
            ],
            "exp": "Un Fathah o Dhammah precedente hace que el Lam en Allah sea pleno y grueso (Tafkhim)."
        },
        "IQ5-09": {
            "q": "¿Durante cuántos tiempos se alarga la vocal antes de presionar la consonante Tasydid en Mad Lazim?",
            "opts": [
                "6 tiempos completos (Mad Lazim)",
                "2 tiempos",
                "3 tiempos",
                "1 tiempo corto"
            ],
            "exp": "Una letra Mad seguida directamente de Tasydid dentro de una palabra se mantiene 6 tiempos."
        },
        "IQ5-10": {
            "q": "¿Qué palabras son excepciones bajo Izhar Mutlaq (Nun Sukun + Ya/Wawu dentro de una palabra leídas claramente)?",
            "exp": "Las cuatro palabras de Izhar Mutlaq son Ad-dunyā, Bun-yān, Qin-wān y Shin-wān."
        },
        "IQ6-01": {
            "q": "Cambiar Nun Sukun o Tanwin antes de Ba en un sonido nasal 'm' de 2 tiempos se llama ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab convierte Nun/Tanwin antes de Ba en un sonido Mim suave con 2 tiempos de Ghunnah."
        },
        "IQ6-02": {
            "q": "¿Cómo se pronuncia Mim Sukun cuando le sigue Wawu o Fa?",
            "opts": [
                "Ikhfa Syafawi (nasalizado)",
                "Izhar Syafawi (claramente en los labios)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun ante Wawu o Fa debe articularse con suma claridad en los labios sin demora nasal."
        },
        "IQ6-03": {
            "q": "Al detenerse al final de qadīr, ¿cómo se pronuncia la última letra Ra?",
            "opts": [
                "Gruesa (Tafkhim)",
                "Rebotante (Qalqalah)",
                "Fina (Tarqiq) porque sigue a Ya mudo",
                "Mantenida con 2 tiempos de zumbido nasal"
            ],
            "exp": "Detenerse en Ra inmediatamente precedido por Ya mudo vuelve fina la Ra (Tarqiq)."
        },
        "IQ6-04": {
            "q": "¿Con qué duraciones de tiempo se recitan las letras iniciales de Sura طه y يس?",
            "opts": [
                "Thā (6), Hā (6) y Yā (6), Sīn (2)",
                "Thā (1), Hā (1) y Yā (1), Sīn (1)",
                "Thā (4), Hā (2) y Yā (4), Sīn (6)",
                "Thā (2), Hā (2) y Yā (2), Sīn (6)"
            ],
            "exp": "Las letras en حي طهر toman 2 tiempos (Thā, Hā, Yā = 2 tiempos cada una); Sīn (س) toma 6 tiempos."
        },
        "IQ6-05": {
            "q": "¿Qué significan las marcas de pausa del Mushaf قلى (Al-Waqfu Aula) y صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = preferible pausar; صلى = preferible continuar",
                "قلى = prohibido pausar; صلى = obligatorio pausar",
                "Ambas marcas exigen una pausa obligatoria",
                "Ambas marcas prohíben detenerse"
            ],
            "exp": "Qif / Al-Waqfu Aula prefiere pausar; Shil / Al-Washlu Aula prefiere continuar sin detenerse."
        },
        "IQ6-06": {
            "q": "Al iniciar la recitación (Ibtida’) desde los verbos ادْعُ y اهْدِنَا, ¿qué vocales iniciales se aplican a Hamzah Washal?",
            "opts": [
                "Id'u y Uhdinā",
                "Ud'u y Ihdinā",
                "Ad'u y Ahdinā",
                "Ud'u y Uhdinā"
            ],
            "exp": "Mira la 3.ª letra del verbo: Dhammah comienza con 'U', mientras que Kasrah/Fathah comienza con 'I'."
        },
        "IQ6-07": {
            "q": "¿Cómo se lee una marca Saktah (سكته) en el Corán?",
            "opts": [
                "Detenerse por completo y tomar aire profundamente",
                "Fundir Lam en Ra con sonido nasal",
                "Pausar en silencio ~2 tiempos SIN tomar aire",
                "Alargar la vocal anterior 6 tiempos"
            ],
            "exp": "Saktah es una pausa silenciosa breve (~2 tiempos) sin cortar la respiración antes de continuar."
        },
        "IQ6-08": {
            "q": "En la transmisión Hafs ‘an ‘Ashim, ¿qué palabra presenta Imalah Kubra (inclinando rā a rē)?",
            "exp": "En QS. Hud: 41, مَجْرٰىهَا se lee con Imalah como 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Con el óvalo Shifr Mustathil sobre el Alif de أَنَا, ¿cómo se lee al continuar (Washal)?",
            "opts": [
                "walā ana 'ābidun (ana corto, 1 tiempo)",
                "walā anā 'ābidun (anā largo, 2 tiempos)",
                "walā anā 'ābidun (anā largo, 4 tiempos)",
                "walā an 'ābidun (nun mudo)"
            ],
            "exp": "Shifr Mustathil suprime la longitud del Alif en lectura continua (washal), dejando ana en 1 tiempo."
        },
        "IQ6-10": {
            "q": "En Sura Al-Ikhlas, ¿qué regla se aplica a la letra final Dal al detenerse al final de ambos versículos?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (rebote final fuerte)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Cuando una letra Qalqalah se detiene al final de una aleya (vuelta Sukun por Waqaf), activa Qalqalah Kubra."
        }
    },
    "fa": {
        "IQ1-01": {
            "q": "زنجیره حروف مفرد زیر را چگونه بدون هجی کردن نام حروف به صورت مستقیم می‌خوانید؟",
            "exp": "یک نقطه پایین = با، دو نقطه بالا = تا، سه نقطه بالا = ثا."
        },
        "IQ1-02": {
            "q": "کدام حرف هجایی با حرکت فتحه بدون نقطه است و به صورت صاف از میان حلق (حَ) تلفظ می‌شود؟",
            "exp": "حرف حاء (حَ) بدون نقطه است و به نرمی و پاکی از وسط حلق ادا می‌شود."
        },
        "IQ1-03": {
            "q": "این گروه از حروف به چه ترتیب دقیقی تلفظ می‌شوند؟",
            "exp": "دال (بی‌نقطه)، ذال (یک نقطه)، راء (بی‌نقطه)، زاء (یک نقطه)."
        },
        "IQ1-04": {
            "q": "کدام حرف زیر جزو گروه حروف درشت‌خوانی (استعلاء) است تا صدای فتحه آن پُر و گرد شنیده شود؟",
            "exp": "حرف صاد (صَ) از حروف استعلاء است و با صدای پُر و درشت خوانده می‌شود."
        },
        "IQ1-05": {
            "q": "خوانش لاتین صحیح این سه حرف به ترتیب کدام است؟",
            "exp": "از راست به چپ: ضاد (ضَ)، طاء (طَ) و ظاء (ظَ)."
        },
        "IQ1-06": {
            "q": "تفاوت اصلی تلفظ عین (عَ) و الف (اَ) در اقرا جلد اول چیست؟",
            "opts": [
                "عین به اندازه ۲ حرکت کشیده می‌شود",
                "عین با وضوح از وسط حلق فشرده و ادا می‌شود",
                "عین با غنه از بینی تلفظ می‌شود",
                "هر دو مخرج کاملاً یکسانی دارند"
            ],
            "exp": "مخرج عین برخلاف الف، به روشنی از وسط حلق ادا می‌گردد."
        },
        "IQ1-07": {
            "q": "کدام جفت شکل پایه یکسانی دارند و با ۱ نقطه در بالا (فَ) در برابر ۲ نقطه در بالا (قَ) متمایز می‌شوند؟",
            "exp": "فاء (فَ) ۱ نقطه در بالا و قاف (قَ) ۲ نقطه در بالا دارد."
        },
        "IQ1-08": {
            "q": "ترتیب صحیح صدای این سه حرف کدام است؟",
            "exp": "شین (۳ نقطه)، صاد (درشت بی‌نقطه)، ضاد (درشت ۱ نقطه)."
        },
        "IQ1-09": {
            "q": "مخرج حرف هاء (هَـ) از کجا خارج می‌شود؟",
            "opts": [
                "ابتدای حلق (پژواک عمیق سینه)",
                "نوک زبان در تماس با دندان‌های بالا",
                "بستن محکم دو لب",
                "حفره بینی همراه با غنه"
            ],
            "exp": "هاء بزرگ (هَـ) از عمیق‌ترین بخش ابتدای حلق خارج می‌شود."
        },
        "IQ1-10": {
            "q": "در تمام صفحات اقرا جلد اول، هر حرف مفرد با فتحه باید چند حرکت کشیده شود؟",
            "opts": [
                "۲ حرکت کشیده",
                "۱ حرکت کوتاه و قاطع",
                "۴ حرکت نوسانی",
                "۶ حرکت کامل"
            ],
            "exp": "تمام حروف کوتاه با فتحه در اقرا ۱ باید در ۱ حرکت کوتاه خوانده شوند."
        },
        "IQ2-01": {
            "q": "خوانش دقیق این کلمه پیوسته سه‌حرفی کدام است؟",
            "exp": "نون (۱ نقطه بالا)، باء (۱ نقطه پایین)، تاء (۲ نقطه بالا) -> nabata."
        },
        "IQ2-02": {
            "q": "کدام گروه شامل ۶ حرف هجایی است که از سمت چپ به حرف بعدی متصل نمی‌شوند؟",
            "exp": "الف، دال، ذال، راء، زاء و واو فقط از راست متصل می‌شوند و هرگز به چپ نمی‌چسبند."
        },
        "IQ2-03": {
            "q": "کدام سه حرف مفرد کلمه پیوسته كَتَبَ را می‌سازند؟",
            "opts": [
                "لام - تاء - باء",
                "کاف - نون - تاء",
                "کاف - تاء - باء",
                "قاف - تاء - باء"
            ],
            "exp": "شکل آغازین كـ حرف کاف است که با تاء (ـتـ) و باء (ـب) ادامه می‌یابد."
        },
        "IQ2-04": {
            "q": "در کلمه قَالَ، کدام هجا به اندازه ۲ حرکت کشیده می‌شود (مد طبیعی)؟",
            "opts": [
                "فقط هجای پایانی (لَ)",
                "هر دو هجا کوتاه خوانده می‌شوند",
                "هر دو هجا کشیده خوانده می‌شوند",
                "هجای آغازین (قَا)"
            ],
            "exp": "الف ساکن پس از قاف فتحه‌دار، قَا را ۲ حرکت می‌کشد در حالی که لَ ۱ حرکت می‌ماند."
        },
        "IQ2-05": {
            "q": "علامت فتحه ایستاده در کلماتی مانند هٰذَا و ذٰلِكَ چند حرکت کشیده خوانده می‌شود؟",
            "opts": [
                "۲ حرکت (معادل مد الف)",
                "۱ حرکت کوتاه",
                "۵ حرکت کامل",
                "۶ حرکت کامل"
            ],
            "exp": "فتحه ایستاده معادل کشش ۲ حرکتی مد طبیعی است."
        },
        "IQ2-06": {
            "q": "کدام تلفظ کشش ۲ حرکتی را به درستی در جَاهَدَ قرار می‌دهد؟",
            "opts": [
                "جَهَدَا (کشیده در پایان)",
                "جَاهَدَ (کشیده در آغاز)",
                "جَهَادَ (کشیده در میان)",
                "جَاهَادَا (کشیده در آغاز و پایان)"
            ],
            "exp": "جَا (۲ حرکت با الف)، هَـ (۱ حرکت)، دَ (۱ حرکت)."
        },
        "IQ2-07": {
            "q": "حرف میانی در کلمه پیوسته جَعَلَ کدام است؟",
            "opts": [
                "حاء (ح)",
                "میم (م)",
                "عین (ع)",
                "غین (غ)"
            ],
            "exp": "عین هنگام اتصال در میان کلمه به شکل حلقه سه‌گوش بسته (ـعـ) در می‌آید."
        },
        "IQ2-08": {
            "q": "چرا حروف کلمه رَزَقَ به جای اتصال به صورت جدا از هم نوشته شده‌اند؟",
            "opts": [
                "حروف کشیده مد",
                "حروف جهنده قلقلہ",
                "حروف ادغام‌شونده",
                "حروف غیرمتصل به چپ"
            ],
            "exp": "هر دو حرف راء و زاء نمی‌توانند به حرف بعدی در سمت چپ خود متصل شوند."
        },
        "IQ2-09": {
            "q": "کدام گزینه نگارش پیوسته صحیح این حروف را نشان می‌دهد؟",
            "exp": "صاد به الف می‌چسبد، الف پیش از حاء جدا می‌شود و حاء به باء متصل می‌گردد -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "چه خطای رایجی هنگام تلفظ كَانَ باید پرهیز شود؟",
            "opts": [
                "نگه داشتن كَا به اندازه ۲ حرکت",
                "کشیدن ناخواسته نَ پایانی",
                "خواندن نَ با قاطعیت در ۱ حرکت",
                "تلفظ سبک كَا"
            ],
            "exp": "فقط كَا دارای مد الف (۲ حرکت) است؛ نَ پایانی فتحه کوتاه دارد و ۱ حرکت می‌ماند."
        },
        "IQ3-01": {
            "q": "تلفظ صحیح این کلمه کدام است؟",
            "exp": "هر سه هجا کوتاه هستند (هر کدام ۱ حرکت): سَ-مِ-عَ."
        },
        "IQ3-02": {
            "q": "در قِيلَ، حرف یاء ساکن (يْ) بعد از کسره چه نقشی دارد؟",
            "opts": [
                "نشانه وقف اجباری",
                "کشیدن مصوت «ای» به اندازه ۲ حرکت (مد)",
                "ایجاد پرش قلقله",
                "تشدید صامت بعدی"
            ],
            "exp": "کسره همراه با یاء ساکن مد طبیعی ۲ حرکتی («ای») می‌سازد."
        },
        "IQ3-03": {
            "q": "کدام خوانش با ترتیب ضمه، کسره و فتحه در رُزِقَ مطابقت دارد؟",
            "exp": "ضمه (رُ) - کسره (زِ) - فتحه (قَ)."
        },
        "IQ3-04": {
            "q": "در يَقُولُ، کدام هجا به اندازه ۲ حرکت نگه داشته می‌شود؟",
            "opts": [
                "یَـ",
                "ـلُ",
                "همه هجاها",
                "قُو"
            ],
            "exp": "ضمه همراه با واو ساکن هجای قُو را ۲ حرکت می‌کشد."
        },
        "IQ3-05": {
            "q": "ضمه وارونه (ـٗ) و کسره ایستاده (ـٖ) چند حرکت کشیده می‌شوند؟",
            "opts": [
                "۲ حرکت (مد صله)",
                "۱ حرکت کوتاه",
                "۴ حرکت",
                "۶ حرکت"
            ],
            "exp": "ضمه وارونه و کسره ایستاده بیانگر کشش ۲ حرکتی هستند."
        },
        "IQ3-06": {
            "q": "نقش الف ناخوانای انتهای واو در افعال جمع مانند كَفَرُوا و عَمِلُوا چیست؟",
            "opts": [
                "کشیدن مصوت به ۴ حرکت",
                "نشانه املایی جمع (الف فارقه، خوانده نمی‌شود)",
                "در پایان به صورت «اَ» کوتاه تلفظ می‌شود",
                "نشانه غنه بینی است"
            ],
            "exp": "الف فارقه تلفظ نمی‌شود؛ رُو و لُو همان ۲ حرکت باقی می‌مانند."
        },
        "IQ3-07": {
            "q": "در نُوحِيهَا، سه حرف مد ۲ حرکتی پیاپی به ترتیب کدام‌اند؟",
            "opts": [
                "الف - واو - یاء",
                "یاء - الف - واو",
                "واو - یاء - الف",
                "واو - الف - یاء"
            ],
            "exp": "نُو (واو) - حِی (یاء) - هَا (الف)."
        },
        "IQ3-08": {
            "q": "مصوت‌های کسره ( ـِ ) و ضمه ( ـُ ) چگونه باید تلفظ شوند؟",
            "opts": [
                "کسره متمایل به «e» و ضمه متمایل به «o»",
                "هر دو درون بینی نرم شوند",
                "کسره همیشه ۲ حرکت نگه داشته شود",
                "«i» خالص و شفاف برای کسره و «u» گرد برای ضمه"
            ],
            "exp": "کسره را شفاف «i» و ضمه را گرد «u» نگه دارید بدون لغزش به «e» یا «o»."
        },
        "IQ3-09": {
            "q": "کدام آوانویسی لاتین هجاهای کوتاه و ۲ حرکتی يُجَادِلُونَ را دقیق حفظ کرده است؟",
            "exp": "یُ (۱ حرکت)، جَا (۲)، دِ (۱)، لُو (۲)، نَ (۱)."
        },
        "IQ3-10": {
            "q": "کدام کلمه دارای کشش ۲ حرکتی مد یاء است؟",
            "exp": "عَظِيمٍ بعد از کسره ظاء دارای یاء ساکن است."
        },
        "IQ4-01": {
            "q": "ترتیب دقیق صداهای تنوین در این سه شکل چیست؟",
            "exp": "فتحتین (-an)، کسرتین (-in)، ضمتین (-un)."
        },
        "IQ4-02": {
            "q": "کدام گروه منحصراً از پنج حرف قلقله (دارای جهش هنگام سکون) تشکیل شده است؟",
            "exp": "پنج حرف قلقله در ترکیب «قطب جد» (ق ط ب ج د) گرد آمده‌اند."
        },
        "IQ4-03": {
            "q": "حروف ساکن لام، میم و نون در الْحَمْدُ و أَنْعَمْتَ چگونه باید تلفظ شوند؟",
            "opts": [
                "با جهش قلقله",
                "کشیده به اندازه ۲ حرکت کامل",
                "توقف تمیز بدون هیچ جهشی",
                "حذف شدن در تلفظ"
            ],
            "exp": "هرگز صامت‌های غیرقلقله مانند لام، میم یا نون ساکن را با جهش نخوانید."
        },
        "IQ4-04": {
            "q": "چرا خَوْفٌ و بَيْتٌ صدای لغزش نرم (حرف لین) تولید می‌کنند؟",
            "opts": [
                "واو یا یاء ساکن بعد از ضمه",
                "واو یا یاء مشدد در پایان",
                "واو یا یاء ساکن بعد از کسره",
                "واو یا یاء ساکن بعد از فتحه"
            ],
            "exp": "فتحه به دنبال واو ساکن یا یاء ساکن، صدای نرم و لغزنده (لین) ایجاد می‌کند."
        },
        "IQ4-05": {
            "q": "در يَقْطَعُونَ و يَدْخُلُونَ، چه حکمی برای قاف و دال ساکن در میان کلمه اعمال می‌شود؟",
            "opts": [
                "قلقله صغری (جهش سبک میان کلمه)",
                "اظهار حلقی",
                "ادغام بغنه",
                "مد طبیعی"
            ],
            "exp": "حرف قلقله ساکن در میان کلمه قلقله صغری است."
        },
        "IQ4-06": {
            "q": "چرا نون ساکن در اینجا بدون غنه بینی و با وضوح خوانده می‌شود (اظهار حلقی)؟",
            "opts": [
                "پیش از حرف قلقله آمده است",
                "به حروف حلقی (ء / ع) می‌رسد",
                "در پایان آیه قرار دارد",
                "دارای تشدید است"
            ],
            "exp": "شش حرف حلقی اظهار حلقی عبارت‌اند از: ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "در کدام جفت عبارت هر دو از حکم اظهار حلقی واضح پیروی می‌کنند؟",
            "exp": "تنوین هنگام برخورد با حروف حلقی عین (ع) و حاء (ح) به روشنی تلفظ می‌شود."
        },
        "IQ4-08": {
            "q": "خوانش دقیق لاتین برای این عبارت کدام است؟",
            "exp": "نون ساکن به غین (حرف حلقی) می‌رسد، بنابراین «min» بدون غنه به روشنی خوانده می‌شود."
        },
        "IQ4-09": {
            "q": "در مَسْجِدٌ کدام حرف دارای سکون است و باید صاف و بدون جهش جاری شود؟",
            "opts": [
                "سین (سْ)",
                "جیم (ج)",
                "میم (م)",
                "دال (دٌ)"
            ],
            "exp": "مَسْجِدٌ: بگذارید سین با سایش تمیز و بدون جهش به نرمی جاری شود."
        },
        "IQ4-10": {
            "q": "پس از جهش سبک باء ساکن در يَبْتَغُونَ، کدام حرف تک‌نقطه‌دار بالا بعد از تاء می‌آید؟",
            "opts": [
                "عین (ع)",
                "غین (غ)",
                "فاء (ف)",
                "خاء (خ)"
            ],
            "exp": "در يَبْتَغُونَ از غین (غ) استفاده می‌شود که ۱ نقطه در بالا دارد."
        },
        "IQ5-01": {
            "q": "انتهای آیه حَكِيمًا هنگام توقف (وقف) چگونه تلفظ می‌شود؟",
            "opts": [
                "عَلِيمًا حَكِيمَا (مد عوض ۲ حرکت)",
                "عَلِيمًا حَكِيمَنْ",
                "عَلِيمًا حَكِيمَهْ",
                "عَلِيمًا حَكِيمْ"
            ],
            "exp": "توقف بر فتحتین صدای «-an» را به صدای ۲ حرکتی «-ā» (مد عوض) تبدیل می‌کند."
        },
        "IQ5-02": {
            "q": "هنگام وقف در پایان، رَحْمَةً و جَنَّةً چه صدایی دارند؟",
            "opts": [
                "رحمتَا و جنّتَا",
                "رحمَهْ و جنّـهْ (های ساکن با نفس)",
                "رحمَتْ و جنّتْ",
                "رحمةً و جنةً"
            ],
            "exp": "تاء گرد (ة) هنگام توقف همواره به هاء ساکن آرام (ـهْ) تبدیل می‌شود."
        },
        "IQ5-03": {
            "q": "کدام دو حرف مشدد نیازمند نگه داشتن غنه خیشومی به اندازه ۲ حرکت کامل (غنه مشدده) هستند؟",
            "opts": [
                "بّ و دّ",
                "لّ و رّ",
                "نّ و مّ",
                "سّ و شّ"
            ],
            "exp": "نون مشدد (نّ) و میم مشدد (مّ) همیشه غنه ۲ حرکتی دارند (مانند إِنَّ، ثُمَّ)."
        },
        "IQ5-04": {
            "q": "کدام جفت کلمه به روشنی الف و لام قمری را در برابر الف و لام شمسی نشان می‌دهد؟",
            "opts": [
                "الشَّمْسُ و الرَّحْمٰنُ",
                "الْقَمَرُ و الْكِتَابُ",
                "النَّاسُ و الضَّالِّينَ",
                "الْقَمَرُ و الشَّمْسُ"
            ],
            "exp": "الْقَمَرُ لام را واضح تلفظ می‌کند (قمری)، در حالی که الشَّمْسُ لام را در شین ادغام می‌کند (شمسی)."
        },
        "IQ5-05": {
            "q": "در این مثال‌ها، نون ساکن به دلیل کدام قاعده با طنین بینی ۲ حرکتی ادغام می‌شود؟",
            "opts": [
                "ادغام بغنه",
                "ادغام بلاغنه",
                "اظهار حلقی",
                "قلقله کبری"
            ],
            "exp": "نون ساکن/تنوین در برخورد با ي ن م و با ۲ حرکت غنه در هم آمیخته می‌شوند (ادغام بغنه)."
        },
        "IQ5-06": {
            "q": "خوانش دقیق این عبارت‌های ادغام بلاغنه کدام است؟",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (بی‌غنه)",
                "Mir-rabbihim با غنه ۲ حرکتی",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "هنگامی که نون ساکن/تنوین به ل یا ر برسد، کاملاً و بدون غنه ادغام می‌شود."
        },
        "IQ5-07": {
            "q": "لام در لفظ جلاله الله اینجا نازک (ترقیق) خوانده می‌شود زیرا حرکت قبلی آن ... است.",
            "opts": [
                "فتحه",
                "ضمه",
                "کسره",
                "سکون"
            ],
            "exp": "کسره پیشین، لام الله را نازک و سبک (ترقیق) می‌کند."
        },
        "IQ5-08": {
            "q": "برعکس، لفظ جلاله الله در این مثال‌ها درشت (تفخیم) خوانده می‌شود زیرا پس از ... می‌آید.",
            "opts": [
                "کسره یا سکون",
                "کسرتین",
                "فقط تنوین",
                "فتحه یا ضمه"
            ],
            "exp": "فتحه یا ضمه پیشین، لام الله را پُر و درشت (تفخیم) می‌سازد."
        },
        "IQ5-09": {
            "q": "در مد لازم، پیش از فشار بر صامت مشدد، مصوت چند حرکت کشیده می‌شود؟",
            "opts": [
                "۶ حرکت کامل (مد لازم)",
                "۲ حرکت",
                "۳ حرکت",
                "۱ حرکت کوتاه"
            ],
            "exp": "حرف مدی که بلافاصله در یک کلمه پس از آن تشدید بیاید، ۶ حرکت کشیده می‌شود."
        },
        "IQ5-10": {
            "q": "کدام کلمات استثنای اظهار مطلق هستند (نون ساکن + یاء/واو در یک کلمه که واضح خوانده می‌شوند)؟",
            "exp": "چهار کلمه اظهار مطلق عبارت‌اند از: الدُّنْيَا، بُنْيَانٌ، قِنْوَانٌ و صِنْوَانٌ."
        },
        "IQ6-01": {
            "q": "تبدیل نون ساکن یا تنوین پیش از باء به صدای «م» غنه‌دار ۲ حرکتی چه نام دارد؟",
            "opts": [
                "اقلاب",
                "اظهار حلقی",
                "ادغام بلاغنه",
                "قلقله"
            ],
            "exp": "اقلاب نون/تنوین قبل از باء را به صدای میم نرم همراه با ۲ حرکت غنه تبدیل می‌کند."
        },
        "IQ6-02": {
            "q": "وقتی پس از میم ساکن حرف واو یا فاء بیاید چگونه تلفظ می‌شود؟",
            "opts": [
                "اخفاء شفوی (با غنه)",
                "اظهار شفوی (واضح روی لب‌ها)",
                "ادغام میمی",
                "اقلاب"
            ],
            "exp": "میم ساکن در برخورد با واو یا فاء باید بدون درنگ غنه، بسیار واضح روی لب‌ها ادا شود."
        },
        "IQ6-03": {
            "q": "هنگام وقف در پایان «قدیر»، حرف آخر راء چگونه تلفظ می‌شود؟",
            "opts": [
                "درشت (تفخیم)",
                "جهنده (قلقله)",
                "نازک (ترقیق) زیرا پس از یاء ساکن است",
                "کشیده با ۲ حرکت غنه"
            ],
            "exp": "توقف بر راء بلافاصله پس از یاء ساکن، راء را نازک (ترقیق) می‌کند."
        },
        "IQ6-04": {
            "q": "حروف آغازین سوره طه و يس با چه کشش‌هایی تلاوت می‌شوند؟",
            "opts": [
                "طَا (۶)، هَا (۶) و يَا (۶)، سِين (۲)",
                "طَا (۱)، هَا (۱) و يَا (۱)، سِين (۱)",
                "طَا (۴)، هَا (۲) و يَا (۴)، سِين (۶)",
                "طَا (۲)، هَا (۲) و يَا (۲)، سِين (۶)"
            ],
            "exp": "حروف «حي طهر» ۲ حرکت دارند (طاء، هاء، یاء = هر کدام ۲ حرکت)؛ سین (س) ۶ حرکت دارد."
        },
        "IQ6-05": {
            "q": "علائم وقف مصحف قلى (الوقف اولی) و صلى (الوصل اولی) چه معنایی دارند؟",
            "opts": [
                "قلى = توقف بهتر است؛ صلى = ادامه بهتر است",
                "قلى = توقف ممنوع است؛ صلى = توقف واجب است",
                "هر دو علامت نیازمند توقف اجباری هستند",
                "هر دو علامت توقف را منع می‌کنند"
            ],
            "exp": "قلى وقف را ترجیح می‌دهد؛ صلى ادامه دادن بدون توقف را ترجیح می‌دهد."
        },
        "IQ6-06": {
            "q": "هنگام آغاز تلاوت (ابتداء) از افعال ادْعُ و اهْدِنَا، چه مصوت آغازینی برای همزه وصل به کار می‌رود؟",
            "opts": [
                "اِدْعُ و اُهْدِنَا",
                "اُدْعُ و اِهْدِنَا",
                "اَدْعُ و اَهْدِنَا",
                "اُدْعُ و اُهْدِنَا"
            ],
            "exp": "به حرف سوم فعل بنگرید: ضمه با «U» و کسره/فتحه با «I» آغاز می‌شود."
        },
        "IQ6-07": {
            "q": "علامت سکته (سكته) در قرآن چگونه خوانده می‌شود؟",
            "opts": [
                "توقف کامل و گرفتن نفس عمیق",
                "ادغام لام در راء همراه با غنه",
                "مکث خاموش ~۲ حرکت بدون نفس گرفتن",
                "کشیدن مصوت قبلی به مدت ۶ حرکت"
            ],
            "exp": "سکته مکث ساکت و تمیزی (~۲ حرکت) بدون شکستن نفس پیش از ادامه تلاوت است."
        },
        "IQ6-08": {
            "q": "در روایت حفص عن عاصم، کدام کلمه دارای اماله کبری (تمایل rā به rē) است؟",
            "exp": "در سوره هود آیه ۴۱، مَجْرٰىهَا با اماله «majrēhā» خوانده می‌شود."
        },
        "IQ6-09": {
            "q": "با صفر مستطیل بیضی‌شکل بالای الف أَنَا، هنگام وصل چگونه خوانده می‌شود؟",
            "opts": [
                "وَلَا أَنَ عَابِدٌ (أنا کوتاه، ۱ حرکت)",
                "وَلَا أَنَا عَابِدٌ (انَا کشیده، ۲ حرکت)",
                "وَلَا أَنَا عَابِدٌ (انَا کشیده، ۴ حرکت)",
                "وَلَا أَنْ عَابِدٌ (نون ساکن)"
            ],
            "exp": "صفر مستطیل کشش الف را در خوانش پیوسته (وصل) می‌اندازد و ana را ۱ حرکت نگه می‌دارد."
        },
        "IQ6-10": {
            "q": "در سوره اخلاص، هنگام توقف در پایان هر دو آیه چه حکمی بر حرف پایانی دال اعمال می‌شود؟",
            "opts": [
                "ادغام بلاغنه",
                "قلقله کبری (جهش قوی پایانی)",
                "اخفاء حقیقی",
                "مد عوض"
            ],
            "exp": "وقتی حرف قلقله در پایان آیه متوقف شود (با وقف ساکن گردد)، قلقله کبری ایجاد می‌کند."
        }
    },
    "fil": {
        "IQ1-01": {
            "q": "Paano mo babasahin nang direkta ang sumusunod na magkakahiwalay na letra nang hindi binabaybay ang pangalan nito?",
            "exp": "1 tuldok sa ibaba = Ba, 2 tuldok sa itaas = Ta, 3 tuldok sa itaas = Tsa."
        },
        "IQ1-02": {
            "q": "Aling letrang Hijaiyah na may Fathah ang walang tuldok at malinis na binibigkas mula sa gitnang lalamunan (ha)?",
            "exp": "Ang letrang Ha (حَ) ay walang tuldok at malinis na lumalabas mula sa gitnang lalamunan."
        },
        "IQ1-03": {
            "q": "Sa anong tiyak na pagkakasunod-sunod binibigkas ang pangkat ng mga letrang ito?",
            "exp": "Dal (walang tuldok), Dzal (1 tuldok), Ra (walang tuldok), Za (1 tuldok)."
        },
        "IQ1-04": {
            "q": "Aling letra sa ibaba ang kabilang sa mabigat na pangkat (Isti‘la) kaya malalim at bilog ang tunog ng Fathah nito?",
            "exp": "Ang Shad (صَ) ay mataas at mabigat na letra na binibigkas nang buo (sha/sho)."
        },
        "IQ1-05": {
            "q": "Ano ang tamang sunod-sunod na pagbasa sa Latin para sa tatlong letrang ito?",
            "exp": "Mula kanan pakaliwa: Dhad (ضَ), Tha (طَ), at Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Ano ang pangunahing pagkakaiba ng pagbigkas ng 'Ain (عَ) at Alif (اَ) sa Iqro Tomo 1?",
            "opts": [
                "Ang 'Ain ay pinatatagal nang 2 kumpas",
                "Ang 'Ain ay malinaw na idinidiin sa gitna ng lalamunan",
                "Ang 'Ain ay pinauugong sa ilong",
                "Magkapareho lamang ang pinanggagalingan nila"
            ],
            "exp": "Ang makhraj ng 'Ain ay malinaw na binibigkas mula sa gitnang lalamunan, hindi tulad ng Alif."
        },
        "IQ1-07": {
            "q": "Aling pares ang may parehong pangunahing hugis at pinag-iiba ng 1 tuldok sa itaas (fa) laban sa 2 tuldok sa itaas (qa)?",
            "exp": "Ang Fa (فَ) ay may 1 tuldok sa itaas, habang ang Qaf (قَ) ay may 2 tuldok sa itaas."
        },
        "IQ1-08": {
            "q": "Ano ang tamang pagkakasunod-sunod ng tunog para sa tatlong letrang ito?",
            "exp": "Syin (3 tuldok), Shad (mabigat, walang tuldok), Dhad (mabigat, 1 tuldok)."
        },
        "IQ1-09": {
            "q": "Saan nagmumula ang makhraj ng letrang Ha (هَـ)?",
            "opts": [
                "Ilalim ng lalamunan (malalim na tunog sa dibdib)",
                "Dulo ng dila na nakadampi sa itaas na ngipin",
                "Mahigpit na pagtikom ng dalawang labi",
                "Butas ng ilong na may pag-ugong"
            ],
            "exp": "Ang malaking Ha (هَـ) ay nagmumula sa pinakamalalim na bahagi ng lalamunan."
        },
        "IQ1-10": {
            "q": "Gaano karaming kumpas dapat basahin ang bawat nag-iisang letrang Fathah sa lahat ng pahina ng Iqro Tomo 1?",
            "opts": [
                "2 mahabang kumpas",
                "1 maikli at malinaw na kumpas",
                "4 na umuugoy na kumpas",
                "6 na buong kumpas"
            ],
            "exp": "Lahat ng maiikling letrang Fathah sa Iqro 1 ay dapat basahin nang maikli sa 1 kumpas."
        },
        "IQ2-01": {
            "q": "Ano ang tamang pagbasa para sa pinagdugtong na salitang ito na may tatlong letra?",
            "exp": "Nun (1 tuldok sa itaas), Ba (1 tuldok sa ibaba), Ta (2 tuldok sa itaas) -> nabata."
        },
        "IQ2-02": {
            "q": "Aling pangkat ang naglilista ng 6 na letrang Hijaiyah na HINDI maaaring magdugtong pakaliwa sa kasunod na letra?",
            "exp": "Ang Alif, Dal, Dzal, Ra, Za, at Wawu ay kumakabit lamang mula sa kanan at hindi kailanman pakaliwa."
        },
        "IQ2-03": {
            "q": "Aling tatlong hiwalay na letra ang bumubuo sa pinagdugtong na salitang كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Ang panimulang anyong كـ ay Kaf, na sinusundan ng Ta (ـتـ) at Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Sa salitang قَالَ, aling pantig ang pinahahaba nang 2 kumpas (Mad Thabi‘i)?",
            "opts": [
                "Ang huling pantig lamang (la)",
                "Parehong pantig ay maikling binabasa",
                "Parehong pantig ay mahabang binabasa",
                "Ang panimulang pantig (qā)"
            ],
            "exp": "Ang tahimik na Alif pagkatapos ng Qaf na may Fathah ay nagpapahaba sa qā nang 2 kumpas habang ang la ay 1 kumpas."
        },
        "IQ2-05": {
            "q": "Ilang kumpas binabasa ang patayong tandang Fathah sa mga salitang tulad ng هٰذَا at ذٰلِكَ?",
            "opts": [
                "2 kumpas (katumbas ng Mad Alif)",
                "1 maikling kumpas",
                "5 buong kumpas",
                "6 na buong kumpas"
            ],
            "exp": "Ang patayong Fathah ay katumbas ng 2-kumpas na pagpapahaba ng Mad Thabi'i."
        },
        "IQ2-06": {
            "q": "Aling pagbigkas ang wastong naglalagay ng 2-kumpas na pagpapahaba sa جَاهَدَ?",
            "opts": [
                "jahadā (mahaba sa dulo)",
                "jāhada (mahaba sa unahan)",
                "jahāda (mahaba sa gitna)",
                "jāhādā (mahaba sa unahan at dulo)"
            ],
            "exp": "Jā (2 kumpas na may Alif), ha (1 kumpas), da (1 kumpas)."
        },
        "IQ2-07": {
            "q": "Ano ang gitnang letra sa loob ng pinagdugtong na salitang جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Kapag nakakabit sa gitna, ang 'Ain ay sumasara sa isang tatsulok na bilog (ـعـ)."
        },
        "IQ2-08": {
            "q": "Bakit nakasulat nang magkakahiwalay sa halip na magkadugtong ang mga letra sa رَزَقَ?",
            "opts": [
                "Mga letrang pampahaba ng Mad",
                "Mga letrang tumatalbog na Qalqalah",
                "Mga letrang nagsasanib na Idgham",
                "Mga letrang hindi kumakabit pakaliwa"
            ],
            "exp": "Parehong hindi makadudugtong ang Ra at Za sa kasunod na letra sa kaliwa."
        },
        "IQ2-09": {
            "q": "Aling opsyon ang nagpapakita ng tamang magkadugtong na pagsulat para sa mga letrang ito?",
            "exp": "Ang Shad ay nakakabit sa Alif, ang Alif ay pumuputol bago ang Ha, at ang Ha ay nakakabit sa Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Anong karaniwang pagkakamali sa pagbasa ang dapat iwasan kapag binibigkas ang كَانَ?",
            "opts": [
                "Pagpapanatili ng kā nang 2 kumpas",
                "Hindi sinasadyang pagpapahaba sa dulong na",
                "Malinaw na pagbasa ng na sa 1 kumpas",
                "Magaang pagbigkas ng kā"
            ],
            "exp": "Tanging ang kā ang may Alif Mad (2 kumpas); ang dulong na ay may maikling Fathah at nananatiling 1 kumpas."
        },
        "IQ3-01": {
            "q": "Ano ang tamang pagbigkas ng salitang ito?",
            "exp": "Lahat ng tatlong pantig ay maikli (1 kumpas bawat isa): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Sa قِيلَ, ano ang papel ng tahimik na Ya (يْ) pagkatapos ng Kasrah?",
            "opts": [
                "Tanda ng sapilitang paghinto (Waqaf)",
                "Pinahahaba ang patinig na 'i' sa 2 kumpas (Mad)",
                "Nagdudulot ng talbog ng Qalqalah",
                "Dinodoble ang kasunod na katinig"
            ],
            "exp": "Ang Kasrah na sinusundan ng tahimik na Ya ay lumilikha ng 2-kumpas na Mad Thabi'i ('ī')."
        },
        "IQ3-03": {
            "q": "Aling pagbasa ang tumutugma sa pagkakasunod-sunod ng Dhammah, Kasrah, at Fathah sa رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Sa يَقُولُ, aling pantig ang pinatatagal nang 2 kumpas?",
            "opts": [
                "ya",
                "lu",
                "Lahat ng pantig",
                "qū"
            ],
            "exp": "Ang Dhammah na may tahimik na Wawu ay nagpapahaba sa pantig na qū nang 2 kumpas."
        },
        "IQ3-05": {
            "q": "Gaano kahaba pinatatagal ang nakabaligtad na Dhammah (ـٗ) at nakatayong Kasrah (ـٖ)?",
            "opts": [
                "2 kumpas (Mad Shilah)",
                "1 maikling kumpas",
                "4 na kumpas",
                "6 na kumpas"
            ],
            "exp": "Ang nakabaligtad na Dhammah at nakatayong Kasrah ay nagpapahiwatig ng 2-kumpas na pagpapahaba."
        },
        "IQ3-06": {
            "q": "Ano ang tungkulin ng tahimik na Alif sa dulo pagkatapos ng Wawu sa mga maramihang pandiwa tulad ng كَفَرُوا at عَمِلُوا?",
            "opts": [
                "Pinahahaba ang patinig sa 4 na kumpas",
                "Tanda ng maramihang baybay (Alif Far'iyah, hindi binabasa)",
                "Binibigkas bilang maikling 'a' sa dulo",
                "Nagmamarka ng pag-ugong sa ilong"
            ],
            "exp": "Ang Alif Far'iyah ay tahimik; ang rū at lū ay nananatiling 2 kumpas."
        },
        "IQ3-07": {
            "q": "Sa نُوحِيهَا, ano ang tatlong magkakasunod na 2-kumpas na letrang Mad ayon sa pagkakasunod?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Paano dapat bigkasin ang mga patinig na Kasrah ( ـِ ) at Dhammah ( ـُ )?",
            "opts": [
                "Ang Kasrah ay nakahilig sa 'e', ang Dhammah sa 'o'",
                "Parehong pinalalambot sa loob ng ilong",
                "Ang Kasrah ay laging 2 kumpas",
                "Puro at malinaw na 'i' para sa Kasrah at bilog na 'u' para sa Dhammah"
            ],
            "exp": "Panatilihing malinaw na 'i' ang Kasrah at bilog na 'u' ang Dhammah nang hindi dumudulas sa 'e' o 'o'."
        },
        "IQ3-09": {
            "q": "Aling Latin na transliterasyon ang wastong nagpapanatili ng maiikli at 2-kumpas na pantig ng يُجَادِلُونَ?",
            "exp": "Yu (1 kumpas), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Aling salita ang naglalaman ng 2-kumpas na pagpapahaba ng Mad Ya?",
            "exp": "Ang 'Azhīmin ay may tahimik na Ya pagkatapos ng Kasrah sa Zha."
        },
        "IQ4-01": {
            "q": "Ano ang tiyak na pagkakasunod-sunod ng mga tunog ng Tanwin sa tatlong anyong ito?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Aling pangkat ang binubuo lamang ng limang letrang Qalqalah (tumatalbog) kapag may Sukun?",
            "exp": "Ang limang letrang Qalqalah ay tinipon sa Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Paano dapat bigkasin ang mga letrang Sukun na Lam, Mim, at Nun sa الْحَمْدُ at أَنْعَمْتَ?",
            "opts": [
                "May talbog ng Qalqalah",
                "Pinatatagal nang 2 buong kumpas",
                "Malinis na ihinihinto nang walang anumang talbog",
                "Tahimik na inaalis"
            ],
            "exp": "Huwag kailanman patalbugin ang mga katinig na hindi Qalqalah tulad ng Lam, Mim, o Nun kapag tahimik."
        },
        "IQ4-04": {
            "q": "Bakit lumilikha ang خَوْفٌ at بَيْتٌ ng malambot na dumudulas na tunog (Harf Lin)?",
            "opts": [
                "Wawu o Ya Sukun pagkatapos ng Dhammah",
                "Dobleng Wawu o Ya sa dulo",
                "Wawu o Ya Sukun pagkatapos ng Kasrah",
                "Wawu o Ya Sukun pagkatapos ng Fathah"
            ],
            "exp": "Ang Fathah na sinusundan ng tahimik na Wawu o Ya ay dumudulas nang malambot (Lin)."
        },
        "IQ4-05": {
            "q": "Sa يَقْطَعُونَ at يَدْخُلُونَ, anong tuntunin ang angkop sa Qaf at Dal Sukun sa gitna ng salita?",
            "opts": [
                "Qalqalah Sughra (magaang talbog sa gitna ng salita)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Ang letrang Qalqalah na may Sukun sa gitna ng salita ay Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Bakit binabasa nang malinaw ang Nun Sukun nang walang pag-ugong sa ilong (Izhar Halqi) dito?",
            "opts": [
                "Nauuna ito sa letrang Qalqalah",
                "Nakakatagpo nito ang mga letrang panlalamunan (ء / ع)",
                "Nakatayo ito sa dulo ng talata",
                "May dala itong Tasydid"
            ],
            "exp": "Ang 6 na letrang panlalamunan ng Izhar Halqi ay ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Aling pares ng parirala ang PAREHONG gumagamit ng malinaw na tuntuning Izhar Halqi?",
            "exp": "Ang Tanwin na nakatagpo ng mga letrang panlalamunan na 'Ain (ع) at Ha (ح) ay malinaw na binibigkas."
        },
        "IQ4-08": {
            "q": "Ano ang tamang pagbasa sa Latin para sa pariralang ito?",
            "exp": "Nakakatagpo ng Nun Sukun ang Ghain (letrang panlalamunan), kaya malinaw ang 'min' nang walang pag-ugong sa ilong."
        },
        "IQ4-09": {
            "q": "Aling letra ang may Sukun sa مَسْجِدٌ at dapat dumaloy nang malinis nang walang talbog?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: hayaang dumaloy nang malambot ang Sin nang may malinis na tunog na walang talbog."
        },
        "IQ4-10": {
            "q": "Pagkatapos patalbugin nang bahagya ang Ba Sukun sa يَبْتَغُونَ, aling letrang may isang tuldok sa itaas ang sumusunod sa Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Gumagamit ang Yab-ta-ghū-na ng Ghain (غ), na may 1 tuldok sa itaas."
        },
        "IQ5-01": {
            "q": "Paano binibigkas ang dulong bahagi ng talatang حَكِيمًا kapag huminto (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 kumpas)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Ang paghinto sa Fathatain ay nagpapalit sa '-an' tungo sa 2-kumpas na tunog na '-ā' (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Kapag huminto (Waqaf) sa dulo, ano ang tunog ng رَحْمَةً at جَنَّةً?",
            "opts": [
                "rahmatā at jannatā",
                "rahmah at jannah (may hanging h)",
                "rahmat at jannat",
                "rahmatan at jannatan"
            ],
            "exp": "Ang Ta Marbuthah (ة) ay nagiging tahimik na Ha (ـهْ) tuwing hihinto ka rito."
        },
        "IQ5-03": {
            "q": "Aling dalawang dobleng letra ang nangangailangan ng paghawak ng Ghunnah sa ilong nang buong 2 kumpas (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ at دّ",
                "لّ at رّ",
                "نّ at مّ",
                "سّ at شّ"
            ],
            "exp": "Ang dobleng Nun (نّ) at dobleng Mim (مّ) ay laging may 2-kumpas na pag-ugong sa ilong (hal. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Aling pares ng salita ang malinaw na nagpapakita ng Alif Lam Qamariyah laban sa Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ at الرَّحْمٰنُ",
                "الْقَمَرُ at الْكِتَابُ",
                "النَّاسُ at الضَّالِّينَ",
                "الْقَمَرُ at الشَّمْسُ"
            ],
            "exp": "Binibigkas nang malinaw ng Al-qamaru ang Lam (Qamariyah), habang sinasanib ng Asy-syamsu ang Lam sa Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Sa mga halimbawang ito, nagsasanib ang Nun Sukun nang may 2-kumpas na ugong sa ilong dahil sa aling tuntunin?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Ang Nun Sukun/Tanwin na nakatagpo ng ي ن م و ay humahalo nang may 2-kumpas na pag-ugong sa ilong (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Ano ang tamang pagbasa para sa mga pariralang Idgham Bilaghunnah na ito?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (walang ilong)",
                "Mir-rabbihim na may 2-kumpas na ugong sa ilong",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Kapag nakatagpo ng Nun Sukun/Tanwin ang ل o ر, buong-buo itong nagsasanib nang walang pag-ugong sa ilong."
        },
        "IQ5-07": {
            "q": "Ang Lam sa Lafaz Allah ay binabasa nang magaan (Tarqiq) dito dahil ang naunang patinig ay ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Ang naunang Kasrah ay nagpapagaan/nagpapamanipis sa Lam ng Allah (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Sa kabaligtaran, ang Lafaz Allah ay binabasa nang mabigat (Tafkhim) sa mga halimbawang ito dahil sinusundan nito ang ...",
            "opts": [
                "Kasrah o Sukun",
                "Kasratain",
                "Tanwin lamang",
                "Fathah o Dhammah"
            ],
            "exp": "Ang naunang Fathah o Dhammah ay nagpapabigat at nagpapalalim sa Lam ng Allah (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Ilang kumpas pinahahaba ang patinig bago idiin ang katinig na Tasydid sa Mad Lazim?",
            "opts": [
                "6 na buong kumpas (Mad Lazim)",
                "2 kumpas",
                "3 kumpas",
                "1 maikling kumpas"
            ],
            "exp": "Ang letrang Mad na direktang sinusundan ng Tasydid sa iisang salita ay pinatatagal nang 6 na kumpas."
        },
        "IQ5-10": {
            "q": "Aling mga salita ang mga eksepsiyon sa ilalim ng Izhar Mutlaq (Nun Sukun + Ya/Wawu sa iisang salita na malinaw binabasa)?",
            "exp": "Ang apat na salita ng Izhar Mutlaq ay Ad-dunyā, Bun-yān, Qin-wān, at Shin-wān."
        },
        "IQ6-01": {
            "q": "Ang pagpapalit sa Nun Sukun o Tanwin bago ang Ba tungo sa 2-kumpas na tunog sa ilong na 'm' ay tinatawag na ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Pinapalitan ng Iqlab ang Nun/Tanwin bago ang Ba tungo sa magaang tunog ng Mim na may 2 kumpas na Ghunnah."
        },
        "IQ6-02": {
            "q": "Paano binibigkas ang Mim Sukun kapag sinusundan ng Wawu o Fa?",
            "opts": [
                "Ikhfa Syafawi (may ugong sa ilong)",
                "Izhar Syafawi (malinaw sa mga labi)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Ang Mim Sukun na nakatagpo ng Wawu o Fa ay dapat bigkasin nang napakalinaw sa mga labi nang walang pagkaantala sa ilong."
        },
        "IQ6-03": {
            "q": "Kapag huminto sa dulo ng qadīr, paano binibigkas ang huling letrang Ra?",
            "opts": [
                "Mabigat (Tafkhim)",
                "Tumatalbog (Qalqalah)",
                "Manipis (Tarqiq) dahil sumusunod ito sa tahimik na Ya",
                "Pinatatagal nang may 2 kumpas na ugong sa ilong"
            ],
            "exp": "Ang paghinto sa Ra na kasunod mismo ng tahimik na Ya ay nagpapanipis sa Ra (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Sa anong mga tagal ng kumpas binibigkas ang mga panimulang letra ng Surah na طه at يس?",
            "opts": [
                "Thā (6), Hā (6) at Yā (6), Sīn (2)",
                "Thā (1), Hā (1) at Yā (1), Sīn (1)",
                "Thā (4), Hā (2) at Yā (4), Sīn (6)",
                "Thā (2), Hā (2) at Yā (2), Sīn (6)"
            ],
            "exp": "Ang mga letra sa حي طهر ay tumatagal nang 2 kumpas (Thā, Hā, Yā = 2 kumpas bawat isa); ang Sīn (س) ay 6 na kumpas."
        },
        "IQ6-05": {
            "q": "Ano ang ibig sabihin ng mga tanda ng paghinto sa Mushaf na قلى (Al-Waqfu Aula) at صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = mas mainam huminto; صلى = mas mainam magpatuloy",
                "قلى = bawal huminto; صلى = dapat huminto",
                "Parehong nangangailangan ng sapilitang paghinto",
                "Parehong nagbabawal ng paghinto"
            ],
            "exp": "Mas pinipili ng Qif / Al-Waqfu Aula ang paghinto; mas pinipili ng Shil / Al-Washlu Aula ang pagpapatuloy nang walang tigil."
        },
        "IQ6-06": {
            "q": "Kapag sinisimulan ang pagbasa (Ibtida’) mula sa mga pandiwang ادْعُ at اهْدِنَا, anong mga panimulang patinig ang angkop sa Hamzah Washal?",
            "opts": [
                "Id'u at Uhdinā",
                "Ud'u at Ihdinā",
                "Ad'u at Ahdinā",
                "Ud'u at Uhdinā"
            ],
            "exp": "Tingnan ang ika-3 letra ng pandiwa: ang Dhammah ay nagsisimula sa 'U', habang ang Kasrah/Fathah ay nagsisimula sa 'I'."
        },
        "IQ6-07": {
            "q": "Paano binabasa ang tandang Saktah (سكته) sa Qur’an?",
            "opts": [
                "Huminto nang tuluyan at huminga nang malalim",
                "Isanib ang Lam sa Ra nang may tunog sa ilong",
                "Huminto nang tahimik nang ~2 kumpas NANG HINDI humihinga",
                "Pahabain ang naunang patinig nang 6 na kumpas"
            ],
            "exp": "Ang Saktah ay isang maikli at tahimik na pagtigil (~2 kumpas) nang hindi pinuputol ang hininga bago magpatuloy."
        },
        "IQ6-08": {
            "q": "Sa salaysay na Hafs ‘an ‘Ashim, aling salita ang nagpapakita ng Imalah Kubra (pagkiling ng rā sa rē)?",
            "exp": "Sa QS. Hud: 41, ang مَجْرٰىهَا ay binabasa nang may Imalah bilang 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Dahil sa biluhabang Shifr Mustathil sa ibabaw ng Alif ng أَنَا, paano ito binabasa kapag idinurugtong (Washal)?",
            "opts": [
                "walā ana 'ābidun (maikling ana, 1 kumpas)",
                "walā anā 'ābidun (mahabang anā, 2 kumpas)",
                "walā anā 'ābidun (mahabang anā, 4 na kumpas)",
                "walā an 'ābidun (tahimik na nun)"
            ],
            "exp": "Inaalis ng Shifr Mustathil ang haba ng Alif sa tuloy-tuloy na pagbasa (washal), kaya nananatiling 1 kumpas ang ana."
        },
        "IQ6-10": {
            "q": "Sa Surah Al-Ikhlas, aling tuntunin ang angkop sa dulong letrang Dal kapag humihinto sa dulo ng parehong talata?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (malakas na talbog sa dulo)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Kapag ang letrang Qalqalah ay hinintuan sa dulo ng ayah (ginawang Sukun ng Waqaf), ito ay nagdudulot ng Qalqalah Kubra."
        }
    },
    "fr": {
        "IQ1-01": {
            "q": "Comment lire directement la suite de lettres isolées suivante sans épeler leur nom ?",
            "exp": "1 point en bas = Ba, 2 points en haut = Ta, 3 points en haut = Tsa."
        },
        "IQ1-02": {
            "q": "Quelle lettre Hijaiyah portant Fathah n'a aucun point et se prononce purement du milieu de la gorge (ha) ?",
            "exp": "La lettre Ha (حَ) n'a pas de point et sort nettement du milieu de la gorge."
        },
        "IQ1-03": {
            "q": "Dans quel ordre exact ce groupe de lettres est-il prononcé ?",
            "exp": "Dal (sans point), Dzal (1 point), Ra (sans point), Za (1 point)."
        },
        "IQ1-04": {
            "q": "Quelle lettre ci-dessous appartient au groupe emphatique (Isti‘la) rendant sa voyelle Fathah grave et arrondie ?",
            "exp": "Shad (صَ) est une lettre emphatique élevée prononcée avec ampleur (sha/sho)."
        },
        "IQ1-05": {
            "q": "Quelle est la lecture latine correcte dans l'ordre pour ces trois lettres ?",
            "exp": "De droite à gauche : Dhad (ضَ), Tha (طَ) et Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Quelle est la principale différence entre la prononciation de 'Ain (عَ) et celle d'Alif (اَ) dans Iqro Vol. 1 ?",
            "opts": [
                "'Ain est tenu pendant 2 temps",
                "'Ain est pressé nettement au milieu de la gorge",
                "'Ain est nasalisé par le nez",
                "Les deux ont exactement le même point d'articulation"
            ],
            "exp": "Le makhraj de 'Ain est articulé nettement au milieu de la gorge, contrairement à Alif."
        },
        "IQ1-07": {
            "q": "Quelle paire partage la même forme de base et se distingue par 1 point en haut (fa) contre 2 points en haut (qa) ?",
            "exp": "Fa (فَ) a 1 point au-dessus, tandis que Qaf (قَ) a 2 points au-dessus."
        },
        "IQ1-08": {
            "q": "Quel est l'ordre exact des sons pour ces trois lettres ?",
            "exp": "Syin (3 points), Shad (emphatique, sans point), Dhad (emphatique, 1 point)."
        },
        "IQ1-09": {
            "q": "D'où provient le makhraj de la lettre Ha (هَـ) ?",
            "opts": [
                "Fond de la gorge (résonance thoracique profonde)",
                "Pointe de la langue touchant les dents supérieures",
                "Fermeture ferme des deux lèvres",
                "Cavité nasale avec bourdonnement"
            ],
            "exp": "Le grand Ha (هَـ) provient de la partie la plus profonde du bas de la gorge."
        },
        "IQ1-10": {
            "q": "Combien de temps chaque lettre isolée à Fathah doit-elle être lue sur toutes les pages d'Iqro Vol. 1 ?",
            "opts": [
                "2 temps longs",
                "1 temps court et net",
                "4 temps balancés",
                "6 temps complets"
            ],
            "exp": "Toutes les lettres courtes à Fathah dans Iqro 1 doivent être lues brièvement en 1 temps."
        },
        "IQ2-01": {
            "q": "Quelle est la lecture exacte de ce mot lié de trois lettres ?",
            "exp": "Nun (1 point en haut), Ba (1 point en bas), Ta (2 points en haut) -> nabata."
        },
        "IQ2-02": {
            "q": "Quel groupe énumère les 6 lettres Hijaiyah qui NE PEUVENT PAS se lier à gauche à la lettre suivante ?",
            "exp": "Alif, Dal, Dzal, Ra, Za et Wawu s'attachent uniquement par la droite et jamais à gauche."
        },
        "IQ2-03": {
            "q": "Quelles trois lettres isolées composent le mot lié كَتَبَ ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "La forme initiale كـ est Kaf, suivie de Ta (ـتـ) et Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Dans le mot قَالَ, quelle syllabe est allongée de 2 temps (Mad Thabi‘i) ?",
            "opts": [
                "Uniquement la syllabe finale (la)",
                "Les deux syllabes sont lues courtes",
                "Les deux syllabes sont lues longues",
                "La syllabe d'ouverture (qā)"
            ],
            "exp": "L'Alif muet après Qaf avec Fathah allonge qā à 2 temps tandis que la reste à 1 temps."
        },
        "IQ2-05": {
            "q": "Pendant combien de temps lit-on le signe Fathah vertical sur des mots comme هٰذَا et ذٰلِكَ ?",
            "opts": [
                "2 temps (équivalent au Mad Alif)",
                "1 temps court",
                "5 temps complets",
                "6 temps complets"
            ],
            "exp": "Un Fathah vertical équivaut à un allongement Mad Thabi'i de 2 temps."
        },
        "IQ2-06": {
            "q": "Quelle prononciation place correctement l'allongement de 2 temps dans جَاهَدَ ?",
            "opts": [
                "jahadā (long à la fin)",
                "jāhada (long au début)",
                "jahāda (long au milieu)",
                "jāhādā (long au début et à la fin)"
            ],
            "exp": "Jā (2 temps avec Alif), ha (1 temps), da (1 temps)."
        },
        "IQ2-07": {
            "q": "Quelle est la lettre du milieu dans le mot lié جَعَلَ ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Lorsqu'il est lié au milieu, 'Ain se ferme en une boucle triangulaire (ـعـ)."
        },
        "IQ2-08": {
            "q": "Pourquoi les lettres de رَزَقَ sont-elles écrites séparément plutôt que liées ?",
            "opts": [
                "Lettres d'allongement Mad",
                "Lettres de rebond Qalqalah",
                "Lettres de fusion Idgham",
                "Lettres ne se liant pas à gauche"
            ],
            "exp": "Ra et Za ne peuvent ni l'un ni l'autre se lier à la lettre qui les suit à gauche."
        },
        "IQ2-09": {
            "q": "Quelle option montre l'écriture liée correcte pour ces lettres ?",
            "exp": "Shad se lie à Alif, Alif coupe avant Ha, et Ha se lie à Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Quelle erreur de lecture courante faut-il éviter en prononçant كَانَ ?",
            "opts": [
                "Maintenir kā pendant 2 temps",
                "Allonger par mégarde le na final",
                "Lire na nettement en 1 temps",
                "Prononcer kā légèrement"
            ],
            "exp": "Seul kā porte l'Alif Mad (2 temps) ; le na final a un Fathah court et reste à 1 temps."
        },
        "IQ3-01": {
            "q": "Quelle est la prononciation correcte de ce mot ?",
            "exp": "Les trois syllabes sont courtes (1 temps chacune) : sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Dans قِيلَ, quel rôle joue le Ya muet (يْ) après Kasrah ?",
            "opts": [
                "Marqueur d'arrêt obligatoire (Waqaf)",
                "Allonge la voyelle 'i' à 2 temps (Mad)",
                "Déclenche le rebond Qalqalah",
                "Double la consonne suivante"
            ],
            "exp": "Kasrah suivi d'un Ya muet crée un Mad Thabi'i de 2 temps ('ī')."
        },
        "IQ3-03": {
            "q": "Quelle lecture correspond à la suite de Dhammah, Kasrah et Fathah dans رُزِقَ ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Dans يَقُولُ, quelle syllabe est tenue pendant 2 temps ?",
            "opts": [
                "ya",
                "lu",
                "Toutes les syllabes",
                "qū"
            ],
            "exp": "Dhammah avec Wawu muet allonge la syllabe qū à 2 temps."
        },
        "IQ3-05": {
            "q": "Pendant combien de temps allonge-t-on le Dhammah inversé (ـٗ) et le Kasrah vertical (ـٖ) ?",
            "opts": [
                "2 temps (Mad Shilah)",
                "1 temps court",
                "4 temps",
                "6 temps"
            ],
            "exp": "Dhammah inversé et Kasrah vertical indiquent un allongement de 2 temps."
        },
        "IQ3-06": {
            "q": "Quelle est la fonction de l'Alif muet final après Wawu dans les verbes au pluriel comme كَفَرُوا et عَمِلُوا ?",
            "opts": [
                "Prolonge la voyelle à 4 temps",
                "Marqueur orthographique du pluriel (Alif Far'iyah, muet)",
                "Prononcé comme un 'a' court à la fin",
                "Indique une nasalisation"
            ],
            "exp": "L'Alif Far'iyah est muet ; rū et lū restent à 2 temps."
        },
        "IQ3-07": {
            "q": "Dans نُوحِيهَا, quelles sont les trois lettres Mad de 2 temps consécutives dans l'ordre ?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Comment les voyelles Kasrah ( ـِ ) et Dhammah ( ـُ ) doivent-elles être prononcées ?",
            "opts": [
                "Kasrah incliné vers 'e', Dhammah vers 'o'",
                "Les deux adoucis dans le nez",
                "Kasrah toujours tenu 2 temps",
                "'i' pur et net pour Kasrah et 'u' arrondi pour Dhammah"
            ],
            "exp": "Gardez Kasrah net en 'i' et Dhammah arrondi en 'u' sans glisser vers 'e' ou 'o'."
        },
        "IQ3-09": {
            "q": "Quelle translittération latine préserve fidèlement les syllabes courtes et à 2 temps de يُجَادِلُونَ ?",
            "exp": "Yu (1 temps), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Quel mot contient un allongement Mad Ya de 2 temps ?",
            "exp": "'Azhīmin possède un Ya muet après un Kasrah sur Zha."
        },
        "IQ4-01": {
            "q": "Quel est l'ordre exact des sons de Tanwin sous ces trois formes ?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Quel groupe comprend strictement les cinq lettres Qalqalah (à rebond) lorsqu'elles portent Sukun ?",
            "exp": "Les cinq lettres Qalqalah sont réunies dans Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Comment les lettres à Sukun Lam, Mim et Nun doivent-elles être prononcées dans الْحَمْدُ et أَنْعَمْتَ ?",
            "opts": [
                "Avec un rebond Qalqalah",
                "Tenues pendant 2 temps complets",
                "Arrêtées nettement sans aucun rebond",
                "Supprimées en silence"
            ],
            "exp": "Ne faites jamais rebondir les consonnes non-Qalqalah comme Lam, Mim ou Nun lorsqu'elles sont muettes."
        },
        "IQ4-04": {
            "q": "Pourquoi خَوْفٌ et بَيْتٌ produisent-ils un son glissé doux (Harf Lin) ?",
            "opts": [
                "Wawu ou Ya Sukun après Dhammah",
                "Wawu ou Ya doublé à la fin",
                "Wawu ou Ya Sukun après Kasrah",
                "Wawu ou Ya Sukun après Fathah"
            ],
            "exp": "Fathah suivi de Wawu muet ou Ya muet glisse doucement (Lin)."
        },
        "IQ4-05": {
            "q": "Dans يَقْطَعُونَ et يَدْخُلُونَ, quelle règle s'applique à Qaf et Dal Sukun au milieu du mot ?",
            "opts": [
                "Qalqalah Sughra (léger rebond en milieu de mot)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Une lettre Qalqalah portant Sukun au milieu d'un mot est Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Pourquoi Nun Sukun se lit-il clairement sans nasalisation ici (Izhar Halqi) ?",
            "opts": [
                "Il précède une lettre Qalqalah",
                "Il rencontre des lettres gutturales (ء / ع)",
                "Il se trouve en fin de verset",
                "Il porte Tasydid"
            ],
            "exp": "Les 6 lettres gutturales d'Izhar Halqi sont ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Quelle paire d'expressions applique TOUTES LES DEUX la règle claire d'Izhar Halqi ?",
            "exp": "Tanwin rencontrant les lettres gutturales 'Ain (ع) et Ha (ح) est prononcé clairement."
        },
        "IQ4-08": {
            "q": "Quelle est la lecture latine exacte pour cette expression ?",
            "exp": "Nun Sukun rencontre Ghain (lettre gutturale), donc 'min' est prononcé clairement sans nasalisation."
        },
        "IQ4-09": {
            "q": "Quelle lettre porte Sukun dans مَسْجِدٌ et doit couler nettement sans rebond ?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun : laissez Sin couler doucement avec son sifflement pur sans rebondir."
        },
        "IQ4-10": {
            "q": "Après avoir fait rebondir légèrement Ba Sukun dans يَبْتَغُونَ, quelle lettre avec un point au-dessus suit Ta ?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na utilise Ghain (غ), qui porte 1 point au-dessus."
        },
        "IQ5-01": {
            "q": "Comment se prononce la fin de verset حَكِيمًا lors d'un arrêt (Waqaf) ?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 temps)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "S'arrêter sur Fathatain change '-an' en un son '-ā' de 2 temps (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Lors de l'arrêt (Waqaf) à la fin, comment sonnent رَحْمَةً et جَنَّةً ?",
            "opts": [
                "rahmatā et jannatā",
                "rahmah et jannah (h soufflé)",
                "rahmat et jannat",
                "rahmatan et jannatan"
            ],
            "exp": "Ta Marbuthah (ة) devient un Ha calme (ـهْ) chaque fois que vous vous arrêtez dessus."
        },
        "IQ5-03": {
            "q": "Quelles deux lettres doublées exigent de tenir la Ghunnah nasale pendant 2 temps complets (Ghunnah Musyaddadah) ?",
            "opts": [
                "بّ et دّ",
                "لّ et رّ",
                "نّ et مّ",
                "سّ et شّ"
            ],
            "exp": "Nun doublé (نّ) et Mim doublé (مّ) portent toujours un maintien nasal de 2 temps (ex. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Quelle paire de mots illustre clairement Alif Lam Qamariyah par rapport à Alif Lam Syamsiyah ?",
            "opts": [
                "الشَّمْسُ et الرَّحْمٰنُ",
                "الْقَمَرُ et الْكِتَابُ",
                "النَّاسُ et الضَّالِّينَ",
                "الْقَمَرُ et الشَّمْسُ"
            ],
            "exp": "Al-qamaru prononce Lam clairement (Qamariyah), tandis qu'Asy-syamsu fusionne Lam dans Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Dans ces exemples, Nun Sukun fusionne avec un bourdonnement nasal de 2 temps en raison de quelle règle ?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin rencontrant ي ن م و fusionne avec une nasalisation de 2 temps (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Quelle est la lecture exacte pour ces expressions d'Idgham Bilaghunnah ?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (sans nasal)",
                "Mir-rabbihim avec nasalisation de 2 temps",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Quand Nun Sukun/Tanwin rencontre ل ou ر, fusionnez complètement sans nasalisation."
        },
        "IQ5-07": {
            "q": "Le Lam dans Lafaz Allah est lu légèrement (Tarqiq) ici parce que la voyelle précédente est ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Un Kasrah précédent rend le Lam dans Allah léger/fin (Tarqiq)."
        },
        "IQ5-08": {
            "q": "À l'inverse, Lafaz Allah est lu emphatiquement (Tafkhim) dans ces exemples parce qu'il suit ...",
            "opts": [
                "Kasrah ou Sukun",
                "Kasratain",
                "Tanwin uniquement",
                "Fathah ou Dhammah"
            ],
            "exp": "Un Fathah ou Dhammah précédent rend le Lam dans Allah plein et emphatique (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Pendant combien de temps la voyelle est-elle allongée avant d'appuyer sur la consonne Tasydid dans Mad Lazim ?",
            "opts": [
                "6 temps complets (Mad Lazim)",
                "2 temps",
                "3 temps",
                "1 temps court"
            ],
            "exp": "Une lettre Mad directement suivie de Tasydid dans un mot est tenue 6 temps."
        },
        "IQ5-10": {
            "q": "Quels mots font exception sous Izhar Mutlaq (Nun Sukun + Ya/Wawu dans un même mot lus clairement) ?",
            "exp": "Les quatre mots d'Izhar Mutlaq sont Ad-dunyā, Bun-yān, Qin-wān et Shin-wān."
        },
        "IQ6-01": {
            "q": "Transformer Nun Sukun ou Tanwin devant Ba en un son nasal 'm' de 2 temps s'appelle ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab convertit Nun/Tanwin devant Ba en un léger son Mim avec 2 temps de Ghunnah."
        },
        "IQ6-02": {
            "q": "Comment se prononce Mim Sukun lorsqu'il est suivi de Wawu ou Fa ?",
            "opts": [
                "Ikhfa Syafawi (nasalisé)",
                "Izhar Syafawi (clairement sur les lèvres)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun rencontrant Wawu ou Fa doit être articulé très nettement sur les lèvres sans délai nasal."
        },
        "IQ6-03": {
            "q": "En s'arrêtant à la fin de qadīr, comment la dernière lettre Ra est-elle prononcée ?",
            "opts": [
                "Emphatique (Tafkhim)",
                "Rebondissante (Qalqalah)",
                "Amincie (Tarqiq) car elle suit un Ya muet",
                "Tenue avec 2 temps de bourdonnement nasal"
            ],
            "exp": "S'arrêter sur Ra immédiatement précédé d'un Ya muet rend le Ra mince (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Avec quelles durées de temps les lettres d'ouverture de sourate طه et يس sont-elles récitées ?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Les lettres dans حي طهر prennent 2 temps (Thā, Hā, Yā = 2 temps chacune) ; Sīn (س) prend 6 temps."
        },
        "IQ6-05": {
            "q": "Que signifient les signes d'arrêt du Mushaf قلى (Al-Waqfu Aula) et صلى (Al-Washlu Aula) ?",
            "opts": [
                "قلى = arrêt préférable ; صلى = continuation préférable",
                "قلى = interdit de s'arrêter ; صلى = arrêt obligatoire",
                "Les deux signes exigent un arrêt obligatoire",
                "Les deux signes interdisent de s'arrêter"
            ],
            "exp": "Qif / Al-Waqfu Aula préfère l'arrêt ; Shil / Al-Washlu Aula préfère continuer sans s'arrêter."
        },
        "IQ6-06": {
            "q": "En commençant la récitation (Ibtida’) par les verbes ادْعُ et اهْدِنَا, quelles voyelles d'ouverture s'appliquent à Hamzah Washal ?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "Regardez la 3e lettre du verbe : Dhammah commence par 'U', tandis que Kasrah/Fathah commence par 'I'."
        },
        "IQ6-07": {
            "q": "Comment lit-on un signe Saktah (سكته) dans le Coran ?",
            "opts": [
                "S'arrêter complètement et prendre une grande respiration",
                "Fusionner Lam dans Ra avec un son nasal",
                "Faire une pause silencieuse d'env. 2 temps SANS respirer",
                "Allonger la voyelle précédente de 6 temps"
            ],
            "exp": "Saktah est une pause silencieuse nette (~2 temps) sans reprendre son souffle avant de continuer."
        },
        "IQ6-08": {
            "q": "Dans la transmission Hafs ‘an ‘Ashim, quel mot présente une Imalah Kubra (inclinant rā vers rē) ?",
            "exp": "Dans QS. Hud : 41, مَجْرٰىهَا se lit avec Imalah comme 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Avec l'ovale Shifr Mustathil au-dessus de l'Alif de أَنَا, comment le lit-on en continuant (Washal) ?",
            "opts": [
                "walā ana 'ābidun (ana court, 1 temps)",
                "walā anā 'ābidun (anā long, 2 temps)",
                "walā anā 'ābidun (anā long, 4 temps)",
                "walā an 'ābidun (nun muet)"
            ],
            "exp": "Shifr Mustathil supprime la longueur de l'Alif lors de la lecture continue (washal), gardant ana à 1 temps."
        },
        "IQ6-10": {
            "q": "Dans la sourate Al-Ikhlas, quelle règle s'applique à la lettre finale Dal lors de l'arrêt à la fin des deux versets ?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (fort rebond final)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Lorsqu'on s'arrête sur une lettre Qalqalah en fin d'ayah (devenue Sukun par Waqaf), cela déclenche Qalqalah Kubra."
        }
    },
    "hi": {
        "IQ1-01": {
            "q": "नीचे दिए गए अलग-अलग अक्षरों की श्रृंखला को अक्षरों के नाम हिज्जे किए बिना सीधे कैसे पढ़ा जाता है?",
            "exp": "नीचे 1 नुक्ता = Ba, ऊपर 2 नुक्ते = Ta, ऊपर 3 नुक्ते = Tsa।"
        },
        "IQ1-02": {
            "q": "फ़तहा युक्त कौन सा हिजाइया अक्षर बिना नुक्ते का है और गले के मध्य भाग से साफ़ (ha) उच्चारित होता है?",
            "exp": "अक्षर Ha (حَ) बिना नुक्ते का है और गले के मध्य भाग से साफ़ निकलता है।"
        },
        "IQ1-03": {
            "q": "अक्षरों का यह समूह किस सटीक क्रम में उच्चारित किया जाता है?",
            "exp": "दाल (बिना नुक्ता), ज़ाल (1 नुक्ता), रा (बिना नुक्ता), ज़ा (1 नुक्ता)।"
        },
        "IQ1-04": {
            "q": "नीचे कौन सा अक्षर भारी समूह (इस्तिअला) से संबंधित है जिससे उसका फ़तहा स्वर गहरा और गोल सुनाई देता है?",
            "exp": "साद (صَ) एक उच्च भारी अक्षर है जिसे दृढ़ता से पढ़ा जाता है (sha/sho)।"
        },
        "IQ1-05": {
            "q": "इन तीन अक्षरों का क्रमानुसार सही लैटिन पठन क्या है?",
            "exp": "दाएँ से बाएँ: दाद (ضَ), ता (طَ), और ज़ा (ظَ)।"
        },
        "IQ1-06": {
            "q": "इक़रा भाग 1 में 'ऐन (عَ) और अलिफ़ (اَ) के उच्चारण के बीच मुख्य अंतर क्या है?",
            "opts": [
                "'ऐन को 2 मात्रा तक रोका जाता है",
                "'ऐन को गले के बीच में स्पष्ट दबाकर बोला जाता है",
                "'ऐन को नाक के माध्यम से नासिक्य किया जाता है",
                "दोनों का उच्चारण स्थान बिल्कुल समान है"
            ],
            "exp": "अलिफ़ के विपरीत 'ऐन का मख़रज गले के मध्य भाग से स्पष्ट उच्चारित होता है।"
        },
        "IQ1-07": {
            "q": "किस जोड़ी का मूल आकार समान है और ऊपर 1 नुक्ते (फ़ा) बनाम ऊपर 2 नुक्तों (क़ा) से पहचाना जाता है?",
            "exp": "फ़ा (فَ) में ऊपर 1 नुक्ता है, जबकि क़ाफ़ (قَ) में ऊपर 2 नुक्ते हैं।"
        },
        "IQ1-08": {
            "q": "इन तीन अक्षरों की ध्वनियों का सटीक क्रम क्या है?",
            "exp": "शीन (3 नुक्ते), साद (भारी, बिना नुक्ता), दाद (भारी, 1 नुक्ता)।"
        },
        "IQ1-09": {
            "q": "अक्षर हा (هَـ) का मख़रज कहाँ से निकलता है?",
            "opts": [
                "गले का आधार (गहरी छाती की गूंज)",
                "जीभ की नोक ऊपरी दाँतों को छूती हुई",
                "दोनों होंठों को मज़बूती से बंद करना",
                "गुनगुनाती गूंज के साथ नाक की गुहा"
            ],
            "exp": "बड़ा हा (هَـ) गले के सबसे गहरे भाग या आधार से निकलता है।"
        },
        "IQ1-10": {
            "q": "इक़रा भाग 1 के सभी पृष्ठों पर प्रत्येक अकेले फ़तहा अक्षर को कितनी मात्रा लंबा पढ़ा जाना चाहिए?",
            "opts": [
                "2 लंबी मात्रा",
                "1 छोटी और स्पष्ट मात्रा",
                "4 झूलती मात्रा",
                "पूरी 6 मात्रा"
            ],
            "exp": "इक़रा 1 में सभी छोटे फ़तहा अक्षरों को संक्षेप में 1 मात्रा में पढ़ा जाना चाहिए।"
        },
        "IQ2-01": {
            "q": "इस तीन अक्षरों वाले जुड़े हुए शब्द का सही पठन क्या है?",
            "exp": "नून (ऊपर 1 नुक्ता), बा (नीचे 1 नुक्ता), ता (ऊपर 2 नुक्ते) -> nabata।"
        },
        "IQ2-02": {
            "q": "कौन सा समूह उन 6 हिजाइया अक्षरों को सूचीबद्ध करता है जो बाईं ओर अगले अक्षर से जुड़ नहीं सकते?",
            "exp": "अलिफ़, दाल, ज़ाल, रा, ज़ा और वाव केवल दाईं ओर से जुड़ते हैं और कभी बाईं ओर नहीं जुड़ते।"
        },
        "IQ2-03": {
            "q": "कौन से तीन अलग अक्षर जुड़कर كَتَبَ शब्द बनाते हैं?",
            "opts": [
                "लाम - ता - बा",
                "काफ़ - नून - ता",
                "काफ़ - ता - बा",
                "क़ाफ़ - ता - बा"
            ],
            "exp": "प्रारंभिक रूप كـ काफ़ है, जिसके बाद ता (ـتـ) और बा (ـب) आते हैं।"
        },
        "IQ2-04": {
            "q": "शब्द قَالَ में किस अक्षर-खंड को 2 मात्रा तक लंबा किया जाता है (मद तबीई)?",
            "opts": [
                "केवल अंतिम खंड (la)",
                "दोनों खंड छोटे पढ़े जाते हैं",
                "दोनों खंड लंबे पढ़े जाते हैं",
                "प्रारंभिक खंड (qā)"
            ],
            "exp": "फ़तहा वाले क़ाफ़ के बाद मौन अलिफ़ qā को 2 मात्रा लंबा करता है जबकि la 1 मात्रा रहता है।"
        },
        "IQ2-05": {
            "q": "هٰذَا और ذٰلِكَ जैसे शब्दों पर खड़ी फ़तहा चिह्न कितनी मात्रा तक पढ़ा जाता है?",
            "opts": [
                "2 मात्रा (मद अलिफ़ के बराबर)",
                "1 छोटी मात्रा",
                "पूरी 5 मात्रा",
                "पूरी 6 मात्रा"
            ],
            "exp": "खड़ी फ़तहा 2-मात्रा के मद तबीई विस्तार के बराबर है।"
        },
        "IQ2-06": {
            "q": "कौन सा उच्चारण جَاهَدَ में 2-मात्रा के खिंचाव को सही स्थान पर रखता है?",
            "opts": [
                "jahadā (अंत में लंबा)",
                "jāhada (शुरू में लंबा)",
                "jahāda (बीच में लंबा)",
                "jāhādā (शुरू और अंत में लंबा)"
            ],
            "exp": "Jā (अलिफ़ के साथ 2 मात्रा), ha (1 मात्रा), da (1 मात्रा)।"
        },
        "IQ2-07": {
            "q": "जुड़े हुए शब्द جَعَلَ के अंदर मध्य अक्षर क्या है?",
            "opts": [
                "हा (ح)",
                "मीम (م)",
                "'ऐन (ع)",
                "ग़ैन (غ)"
            ],
            "exp": "बीच में जुड़ने पर 'ऐन एक बंद त्रिकोणीय लूप (ـعـ) बन जाता है।"
        },
        "IQ2-08": {
            "q": "رَزَقَ में अक्षरों को जोड़ने के बजाय अलग-अलग क्यों लिखा गया है?",
            "opts": [
                "मद लंबा करने वाले अक्षर",
                "क़लक़ला उछाल अक्षर",
                "इदग़ाम मिलान अक्षर",
                "बाईं ओर न जुड़ने वाले अक्षर"
            ],
            "exp": "रा और ज़ा दोनों अपने बाईं ओर आने वाले अगले अक्षर से जुड़ नहीं सकते।"
        },
        "IQ2-09": {
            "q": "कौन सा विकल्प इन अक्षरों का सही जुड़ा हुआ लेखन दर्शाता है?",
            "exp": "साद अलिफ़ से जुड़ता है, अलिफ़ हा से पहले टूटता है, और हा बा से जुड़ता है -> صَاحَبَ।"
        },
        "IQ2-10": {
            "q": "كَانَ का उच्चारण करते समय किस सामान्य पठन त्रुटि से बचना चाहिए?",
            "opts": [
                "kā को 2 मात्रा थामना",
                "अंतिम na को अनजाने में लंबा करना",
                "na को 1 मात्रा में साफ़ पढ़ना",
                "kā का हल्का उच्चारण करना"
            ],
            "exp": "केवल kā में अलिफ़ मद (2 मात्रा) है; अंतिम na में छोटा फ़तहा है और 1 मात्रा रहता है।"
        },
        "IQ3-01": {
            "q": "इस शब्द का सही उच्चारण क्या है?",
            "exp": "तीनों खंड छोटे हैं (प्रत्येक 1 मात्रा): sa-mi-‘a।"
        },
        "IQ3-02": {
            "q": "قِيلَ में कसरा के बाद मौन या (يْ) क्या भूमिका निभाता है?",
            "opts": [
                "अनिवार्य ठहराव चिह्न (वक़्फ़)",
                "'i' स्वर को 2 मात्रा लंबा करता है (मद)",
                "क़लक़ला उछाल उत्पन्न करता है",
                "अगले व्यंजन को दोहरा करता है"
            ],
            "exp": "कसरा के बाद मौन या आने से 2-मात्रा का मद तबीई ('ī') बनता है।"
        },
        "IQ3-03": {
            "q": "कौन सा पठन رُزِقَ में दम्मा, कसरा और फ़तहा के क्रम से मेल खाता है?",
            "exp": "दम्मा (ru) - कसरा (zi) - फ़तहा (qa)।"
        },
        "IQ3-04": {
            "q": "يَقُولُ में किस खंड को 2 मात्रा तक थामा जाता है?",
            "opts": [
                "ya",
                "lu",
                "सभी खंड",
                "qū"
            ],
            "exp": "दम्मा और मौन वाव मिलकर qū खंड को 2 मात्रा लंबा करते हैं।"
        },
        "IQ3-05": {
            "q": "उल्टा दम्मा (ـٗ) और खड़ी कसरा (ـٖ) को कितनी देर लंबा किया जाता है?",
            "opts": [
                "2 मात्रा (मद सिला)",
                "1 छोटी मात्रा",
                "4 मात्रा",
                "6 मात्रा"
            ],
            "exp": "उल्टा दम्मा और खड़ी कसरा 2-मात्रा के विस्तार को दर्शाते हैं।"
        },
        "IQ3-06": {
            "q": "كَفَرُوا और عَمِلُوا जैसी बहुवचन क्रियाओं में वाव के बाद अंत में मौन अलिफ़ का क्या कार्य है?",
            "opts": [
                "स्वर को 4 मात्रा तक बढ़ाता है",
                "बहुवचन वर्तनी चिह्न (अलिफ़ फ़ारिक़ा, मौन)",
                "अंत में छोटे 'a' के रूप में पढ़ा जाता है",
                "नासिक्य गुंजन दर्शाता है"
            ],
            "exp": "अलिफ़ फ़ारिक़ा मौन है; rū और lū 2 मात्रा ही रहते हैं।"
        },
        "IQ3-07": {
            "q": "نُوحِيهَا में क्रम से लगातार आने वाले तीन 2-मात्रा मद अक्षर क्या हैं?",
            "opts": [
                "अलिफ़ - वाव - या",
                "या - अलिफ़ - वाव",
                "वाव - या - अलिफ़",
                "वाव - अलिफ़ - या"
            ],
            "exp": "Nū (वाव) - hī (या) - hā (अलिफ़)।"
        },
        "IQ3-08": {
            "q": "कसरा ( ـِ ) और दम्मा ( ـُ ) स्वरों का उच्चारण कैसे किया जाना चाहिए?",
            "opts": [
                "कसरा 'e' की ओर झुका, दम्मा 'o' की ओर झुका",
                "दोनों नाक के भीतर कोमल किए गए",
                "कसरा हमेशा 2 मात्रा थामा गया",
                "कसरा के लिए शुद्ध स्पष्ट 'i' और दम्मा के लिए गोल 'u'"
            ],
            "exp": "'e' या 'o' की ओर फिसले बिना कसरा को स्पष्ट 'i' और दम्मा को गोल 'u' रखें।"
        },
        "IQ3-09": {
            "q": "कौन सा लैटिन लिप्यंतरण يُجَادِلُونَ के छोटे और 2-मात्रा खंडों को सटीक रखता है?",
            "exp": "Yu (1 मात्रा), jā (2), di (1), lū (2), na (1)।"
        },
        "IQ3-10": {
            "q": "किस शब्द में 2-मात्रा का मद या विस्तार है?",
            "exp": "'Azhīmin में ज़ा पर कसरा के बाद मौन या है।"
        },
        "IQ4-01": {
            "q": "इन तीन रूपों में तनवीन ध्वनियों का सटीक क्रम क्या है?",
            "exp": "फ़तहतैन (-an), कसरतैन (-in), दम्मतैन (-un)।"
        },
        "IQ4-02": {
            "q": "किस समूह में सुकून होने पर उछलने वाले केवल पाँच क़लक़ला अक्षर शामिल हैं?",
            "exp": "पाँचों क़लक़ला अक्षर क़ुत्बु जदिन (ق ط ب ج د) में एकत्र हैं।"
        },
        "IQ4-03": {
            "q": "الْحَمْدُ और أَنْعَمْتَ में सुकून वाले लाम, मीम और नून का उच्चारण कैसे होना चाहिए?",
            "opts": [
                "क़लक़ला उछाल के साथ",
                "पूरी 2 मात्रा तक थामकर",
                "बिना किसी उछाल के साफ़ रोककर",
                "चुपचाप छोड़कर"
            ],
            "exp": "मौन होने पर लाम, मीम या नून जैसे ग़ैर-क़लक़ला व्यंजनों को कभी न उछालें।"
        },
        "IQ4-04": {
            "q": "خَوْفٌ और بَيْتٌ कोमल फिसलने वाली ध्वनि (हर्फ़ लीन) क्यों उत्पन्न करते हैं?",
            "opts": [
                "दम्मा के बाद वाव या या सुकून",
                "अंत में दोहरा वाव या या",
                "कसरा के बाद वाव या या सुकून",
                "फ़तहा के बाद वाव या या सुकून"
            ],
            "exp": "फ़तहा के बाद मौन वाव या मौन या कोमलता से फिसलता है (लीन)।"
        },
        "IQ4-05": {
            "q": "يَقْطَعُونَ और يَدْخُلُونَ में शब्द के बीच क़ाफ़ और दाल सुकून पर कौन सा नियम लागू होता है?",
            "opts": [
                "क़लक़ला सुग़रा (शब्द के बीच हल्का उछाल)",
                "इज़हार हलक़ी",
                "इदग़ाम बिग़ुन्ना",
                "मद तबीई"
            ],
            "exp": "शब्द के बीच सुकून वाला क़लक़ला अक्षर क़लक़ला सुग़रा होता है।"
        },
        "IQ4-06": {
            "q": "यहाँ नून सुकून बिना नासिक्य गुंजन के स्पष्ट क्यों पढ़ा जाता है (इज़हार हलक़ी)?",
            "opts": [
                "यह क़लक़ला अक्षर से पहले आता है",
                "यह कंठ अक्षरों (ء / ع) से मिलता है",
                "यह आयत के अंत में आता है",
                "इस पर तशदीद है"
            ],
            "exp": "इज़हार हलक़ी के 6 कंठ अक्षर ء هـ ع ح غ خ हैं।"
        },
        "IQ4-07": {
            "q": "किस वाक्यांश जोड़ी में दोनों स्पष्ट इज़हार हलक़ी नियम लागू करते हैं?",
            "exp": "कंठ अक्षर 'ऐन (ع) और हा (ح) से मिलने वाला तनवीन स्पष्ट उच्चारित होता है।"
        },
        "IQ4-08": {
            "q": "इस वाक्यांश का सटीक लैटिन पठन क्या है?",
            "exp": "नून सुकून ग़ैन (कंठ अक्षर) से मिलता है, इसलिए 'min' बिना नासिक्य के स्पष्ट बोला जाता है।"
        },
        "IQ4-09": {
            "q": "مَسْجِدٌ में कौन सा अक्षर सुकून रखता है और बिना उछाल के साफ़ बहना चाहिए?",
            "opts": [
                "सीन (سْ)",
                "जीम (ج)",
                "मीम (م)",
                "दाल (دٌ)"
            ],
            "exp": "Mas-jidun: सीन को बिना उछाले उसकी साफ़ सरसराहट के साथ कोमलता से बहने दें।"
        },
        "IQ4-10": {
            "q": "يَبْتَغُونَ में बा सुकून को हल्का उछालने के बाद, ता के पीछे ऊपर एक नुक्ते वाला कौन सा अक्षर आता है?",
            "opts": [
                "'ऐन (ع)",
                "ग़ैन (غ)",
                "फ़ा (ف)",
                "ख़ा (خ)"
            ],
            "exp": "Yab-ta-ghū-na में ग़ैन (غ) का उपयोग होता है, जिसके ऊपर 1 नुक्ता है।"
        },
        "IQ5-01": {
            "q": "रुकते समय (वक़्फ़) आयत का अंत حَكِيمًا कैसे उच्चारित होता है?",
            "opts": [
                "'alīman hakīmā (मद इवज़ 2 मात्रा)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "फ़तहतैन पर रुकने से '-an' 2-मात्रा की '-ā' ध्वनि (मद इवज़) में बदल जाता है।"
        },
        "IQ5-02": {
            "q": "अंत में रुकते समय (वक़्फ़), رَحْمَةً और جَنَّةً कैसे सुनाई देते हैं?",
            "opts": [
                "rahmatā और jannatā",
                "rahmah और jannah (सांस वाला h)",
                "rahmat और jannat",
                "rahmatan और jannatan"
            ],
            "exp": "ता मरबूता (ة) जब भी आप उस पर रुकते हैं तो शांत हा (ـهْ) में बदल जाता है।"
        },
        "IQ5-03": {
            "q": "किन दो दोहरे अक्षरों को पूरे 2 मात्रा तक नासिक्य ग़ुन्ना रोकना आवश्यक है (ग़ुन्ना मुशद्ददा)?",
            "opts": [
                "بّ और دّ",
                "لّ और رّ",
                "نّ और مّ",
                "سّ और شّ"
            ],
            "exp": "दोहरे नून (نّ) और दोहरे मीम (مّ) में हमेशा 2-मात्रा नासिक्य ठहराव होता है (जैसे إِنَّ, ثُمَّ)।"
        },
        "IQ5-04": {
            "q": "कौन सी शब्द जोड़ी स्पष्ट रूप से अलिफ़ लाम क़मरिया बनाम अलिफ़ लाम शमसिया दर्शाती है?",
            "opts": [
                "الشَّمْسُ और الرَّحْمٰنُ",
                "الْقَمَرُ और الْكِتَابُ",
                "النَّاسُ और الضَّالِّينَ",
                "الْقَمَرُ और الشَّمْسُ"
            ],
            "exp": "Al-qamaru लाम को स्पष्ट पढ़ता है (क़मरिया), जबकि Asy-syamsu लाम को शीन में मिलाता है (शमसिया)।"
        },
        "IQ5-05": {
            "q": "इन उदाहरणों में नून सुकून किस नियम के कारण 2-मात्रा नासिक्य गूंज के साथ मिलता है?",
            "opts": [
                "इदग़ाम बिग़ुन्ना",
                "इदग़ाम बिलाग़ुन्ना",
                "इज़हार हलक़ी",
                "क़लक़ला कुबरा"
            ],
            "exp": "ي ن م و से मिलने वाला नून सुकून/तनवीन 2-मात्रा नासिक्य के साथ मिल जाता है (इदग़ाम बिग़ुन्ना)।"
        },
        "IQ5-06": {
            "q": "इन इदग़ाम बिलाग़ुन्ना वाक्यांशों का सटीक पठन क्या है?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (बिना नासिक्य)",
                "2-मात्रा नासिक्य के साथ Mir-rabbihim",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "जब नून सुकून/तनवीन ل या ر से मिले, तो बिना नासिक्य के पूरी तरह मिला दें।"
        },
        "IQ5-07": {
            "q": "यहाँ लफ़्ज़ अल्लाह में लाम हल्का (तरक़ीक़) पढ़ा जाता है क्योंकि पिछला स्वर ... है।",
            "opts": [
                "फ़तहा",
                "दम्मा",
                "कसरा",
                "सुकून"
            ],
            "exp": "पिछला कसरा अल्लाह में लाम को हल्का/पतला (तरक़ीक़) बनाता है।"
        },
        "IQ5-08": {
            "q": "इसके विपरीत, इन उदाहरणों में लफ़्ज़ अल्लाह भारी (तफ़ख़ीम) पढ़ा जाता है क्योंकि यह ... के बाद आता है।",
            "opts": [
                "कसरा या सुकून",
                "कसरतैन",
                "केवल तनवीन",
                "फ़तहा या दम्मा"
            ],
            "exp": "पिछला फ़तहा या दम्मा अल्लाह में लाम को पूर्ण और भारी (तफ़ख़ीम) बनाता है।"
        },
        "IQ5-09": {
            "q": "मद लाज़िम में तशदीद व्यंजन को दबाने से पहले स्वर को कितनी मात्रा लंबा किया जाता है?",
            "opts": [
                "पूरी 6 मात्रा (मद लाज़िम)",
                "2 मात्रा",
                "3 मात्रा",
                "1 छोटी मात्रा"
            ],
            "exp": "एक शब्द के भीतर सीधे तशदीद से पहले आने वाला मद अक्षर 6 मात्रा थामा जाता है।"
        },
        "IQ5-10": {
            "q": "कौन से शब्द इज़हार मुतलक़ के अंतर्गत अपवाद हैं (एक शब्द में नून सुकून + या/वाव स्पष्ट पढ़े जाते हैं)?",
            "exp": "इज़हार मुतलक़ के चार शब्द Ad-dunyā, Bun-yān, Qin-wān और Shin-wān हैं।"
        },
        "IQ6-01": {
            "q": "बा से पहले नून सुकून या तनवीन को 2-मात्रा की नासिक्य 'm' ध्वनि में बदलना ... कहलाता है।",
            "opts": [
                "इक़लाब",
                "इज़हार हलक़ी",
                "इदग़ाम बिलाग़ुन्ना",
                "क़लक़ला"
            ],
            "exp": "इक़लाब बा से पहले नून/तनवीन को 2 मात्रा ग़ुन्ना के साथ हल्की मीम ध्वनि में बदल देता है।"
        },
        "IQ6-02": {
            "q": "मीम सुकून के बाद वाव या फ़ा आने पर इसका उच्चारण कैसे किया जाता है?",
            "opts": [
                "इख़्फ़ा शफ़वी (नासिक्य)",
                "इज़हार शफ़वी (होंठों पर स्पष्ट)",
                "इदग़ाम मीमी",
                "इक़लाब"
            ],
            "exp": "वाव या फ़ा से मिलने वाले मीम सुकून को बिना नासिक्य देरी के होंठों पर अत्यंत स्पष्ट बोला जाना चाहिए।"
        },
        "IQ6-03": {
            "q": "qadīr के अंत में रुकते समय अंतिम अक्षर रा कैसे उच्चारित होता है?",
            "opts": [
                "भारी (तफ़ख़ीम)",
                "उछालदार (क़लक़ला)",
                "पतला (तरक़ीक़) क्योंकि यह मौन या के बाद है",
                "2 मात्रा नासिक्य गूंज के साथ थामा गया"
            ],
            "exp": "मौन या के ठीक बाद आने वाले रा पर रुकने से रा पतला (तरक़ीक़) हो जाता है।"
        },
        "IQ6-04": {
            "q": "सूरह प्रारंभिक अक्षर طه और يس किस मात्रा अवधि के साथ पढ़े जाते हैं?",
            "opts": [
                "Thā (6), Hā (6) और Yā (6), Sīn (2)",
                "Thā (1), Hā (1) और Yā (1), Sīn (1)",
                "Thā (4), Hā (2) और Yā (4), Sīn (6)",
                "Thā (2), Hā (2) और Yā (2), Sīn (6)"
            ],
            "exp": "حي طهر के अक्षर 2 मात्रा लेते हैं (Thā, Hā, Yā = प्रत्येक 2 मात्रा); Sīn (س) 6 मात्रा लेता है।"
        },
        "IQ6-05": {
            "q": "मुसहफ़ के ठहराव चिह्नों قلى (अल-वक़्फ़ु औला) और صلى (अल-वस्लु औला) का क्या अर्थ है?",
            "opts": [
                "قلى = रुकना बेहतर; صلى = जारी रखना बेहतर",
                "قلى = रुकना वर्जित; صلى = रुकना अनिवार्य",
                "दोनों चिह्नों पर अनिवार्य ठहराव चाहिए",
                "दोनों चिह्न रुकने से मना करते हैं"
            ],
            "exp": "क़िफ़ / अल-वक़्फ़ु औला रुकने को प्राथमिकता देता है; सिल / अल-वस्लु औला बिना रुके आगे बढ़ने को।"
        },
        "IQ6-06": {
            "q": "क्रियाओं ادْعُ और اهْدِنَا से पाठ शुरू करते समय (इब्तिदा), हमज़ा वस्ल पर कौन से प्रारंभिक स्वर लगते हैं?",
            "opts": [
                "Id'u और Uhdinā",
                "Ud'u और Ihdinā",
                "Ad'u और Ahdinā",
                "Ud'u और Uhdinā"
            ],
            "exp": "क्रिया का तीसरा अक्षर देखें: दम्मा 'U' से शुरू होता है, जबकि कसरा/फ़तहा 'I' से शुरू होता है।"
        },
        "IQ6-07": {
            "q": "क़ुरआन में सक्ता चिह्न (سكته) कैसे पढ़ा जाता है?",
            "opts": [
                "पूरी तरह रुककर गहरी सांस लेना",
                "नासिक्य ध्वनि के साथ लाम को रा में मिलाना",
                "सांस लिए बिना ~2 मात्रा चुपचाप रुकना",
                "पिछले स्वर को 6 मात्रा तक खींचना"
            ],
            "exp": "सक्ता आगे बढ़ने से पहले सांस तोड़े बिना ~2 मात्रा का स्पष्ट मौन विराम है।"
        },
        "IQ6-08": {
            "q": "हफ़्स ‘अन ‘आसिम परंपरा में कौन सा शब्द इमाला कुबरा (rā को rē की ओर झुकाना) दर्शाता है?",
            "exp": "क़ुरआन सूरह हूद: 41 में مَجْرٰىهَا को इमाला के साथ 'majrēhā' पढ़ा जाता है।"
        },
        "IQ6-09": {
            "q": "أَنَا के अलिफ़ के ऊपर अंडाकार सिफ़्र मुस्ततील होने पर मिलाकर पढ़ते समय (वस्ल) इसे कैसे पढ़ा जाता है?",
            "opts": [
                "walā ana 'ābidun (छोटा ana, 1 मात्रा)",
                "walā anā 'ābidun (लंबा anā, 2 मात्रा)",
                "walā anā 'ābidun (लंबा anā, 4 मात्रा)",
                "walā an 'ābidun (मौन nun)"
            ],
            "exp": "सिफ़्र मुस्ततील निरंतर पठन (वस्ल) में अलिफ़ की लंबाई हटाकर ana को 1 मात्रा रखता है।"
        },
        "IQ6-10": {
            "q": "सूरह अल-इख़लास में दोनों आयतों के अंत में रुकते समय अंतिम अक्षर दाल पर कौन सा नियम लागू होता है?",
            "opts": [
                "इदग़ाम बिलाग़ुन्ना",
                "क़लक़ला कुबरा (अंत में मज़बूत उछाल)",
                "इख़्फ़ा हक़ीक़ी",
                "मद इवज़"
            ],
            "exp": "जब आयत के अंत में क़लक़ला अक्षर पर रुका जाए (वक़्फ़ से सुकून बने), तो क़लक़ला कुबरा होता है।"
        }
    },
    "it": {
        "IQ1-01": {
            "q": "Come si legge direttamente la seguente sequenza di lettere isolate senza sillabarne i nomi?",
            "exp": "1 punto sotto = Ba, 2 punti sopra = Ta, 3 punti sopra = Tsa."
        },
        "IQ1-02": {
            "q": "Quale lettera Hijaiyah con Fathah non ha punti e viene pronunciata nitidamente dal centro della gola (ha)?",
            "exp": "La lettera Ha (حَ) non ha punti ed esce nitida dal centro della gola."
        },
        "IQ1-03": {
            "q": "In quale sequenza esatta viene pronunciato questo gruppo di lettere?",
            "exp": "Dal (senza punto), Dzal (1 punto), Ra (senza punto), Za (1 punto)."
        },
        "IQ1-04": {
            "q": "Quale lettera qui sotto appartiene al gruppo pesante (Isti‘la) rendendo profonda e rotonda la sua vocale Fathah?",
            "exp": "Shad (صَ) è una lettera elevata pesante pronunciata con pienezza (sha/sho)."
        },
        "IQ1-05": {
            "q": "Qual è la corretta lettura latina in sequenza per queste tre lettere?",
            "exp": "Da destra a sinistra: Dhad (ضَ), Tha (طَ) e Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Qual è la differenza principale tra la pronuncia di 'Ain (عَ) e Alif (اَ) in Iqro Vol. 1?",
            "opts": [
                "'Ain è tenuta per 2 battiti",
                "'Ain è premuta chiaramente al centro della gola",
                "'Ain è nasalizzata attraverso il naso",
                "Entrambe hanno esattamente la stessa articolazione"
            ],
            "exp": "Il makhraj di 'Ain viene articolato nettamente dal centro della gola, a differenza di Alif."
        },
        "IQ1-07": {
            "q": "Quale coppia condivide la stessa forma di base e si distingue da 1 punto sopra (fa) rispetto a 2 punti sopra (qa)?",
            "exp": "Fa (فَ) ha 1 punto sopra, mentre Qaf (قَ) ha 2 punti sopra."
        },
        "IQ1-08": {
            "q": "Qual è l'ordine corretto dei suoni per queste tre lettere?",
            "exp": "Syin (3 punti), Shad (pesante, senza punto), Dhad (pesante, 1 punto)."
        },
        "IQ1-09": {
            "q": "Da dove origina il makhraj della lettera Ha (هَـ)?",
            "opts": [
                "Base della gola (risonanza profonda del petto)",
                "Punta della lingua che tocca i denti superiori",
                "Chiusura ferma di entrambe le labbra",
                "Cavità nasale con risonanza"
            ],
            "exp": "La grande Ha (هَـ) origina dalla parte più profonda della base della gola."
        },
        "IQ1-10": {
            "q": "Per quanti battiti va letta ogni singola lettera con Fathah in tutte le pagine di Iqro Vol. 1?",
            "opts": [
                "2 battiti lunghi",
                "1 battito breve e netto",
                "4 battiti oscillanti",
                "6 battiti completi"
            ],
            "exp": "Tutte le lettere brevi con Fathah in Iqro 1 devono essere lette concisamente in 1 battito."
        },
        "IQ2-01": {
            "q": "Qual è la lettura corretta per questa parola unita di tre lettere?",
            "exp": "Nun (1 punto sopra), Ba (1 punto sotto), Ta (2 punti sopra) -> nabata."
        },
        "IQ2-02": {
            "q": "Quale gruppo elenca le 6 lettere Hijaiyah che NON possono legarsi a sinistra alla lettera seguente?",
            "exp": "Alif, Dal, Dzal, Ra, Za e Wawu si legano solo da destra e mai verso sinistra."
        },
        "IQ2-03": {
            "q": "Quali tre lettere singole compongono la parola unita كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "La forma iniziale كـ è Kaf, seguita da Ta (ـتـ) e Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Nella parola قَالَ, quale sillaba viene allungata per 2 battiti (Mad Thabi‘i)?",
            "opts": [
                "Solo la sillaba finale (la)",
                "Entrambe le sillabe sono lette brevi",
                "Entrambe le sillabe sono lette lunghe",
                "La sillaba iniziale (qā)"
            ],
            "exp": "L'Alif muto dopo Qaf con Fathah allunga qā a 2 battiti mentre la resta 1 battito."
        },
        "IQ2-05": {
            "q": "Per quanti battiti si legge il segno Fathah verticale su parole come هٰذَا e ذٰلِكَ?",
            "opts": [
                "2 battiti (equivalente a Mad Alif)",
                "1 battito breve",
                "5 battiti completi",
                "6 battiti completi"
            ],
            "exp": "Un Fathah verticale equivale a un allungamento Mad Thabi'i di 2 battiti."
        },
        "IQ2-06": {
            "q": "Quale pronuncia posiziona correttamente l'allungamento di 2 battiti in جَاهَدَ?",
            "opts": [
                "jahadā (lunga alla fine)",
                "jāhada (lunga all'inizio)",
                "jahāda (lunga al centro)",
                "jāhādā (lunga all'inizio e alla fine)"
            ],
            "exp": "Jā (2 battiti con Alif), ha (1 battito), da (1 battito)."
        },
        "IQ2-07": {
            "q": "Qual è la lettera centrale nella parola unita جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Quando è legata al centro, 'Ain si chiude in un anello triangolare (ـعـ)."
        },
        "IQ2-08": {
            "q": "Perché le lettere in رَزَقَ sono scritte separate anziché unite?",
            "opts": [
                "Lettere di allungamento Mad",
                "Lettere di rimbalzo Qalqalah",
                "Lettere di fusione Idgham",
                "Lettere che non si legano a sinistra"
            ],
            "exp": "Sia Ra che Za non possono legarsi alla lettera che le segue a sinistra."
        },
        "IQ2-09": {
            "q": "Quale opzione mostra la corretta scrittura legata per queste lettere?",
            "exp": "Shad si lega ad Alif, Alif interrompe prima di Ha e Ha si lega a Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Quale errore di lettura comune va evitato pronunciando كَانَ?",
            "opts": [
                "Tenere kā per 2 battiti",
                "Allungare per sbaglio la na finale",
                "Leggere na nettamente in 1 battito",
                "Pronunciare kā con articolazione leggera"
            ],
            "exp": "Solo kā ha Alif Mad (2 battiti); la na finale ha Fathah breve e resta 1 battito."
        },
        "IQ3-01": {
            "q": "Qual è la corretta pronuncia di questa parola?",
            "exp": "Tutte e tre le sillabe sono brevi (1 battito ciascuna): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "In قِيلَ, quale ruolo svolge la Ya muta (يْ) dopo Kasrah?",
            "opts": [
                "Segno di pausa obbligatoria (Waqaf)",
                "Allunga la vocale 'i' a 2 battiti (Mad)",
                "Attiva il rimbalzo Qalqalah",
                "Raddoppia la consonante seguente"
            ],
            "exp": "Kasrah seguita da Ya muta crea un Mad Thabi'i di 2 battiti ('ī')."
        },
        "IQ3-03": {
            "q": "Quale lettura corrisponde alla sequenza di Dhammah, Kasrah e Fathah in رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "In يَقُولُ, quale sillaba è tenuta per 2 battiti?",
            "opts": [
                "ya",
                "lu",
                "Tutte le sillabe",
                "qū"
            ],
            "exp": "Dhammah più Wawu muta allunga la sillaba qū a 2 battiti."
        },
        "IQ3-05": {
            "q": "Per quanto tempo si allungano Dhammah rovesciata (ـٗ) e Kasrah verticale (ـٖ)?",
            "opts": [
                "2 battiti (Mad Shilah)",
                "1 battito breve",
                "4 battiti",
                "6 battiti"
            ],
            "exp": "Dhammah rovesciata e Kasrah verticale indicano un allungamento di 2 battiti."
        },
        "IQ3-06": {
            "q": "Qual è la funzione dell'Alif muta finale dopo Wawu nei verbi plurali come كَفَرُوا e عَمِلُوا?",
            "opts": [
                "Estende la vocale a 4 battiti",
                "Segno ortografico del plurale (Alif Far'iyah, muto)",
                "Pronunciato come una 'a' breve alla fine",
                "Segna un ronzio nasale"
            ],
            "exp": "Alif Far'iyah è muto; rū e lū restano 2 battiti."
        },
        "IQ3-07": {
            "q": "In نُوحِيهَا, quali sono nell'ordine le tre lettere Mad consecutive di 2 battiti?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Come vanno pronunciate le vocali Kasrah ( ـِ ) e Dhammah ( ـُ )?",
            "opts": [
                "Kasrah inclinata verso 'e', Dhammah verso 'o'",
                "Entrambe ammorbidite nel naso",
                "Kasrah sempre tenuta 2 battiti",
                "'i' pura e nitida per Kasrah e 'u' rotonda per Dhammah"
            ],
            "exp": "Mantieni Kasrah nitida 'i' e Dhammah rotonda 'u' senza scivolare verso 'e' o 'o'."
        },
        "IQ3-09": {
            "q": "Quale traslitterazione latina conserva accuratamente le sillabe brevi e da 2 battiti di يُجَادِلُونَ?",
            "exp": "Yu (1 battito), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Quale parola contiene un allungamento Mad Ya di 2 battiti?",
            "exp": "'Azhīmin ha una Ya muta dopo una Kasrah su Zha."
        },
        "IQ4-01": {
            "q": "Qual è la sequenza esatta dei suoni Tanwin in queste tre forme?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Quale gruppo consiste rigorosamente delle cinque lettere Qalqalah (con rimbalzo) quando portano Sukun?",
            "exp": "Le cinque lettere Qalqalah sono raccolte in Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Come vanno pronunciate le lettere con Sukun Lam, Mim e Nun in الْحَمْدُ e أَنْعَمْتَ?",
            "opts": [
                "Con un rimbalzo Qalqalah",
                "Tenute per 2 battiti completi",
                "Fermate nitidamente senza alcun rimbalzo",
                "Omesse in silenzio"
            ],
            "exp": "Non far mai rimbalzare consonanti non-Qalqalah come Lam, Mim o Nun quando mute."
        },
        "IQ4-04": {
            "q": "Perché خَوْفٌ e بَيْتٌ producono un suono morbido scivolato (Harf Lin)?",
            "opts": [
                "Wawu o Ya Sukun dopo Dhammah",
                "Wawu o Ya raddoppiate alla fine",
                "Wawu o Ya Sukun dopo Kasrah",
                "Wawu o Ya Sukun dopo Fathah"
            ],
            "exp": "Fathah seguita da Wawu muta o Ya muta scivola dolcemente (Lin)."
        },
        "IQ4-05": {
            "q": "In يَقْطَعُونَ e يَدْخُلُونَ, quale regola si applica a Qaf e Dal Sukun al centro della parola?",
            "opts": [
                "Qalqalah Sughra (leggero rimbalzo a metà parola)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Una lettera Qalqalah con Sukun al centro di una parola è Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Perché Nun Sukun qui si legge chiaramente senza nasalizzazione (Izhar Halqi)?",
            "opts": [
                "Precede una lettera Qalqalah",
                "Incontra lettere gutturali (ء / ع)",
                "Si trova a fine versetto",
                "Porta Tasydid"
            ],
            "exp": "Le 6 lettere gutturali di Izhar Halqi sono ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Quale coppia di frasi applica ENTRAMBE la chiara regola Izhar Halqi?",
            "exp": "Tanwin che incontra le lettere gutturali 'Ain (ع) e Ha (ح) è pronunciato chiaramente."
        },
        "IQ4-08": {
            "q": "Qual è l'esatta lettura latina per questa frase?",
            "exp": "Nun Sukun incontra Ghain (lettera gutturale), quindi 'min' è pronunciata chiaramente senza nasalizzazione."
        },
        "IQ4-09": {
            "q": "Quale lettera porta Sukun in مَسْجِدٌ e deve scorrere nitida senza rimbalzo?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: lascia scorrere Sin dolcemente con il suo sibilio pulito senza rimbalzare."
        },
        "IQ4-10": {
            "q": "Dopo aver fatto rimbalzare leggermente Ba Sukun in يَبْتَغُونَ, quale lettera con un punto sopra segue Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na usa Ghain (غ), che porta 1 punto sopra."
        },
        "IQ5-01": {
            "q": "Come viene pronunciato il finale di versetto حَكِيمًا quando ci si ferma (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 battiti)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Fermarsi su Fathatain trasforma '-an' in un suono '-ā' di 2 battiti (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Quando ci si ferma (Waqaf) alla fine, come suonano رَحْمَةً e جَنَّةً?",
            "opts": [
                "rahmatā e jannatā",
                "rahmah e jannah (h aspirata)",
                "rahmat e jannat",
                "rahmatan e jannatan"
            ],
            "exp": "Ta Marbuthah (ة) diventa una Ha silenziosa (ـهْ) ogni volta che ci si ferma su di essa."
        },
        "IQ5-03": {
            "q": "Quali due lettere raddoppiate richiedono di tenere la Ghunnah nasale per 2 battiti pieni (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ e دّ",
                "لّ e رّ",
                "نّ e مّ",
                "سّ e شّ"
            ],
            "exp": "Nun raddoppiata (نّ) e Mim raddoppiata (مّ) portano sempre una tenuta nasale di 2 battiti (es. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Quale coppia di parole dimostra chiaramente Alif Lam Qamariyah rispetto ad Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ e الرَّحْمٰنُ",
                "الْقَمَرُ e الْكِتَابُ",
                "النَّاسُ e الضَّالِّينَ",
                "الْقَمَرُ e الشَّمْسُ"
            ],
            "exp": "Al-qamaru pronuncia chiaramente Lam (Qamariyah), mentre Asy-syamsu fonde Lam in Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "In questi esempi, Nun Sukun si fonde con un ronzio nasale di 2 battiti per effetto di quale regola?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin che incontra ي ن م و si fonde con nasalizzazione di 2 battiti (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Qual è la lettura esatta per queste frasi Idgham Bilaghunnah?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (senza nasale)",
                "Mir-rabbihim con nasale di 2 battiti",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Quando Nun Sukun/Tanwin incontra ل o ر, fondi completamente senza nasalizzazione."
        },
        "IQ5-07": {
            "q": "La Lam in Lafaz Allah si legge leggera (Tarqiq) qui perché la vocale precedente è ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Una Kasrah precedente rende leggera/sottile la Lam in Allah (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Al contrario, Lafaz Allah si legge pesante (Tafkhim) in questi esempi perché segue ...",
            "opts": [
                "Kasrah o Sukun",
                "Kasratain",
                "Solo Tanwin",
                "Fathah o Dhammah"
            ],
            "exp": "Una Fathah o Dhammah precedente rende piena e pesante la Lam in Allah (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Per quanti battiti viene allungata la vocale prima di premere la consonante Tasydid in Mad Lazim?",
            "opts": [
                "6 battiti pieni (Mad Lazim)",
                "2 battiti",
                "3 battiti",
                "1 battito breve"
            ],
            "exp": "Una lettera Mad seguita direttamente da Tasydid entro una parola si tiene 6 battiti."
        },
        "IQ5-10": {
            "q": "Quali parole sono eccezioni sotto Izhar Mutlaq (Nun Sukun + Ya/Wawu in una parola letti chiaramente)?",
            "exp": "Le quattro parole di Izhar Mutlaq sono Ad-dunyā, Bun-yān, Qin-wān e Shin-wān."
        },
        "IQ6-01": {
            "q": "Cambiare Nun Sukun o Tanwin prima di Ba in un suono nasale 'm' di 2 battiti si chiama ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab converte Nun/Tanwin prima di Ba in un leggero suono Mim con 2 battiti di Ghunnah."
        },
        "IQ6-02": {
            "q": "Come si pronuncia Mim Sukun quando è seguito da Wawu o Fa?",
            "opts": [
                "Ikhfa Syafawi (nasalizzato)",
                "Izhar Syafawi (chiaramente sulle labbra)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun che incontra Wawu o Fa deve essere articolato molto chiaramente sulle labbra senza ritardo nasale."
        },
        "IQ6-03": {
            "q": "Fermandosi alla fine di qadīr, come viene pronunciata l'ultima lettera Ra?",
            "opts": [
                "Pesante (Tafkhim)",
                "Rimbalzante (Qalqalah)",
                "Sottile (Tarqiq) perché segue Ya muta",
                "Tenuta con 2 battiti di ronzio nasale"
            ],
            "exp": "Fermarsi su Ra subito preceduta da Ya muta rende la Ra sottile (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Con quali durate in battiti vengono recitate le lettere iniziali di Sura طه e يس?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Le lettere in حي طهر prendono 2 battiti (Thā, Hā, Yā = 2 battiti ciascuna); Sīn (س) prende 6 battiti."
        },
        "IQ6-05": {
            "q": "Cosa significano i segni di pausa del Mushaf قلى (Al-Waqfu Aula) e صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = pausa preferibile; صلى = continuazione preferibile",
                "قلى = vietato fermarsi; صلى = obbligo fermarsi",
                "Entrambi i segni richiedono pausa obbligatoria",
                "Entrambi i segni vietano di fermarsi"
            ],
            "exp": "Qif / Al-Waqfu Aula preferisce fermarsi; Shil / Al-Washlu Aula preferisce continuare senza fermarsi."
        },
        "IQ6-06": {
            "q": "Iniziando la recitazione (Ibtida’) dai verbi ادْعُ e اهْدِنَا, quali vocali iniziali si applicano ad Hamzah Washal?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "Guarda la 3ª lettera del verbo: Dhammah inizia con 'U', mentre Kasrah/Fathah inizia con 'I'."
        },
        "IQ6-07": {
            "q": "Come si legge un segno Saktah (سكته) nel Corano?",
            "opts": [
                "Fermarsi del tutto e prendere un respiro profondo",
                "Fondere Lam in Ra con suono nasale",
                "Pausare in silenzio per ~2 battiti SENZA respirare",
                "Allungare la vocale precedente per 6 battiti"
            ],
            "exp": "Saktah è una breve pausa silenziosa (~2 battiti) senza spezzare il respiro prima di continuare."
        },
        "IQ6-08": {
            "q": "Nella trasmissione Hafs ‘an ‘Ashim, quale parola mostra Imalah Kubra (inclinando rā verso rē)?",
            "exp": "In QS. Hud: 41, مَجْرٰىهَا si legge con Imalah come 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Con l'ovale Shifr Mustathil sopra l'Alif di أَنَا, come viene letto continuando (Washal)?",
            "opts": [
                "walā ana 'ābidun (ana breve, 1 battito)",
                "walā anā 'ābidun (anā lungo, 2 battiti)",
                "walā anā 'ābidun (anā lungo, 4 battiti)",
                "walā an 'ābidun (nun muto)"
            ],
            "exp": "Shifr Mustathil elimina la lunghezza dell'Alif nella lettura continua (washal), mantenendo ana a 1 battito."
        },
        "IQ6-10": {
            "q": "Nella Sura Al-Ikhlas, quale regola si applica alla lettera finale Dal quando ci si ferma alla fine di entrambi i versetti?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (forte rimbalzo finale)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Quando una lettera Qalqalah è fermata a fine ayah (resa Sukun dal Waqaf), attiva Qalqalah Kubra."
        }
    },
    "ja": {
        "IQ1-01": {
            "q": "次の独立した文字の並びを、文字名を綴らずにそのまま読むにはどう発音しますか？",
            "exp": "下に1点 = Ba、上に2点 = Ta、上に3点 = Tsa。"
        },
        "IQ1-02": {
            "q": "ファトハが付いたヒジャーイーヤ文字のうち、点がなく喉の中央から澄んだ音（ha）で発音するものはどれですか？",
            "exp": "Ha（حَ）は点がなく、喉の中央から澄んで発音されます。"
        },
        "IQ1-03": {
            "q": "この文字群はどの正確な順序で発音されますか？",
            "exp": "Dal（点なし）、Dzal（1点）、Ra（点なし）、Za（1点）。"
        },
        "IQ1-04": {
            "q": "ファトハの母音が深く丸く響く重音（イスティラー）グループに属する文字はどれですか？",
            "exp": "Shad（صَ）は太く力強く発音されるイスティラー文字（sha/sho）です。"
        },
        "IQ1-05": {
            "q": "これら3文字の正しい順番のラテン文字読みはどれですか？",
            "exp": "右から左へ：Dhad（ضَ）、Tha（طَ）、Zha（ظَ）。"
        },
        "IQ1-06": {
            "q": "イクロ第1巻において、'Ain（عَ）とAlif（اَ）の発音の主な違いは何ですか？",
            "opts": [
                "'Ainは2拍伸ばす",
                "'Ainは喉の中央で明確に押して発音する",
                "'Ainは鼻に抜いて鼻音化する",
                "両者の調音点はまったく同じである"
            ],
            "exp": "Alifとは異なり、'Ainのマフラジは喉の中央から明確に調音されます。"
        },
        "IQ1-07": {
            "q": "基本形状が同じで、上の1点（fa）と上の2点（qa）で区別されるペアはどれですか？",
            "exp": "Fa（فَ）は上に1点、Qaf（قَ）は上に2点あります。"
        },
        "IQ1-08": {
            "q": "これら3文字の正しい音の順序はどれですか？",
            "exp": "Syin（3点）、Shad（重音・点なし）、Dhad（重音・1点）。"
        },
        "IQ1-09": {
            "q": "文字Ha（هَـ）のマフラジ（調音点）はどこから出ますか？",
            "opts": [
                "喉の奥（深い胸の響き）",
                "舌先が上の歯に触れる位置",
                "両唇をしっかりと閉じる",
                "鼻腔でのハミング共鳴"
            ],
            "exp": "大きなHa（هَـ）は喉の最深部（付け根）から発音されます。"
        },
        "IQ1-10": {
            "q": "イクロ第1巻のすべてのページで、各ファトハ単文字はどのくらいの拍数で読むべきですか？",
            "opts": [
                "長い2拍",
                "短く歯切れの良い1拍",
                "揺れる4拍",
                "完全な6拍"
            ],
            "exp": "イクロ1の短いファトハ文字はすべて1拍で簡潔に読みます。"
        },
        "IQ2-01": {
            "q": "この3文字の連結語の正しい読み方はどれですか？",
            "exp": "Nun（上1点）、Ba（下1点）、Ta（上2点）-> nabata。"
        },
        "IQ2-02": {
            "q": "次の文字へ左方向に連結できない6つのヒジャーイーヤ文字のグループはどれですか？",
            "exp": "Alif、Dal、Dzal、Ra、Za、Wawuは右からのみ接続し、左には決して連結しません。"
        },
        "IQ2-03": {
            "q": "連結語 كَتَبَ を構成する3つの独立文字はどれですか？",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "語頭形 كـ はKafで、Ta（ـتـ）とBa（ـب）が続きます。"
        },
        "IQ2-04": {
            "q": "語 قَالَ の中で、2拍伸ばす（マッド・タビーイー）音節はどれですか？",
            "opts": [
                "最後の音節（la）のみ",
                "両方の音節を短く読む",
                "両方の音節を長く読む",
                "最初の音節（qā）"
            ],
            "exp": "ファトハ付きQafの後の無音Alifがqāを2拍に伸ばし、laは1拍のままです。"
        },
        "IQ2-05": {
            "q": "هٰذَا や ذٰلِكَ のような語の縦型ファトハ記号は何拍伸ばして読みますか？",
            "opts": [
                "2拍（マッド・アリフと同等）",
                "短い1拍",
                "完全な5拍",
                "完全な6拍"
            ],
            "exp": "縦型ファトハは2拍のマッド・タビーイーの長音に相当します。"
        },
        "IQ2-06": {
            "q": "جَاهَدَ において、2拍の伸ばしを正しい位置に置いた発音はどれですか？",
            "opts": [
                "jahadā（語尾を長く）",
                "jāhada（語頭を長く）",
                "jahāda（語中を長く）",
                "jāhādā（語頭と語尾を長く）"
            ],
            "exp": "Jā（Alifで2拍）、ha（1拍）、da（1拍）。"
        },
        "IQ2-07": {
            "q": "連結語 جَعَلَ の真ん中の文字は何ですか？",
            "opts": [
                "Ha（ح）",
                "Mim（م）",
                "'Ain（ع）",
                "Ghain（غ）"
            ],
            "exp": "語中で連結すると、'Ainは閉じた三角形の輪（ـعـ）になります。"
        },
        "IQ2-08": {
            "q": "رَزَقَ の文字が連結されずに離れて書かれているのはなぜですか？",
            "opts": [
                "長音マッドの文字だから",
                "弾むカルカラの文字だから",
                "同化するイドガームの文字だから",
                "左へ連結しない文字だから"
            ],
            "exp": "RaとZaはどちらも左に続く文字へ接続できません。"
        },
        "IQ2-09": {
            "q": "これらの文字の正しい連結表記を示している選択肢はどれですか？",
            "exp": "ShadがAlifに続き、AlifがHaの前で切れ、HaがBaに繋がる -> صَاحَبَ。"
        },
        "IQ2-10": {
            "q": "كَانَ を発音する際に避けなければならないよくある読み間違いは何ですか？",
            "opts": [
                "kāを2拍保つこと",
                "語尾のnaを誤って伸ばしてしまうこと",
                "naを1拍ではっきり読むこと",
                "kāを軽く発音すること"
            ],
            "exp": "Alifマッド（2拍）があるのはkāだけで、語尾のnaは短いファトハのため1拍のままです。"
        },
        "IQ3-01": {
            "q": "この単語の正しい発音はどれですか？",
            "exp": "3音節すべて短い（各1拍）：sa-mi-‘a。"
        },
        "IQ3-02": {
            "q": "قِيلَ において、カスラの後の無音Ya（يْ）はどのような役割を果たしますか？",
            "opts": [
                "必須停止記号（ワクフ）",
                "「i」の母音を2拍に伸ばす（マッド）",
                "カルカラの跳ねを起こす",
                "次の子音を重ねる"
            ],
            "exp": "カスラに無音Yaが続くと2拍のマッド・タビーイー（ī）になります。"
        },
        "IQ3-03": {
            "q": "رُزِقَ のダンマ、カスラ、ファトハの順に一致する読み方はどれですか？",
            "exp": "ダンマ（ru）- カスラ（zi）- ファトハ（qa）。"
        },
        "IQ3-04": {
            "q": "يَقُولُ で2拍伸ばされる音節はどれですか？",
            "opts": [
                "ya",
                "lu",
                "すべての音節",
                "qū"
            ],
            "exp": "ダンマに無音Wawuが続くと音節qūが2拍に伸びます。"
        },
        "IQ3-05": {
            "q": "逆さまダンマ（ـٗ）と縦型カスラ（ـٖ）はどのくらい伸ばしますか？",
            "opts": [
                "2拍（マッド・シラ）",
                "短い1拍",
                "4拍",
                "6拍"
            ],
            "exp": "逆さまダンマと縦型カスラは2拍の長音を示します。"
        },
        "IQ3-06": {
            "q": "كَفَرُوا や عَمِلُوا のような複数動詞の語末でWawuの後に付く読まないAlifの役割は何ですか？",
            "opts": [
                "母音を4拍に伸ばす",
                "複数形の綴り記号（Alif Far'iyah、発音しない）",
                "語尾で短い「a」として発音する",
                "鼻音のハミングを示す"
            ],
            "exp": "Alif Far'iyahは読まず、rūとlūは2拍のままです。"
        },
        "IQ3-07": {
            "q": "نُوحِيهَا の中で連続する3つの2拍マッド文字を順番に並べるとどれですか？",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū（Wawu）- hī（Ya）- hā（Alif）。"
        },
        "IQ3-08": {
            "q": "カスラ（ ـِ ）とダンマ（ ـُ ）の母音はどのように発音しなければなりませんか？",
            "opts": [
                "カスラを「e」に、ダンマを「o」に傾ける",
                "どちらも鼻の中で弱める",
                "カスラは常に2拍保つ",
                "カスラは澄んだ「i」、ダンマは丸い「u」で純粋に発音する"
            ],
            "exp": "カスラは鮮明な「i」、ダンマは丸い「u」を保ち、「e」や「o」に傾かないようにします。"
        },
        "IQ3-09": {
            "q": "يُجَادِلُونَ の短音節と2拍音節を正確に保っているラテン文字転写はどれですか？",
            "exp": "Yu（1拍）、jā（2）、di（1）、lū（2）、na（1）。"
        },
        "IQ3-10": {
            "q": "2拍のマッド・ヤー長音を含む単語はどれですか？",
            "exp": "'AzhīminはZhaのカスラの後に無音Yaがあります。"
        },
        "IQ4-01": {
            "q": "これら3つの形におけるタンウィーン音の正確な順序はどれですか？",
            "exp": "ファトハタイン（-an）、カスラタイン（-in）、ダンマタイン（-un）。"
        },
        "IQ4-02": {
            "q": "スクーンが付いたときに弾む5つのカルカラ文字のみで構成されているグループはどれですか？",
            "exp": "5つのカルカラ文字はQuthbu Jadin（ق ط ب ج د）にまとめられています。"
        },
        "IQ4-03": {
            "q": "الْحَمْدُ と أَنْعَمْتَ において、スクーンのLam、Mim、Nunはどのように発音すべきですか？",
            "opts": [
                "カルカラの跳ねを付けて",
                "完全な2拍伸ばして",
                "跳ねずに歯切れよく止めて発音する",
                "発音せず落とす"
            ],
            "exp": "Lam、Mim、Nunのような非カルカラ子音が無音のときに決して跳ねさせないでください。"
        },
        "IQ4-04": {
            "q": "خَوْفٌ と بَيْتٌ が滑らかな柔らかい音（ハルフ・リーン）になるのはなぜですか？",
            "opts": [
                "ダンマの後のWawuまたはYaスクーン",
                "語末の重複したWawuまたはYa",
                "カスラの後のWawuまたはYaスクーン",
                "ファトハの後のWawuまたはYaスクーン"
            ],
            "exp": "ファトハの後に無音Wawuまたは無音Yaが続くと柔らかく滑ります（リーン）。"
        },
        "IQ4-05": {
            "q": "يَقْطَعُونَ と يَدْخُلُونَ では、語中のQafとDalスクーンにどの規則が適用されますか？",
            "opts": [
                "カルカラ・スグラー（語中の軽い跳ね）",
                "イズハール・ハルキー",
                "イドガーム・ビグンナ",
                "マッド・タビーイー"
            ],
            "exp": "語中でスクーンを持つカルカラ文字はカルカラ・スグラーです。"
        },
        "IQ4-06": {
            "q": "ここでNunスクーンが鼻音化せずはっきり読まれる（イズハール・ハルキー）のはなぜですか？",
            "opts": [
                "カルカラ文字の前にあるため",
                "喉の文字（ء / ع）に出会うため",
                "節の終わりにあるため",
                "タシュディードが付いているため"
            ],
            "exp": "イズハール・ハルキーの6つの喉文字は ء هـ ع ح غ خ です。"
        },
        "IQ4-07": {
            "q": "両方とも明瞭なイズハール・ハルキーの規則を適用している語句のペアはどれですか？",
            "exp": "喉文字'Ain（ع）とHa（ح）に出会うタンウィーンははっきりと発音されます。"
        },
        "IQ4-08": {
            "q": "この語句の正確なラテン文字読みはどれですか？",
            "exp": "Nunスクーンが喉文字Ghainに出会うため、「min」は鼻音化せず明瞭に発音されます。"
        },
        "IQ4-09": {
            "q": "مَسْجِدٌ でスクーンが付き、跳ねずに滑らかに流すべき文字はどれですか？",
            "opts": [
                "Sin（سْ）",
                "Jim（ج）",
                "Mim（م）",
                "Dal（دٌ）"
            ],
            "exp": "Mas-jidun：Sinを跳ねさせずに澄んだ歯擦音として柔らかく流します。"
        },
        "IQ4-10": {
            "q": "يَبْتَغُونَ でBaスクーンを軽く跳ねた後、Taに続く上に1つ点がある文字はどれですか？",
            "opts": [
                "'Ain（ع）",
                "Ghain（غ）",
                "Fa（ف）",
                "Kha（خ）"
            ],
            "exp": "Yab-ta-ghū-naは上に1つ点を持つGhain（غ）を使います。"
        },
        "IQ5-01": {
            "q": "節の終わり حَكِيمًا で停止（ワクフ）するとき、どのように発音しますか？",
            "opts": [
                "'alīman hakīmā（マッド・イワド2拍）",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "ファトハタインで停止すると「-an」が2拍の「-ā」音（マッド・イワド）に変わります。"
        },
        "IQ5-02": {
            "q": "語末で停止（ワクフ）するとき、رَحْمَةً と جَنَّةً はどのように響きますか？",
            "opts": [
                "rahmatā と jannatā",
                "rahmah と jannah（息のようなh）",
                "rahmat と jannat",
                "rahmatan と jannatan"
            ],
            "exp": "ター・マルブータ（ة）は停止するたびに静かなHa（ـهْ）に変わります。"
        },
        "IQ5-03": {
            "q": "2拍間の完全な鼻音グンナを保持する必要がある2つの重子音（グンナ・ムシャッダダ）はどれですか？",
            "opts": [
                "بّ と دّ",
                "لّ と رّ",
                "نّ と مّ",
                "سّ と شّ"
            ],
            "exp": "重複Nun（نّ）と重複Mim（مّ）は常に2拍の鼻音保持を伴います（例：إِنَّ、ثُمَّ）。"
        },
        "IQ5-04": {
            "q": "アリフ・ラーム・カマリーヤとアリフ・ラーム・シャムシーヤの違いを明確に示している語のペアはどれですか？",
            "opts": [
                "الشَّمْسُ と الرَّحْمٰنُ",
                "الْقَمَرُ と الْكِتَابُ",
                "النَّاسُ と الضَّالِّينَ",
                "الْقَمَرُ と الشَّمْسُ"
            ],
            "exp": "Al-qamaruはLamをはっきり発音し（カマリーヤ）、Asy-syamsuはLamをSyinに同化させます（シャムシーヤ）。"
        },
        "IQ5-05": {
            "q": "これらの例では、Nunスクーンが2拍の鼻音ハミングを伴って同化するのはどの規則によるものですか？",
            "opts": [
                "イドガーム・ビグンナ",
                "イドガーム・ビラグンナ",
                "イズハール・ハルキー",
                "カルカラ・クブラー"
            ],
            "exp": "ي ن م و に出会うNunスクーン／タンウィーンは2拍の鼻音化を伴って融合します（イドガーム・ビグンナ）。"
        },
        "IQ5-06": {
            "q": "これらのイドガーム・ビラグンナ語句の正確な読み方はどれですか？",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn（鼻音なし）",
                "2拍の鼻音を伴うMir-rabbihim",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Nunスクーン／タンウィーンが ل または ر に出会うときは、鼻音なしで完全に同化します。"
        },
        "IQ5-07": {
            "q": "ここでラファズ・アッラーのLamが軽く（タルキーク）読まれるのは、直前の母音が……だからです。",
            "opts": [
                "ファトハ",
                "ダンマ",
                "カスラ",
                "スクーン"
            ],
            "exp": "直前のカスラによりアッラーのLamが軽く／薄く（タルキーク）なります。"
        },
        "IQ5-08": {
            "q": "反対に、これらの例でラファズ・アッラーが重く（タフヒーム）読まれるのは、……の後に続くためです。",
            "opts": [
                "カスラまたはスクーン",
                "カスラタイン",
                "タンウィーンのみ",
                "ファトハまたはダンマ"
            ],
            "exp": "直前のファトハまたはダンマによりアッラーのLamが豊かで重く（タフヒーム）なります。"
        },
        "IQ5-09": {
            "q": "マッド・ラージムでタシュディード文字を押す前に母音を何拍伸ばしますか？",
            "opts": [
                "完全な6拍（マッド・ラージム）",
                "2拍",
                "3拍",
                "短い1拍"
            ],
            "exp": "1つの単語内でマッド文字の直後にタシュディードが続く場合は6拍保ちます。"
        },
        "IQ5-10": {
            "q": "イズハール・ムトラク（1単語内のNunスクーン＋Ya/Wawuをはっきり読む）の例外となる語はどれですか？",
            "exp": "イズハール・ムトラクの4語は Ad-dunyā、Bun-yān、Qin-wān、Shin-wān です。"
        },
        "IQ6-01": {
            "q": "Baの前のNunスクーンまたはタンウィーンを2拍の鼻音「m」に変える規則は何と呼ばれますか？",
            "opts": [
                "イクラ―ブ",
                "イズハール・ハルキー",
                "イドガーム・ビラグンナ",
                "カルカラ"
            ],
            "exp": "イクラ―ブはBaの前のNun/Tanwinを2拍のグンナを伴う軽いMim音に変えます。"
        },
        "IQ6-02": {
            "q": "Mimスクーンの後にWawuまたはFaが続く場合、どのように発音しますか？",
            "opts": [
                "イフファ・シャファウィー（鼻音化）",
                "イズハール・シャファウィー（唇ではっきり）",
                "イドガーム・ミーミー",
                "イクラ―ブ"
            ],
            "exp": "WawuまたはFaに出会うMimスクーンは、鼻音の遅れなく唇で特にはっきり調音しなければなりません。"
        },
        "IQ6-03": {
            "q": "qadīrの末尾で停止するとき、最後の文字Raはどのように発音しますか？",
            "opts": [
                "重く（タフヒーム）",
                "跳ねて（カルカラ）",
                "無音Yaの後なので軽く（タルキーク）",
                "2拍の鼻音ハミングで保持"
            ],
            "exp": "無音Yaの直後に続くRaで停止するとRaは薄く（タルキーク）なります。"
        },
        "IQ6-04": {
            "q": "スーラ冒頭の文字 طه と يس はそれぞれ何拍で朗誦されますか？",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "حي طهر の文字は各2拍（Thā、Hā、Yā = 各2拍）、Sīn（س）は6拍です。"
        },
        "IQ6-05": {
            "q": "ムスハフの停止記号 قلى（Al-Waqfu Aula）と صلى（Al-Washlu Aula）は何を意味しますか？",
            "opts": [
                "قلى = 停止を推奨；صلى = 継続を推奨",
                "قلى = 停止禁止；صلى = 停止必須",
                "両記号とも必須の停止を求める",
                "両記号とも停止を禁じる"
            ],
            "exp": "Qif / Al-Waqfu Aulaは停止が望ましく、Shil / Al-Washlu Aulaは止めずに続けることが望ましい印です。"
        },
        "IQ6-06": {
            "q": "動詞 ادْعُ と اهْدِنَا から朗誦を始める（イブティダー）とき、ハムザ・ワスルにはどの冒頭母音が付きますか？",
            "exp": "動詞の第3文字を確認します：ダンマなら「U」で始め、カスラ／ファトハなら「I」で始めます。"
        },
        "IQ6-07": {
            "q": "クルアーンにおけるサクタ記号（سكته）はどのように読みますか？",
            "opts": [
                "完全に止まって深く息を吸う",
                "鼻音を伴ってLamをRaに同化させる",
                "息を吸わずに約2拍静かに一時停止する",
                "直前の母音を6拍伸ばす"
            ],
            "exp": "サクタは息を切らずに続ける約2拍の明瞭な無音休止です。"
        },
        "IQ6-08": {
            "q": "ハフス伝承（‘an ‘Āshim）において、イマーラ・クブラー（rāをrēに傾ける）が現れる語はどれですか？",
            "exp": "フド章41節の مَجْرٰىهَا はイマーラにより「majrēhā」と読みます。"
        },
        "IQ6-09": {
            "q": "أَنَا のAlifの上に楕円形のシフル・ムスタティールがある場合、続けて読む（ワスル）ときはどう読みますか？",
            "opts": [
                "walā ana 'ābidun（anaを短く1拍）",
                "walā anā 'ābidun（anāを長く2拍）",
                "walā anā 'ābidun（anāを長く4拍）",
                "walā an 'ābidun（nun無音）"
            ],
            "exp": "シフル・ムスタティールは続けて読む（ワスル）際にAlifの長音を落とし、anaを1拍に保ちます。"
        },
        "IQ6-10": {
            "q": "イフラース章において、両節の末尾で停止するとき最後のDalに適用される規則はどれですか？",
            "opts": [
                "イドガーム・ビラグンナ",
                "カルカラ・クブラー（語末の強い跳ね）",
                "イフファ・ハキーキー",
                "マッド・イワド"
            ],
            "exp": "節末で停止してワクフによりスクーンになったカルカラ文字は、カルカラ・クブラーとなります。"
        }
    },
    "ko": {
        "IQ1-01": {
            "q": "다음 독립 글자 배열을 철자 이름을 풀지 않고 바로 읽으려면 어떻게 발음합니까?",
            "exp": "아래 점 1개 = Ba, 위 점 2개 = Ta, 위 점 3개 = Tsa."
        },
        "IQ1-02": {
            "q": "파트하 모음이 붙은 히자이야 글자 중 점이 없고 목 중앙에서 맑게(ha) 발음되는 글자는 무엇입니까?",
            "exp": "Ha(حَ)는 점이 없으며 목 중앙에서 맑게 소리 납니다."
        },
        "IQ1-03": {
            "q": "이 글자 묶음은 어떤 정확한 순서로 발음됩니까?",
            "exp": "Dal(점 없음), Dzal(1점), Ra(점 없음), Za(1점)."
        },
        "IQ1-04": {
            "q": "파트하 모음이 깊고 둥글게 울리는 굵은 소리(이스티알라) 그룹에 속하는 글자는 무엇입니까?",
            "exp": "Shad(صَ)는 굵고 힘차게 발음하는(sha/sho) 상승음 글자입니다."
        },
        "IQ1-05": {
            "q": "이 세 글자의 올바른 순서대로의 라틴어 읽기는 무엇입니까?",
            "exp": "오른쪽에서 왼쪽으로: Dhad(ضَ), Tha(طَ), Zha(ظَ)."
        },
        "IQ1-06": {
            "q": "이크로 1권에서 'Ain(عَ)과 Alif(اَ)의 발음상 주된 차이점은 무엇입니까?",
            "opts": [
                "'Ain은 2박자 길게 끈다",
                "'Ain은 목구멍 중앙에서 또렷이 눌러 발음한다",
                "'Ain은 코로 콧소리를 낸다",
                "두 글자의 조음 위치가 완전히 같다"
            ],
            "exp": "'Ain의 마흐라지는 Alif와 달리 목구멍 중앙에서 분명히 조음됩니다."
        },
        "IQ1-07": {
            "q": "기본 모양이 같고 위의 점 1개(fa)와 위의 점 2개(qa)로 구별되는 쌍은 어느 것입니까?",
            "exp": "Fa(فَ)는 위에 점 1개, Qaf(قَ)는 위에 점 2개가 있습니다."
        },
        "IQ1-08": {
            "q": "이 세 글자의 정확한 발음 순서는 무엇입니까?",
            "exp": "Syin(점 3개), Shad(굵은 소리, 점 없음), Dhad(굵은 소리, 점 1개)."
        },
        "IQ1-09": {
            "q": "글자 Ha(هَـ)의 마흐라지(조음점)는 어디에서 나옵니까?",
            "opts": [
                "목구멍 가장 깊은 아래(가슴 울림)",
                "혀끝이 윗니에 닿는 곳",
                "두 입술을 단단히 다무는 곳",
                "콧소리가 울리는 비강"
            ],
            "exp": "큰 Ha(هَـ)는 목구멍 가장 깊은 뿌리 부분에서 나옵니다."
        },
        "IQ1-10": {
            "q": "이크로 1권의 모든 페이지에서 각 단일 파트하 글자는 몇 박자로 읽어야 합니까?",
            "opts": [
                "긴 2박자",
                "짧고 또렷한 1박자",
                "흔드는 4박자",
                "완전한 6박자"
            ],
            "exp": "이크로 1권의 모든 짧은 파트하 글자는 1박자로 간결하게 읽습니다."
        },
        "IQ2-01": {
            "q": "이 세 글자 연결 단어의 정확한 읽기는 무엇입니까?",
            "exp": "Nun(위 1점), Ba(아래 1점), Ta(위 2점) -> nabata."
        },
        "IQ2-02": {
            "q": "다음 글자와 왼쪽으로 연결될 수 없는 6개의 히자이야 글자 그룹은 어느 것입니까?",
            "exp": "Alif, Dal, Dzal, Ra, Za, Wawu는 오른쪽에서만 연결되며 왼쪽으로는 절대 이어지지 않습니다."
        },
        "IQ2-03": {
            "q": "연결 단어 كَتَبَ를 이루는 세 개의 독립 글자는 무엇입니까?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "어두 형태 كـ는 Kaf이며, 이어서 Ta(ـتـ)와 Ba(ـب)가 옵니다."
        },
        "IQ2-04": {
            "q": "단어 قَالَ에서 2박자(마드 타비이)로 길게 읽는 음절은 어느 것입니까?",
            "opts": [
                "마지막 음절(la)만",
                "두 음절 모두 짧게 읽음",
                "두 음절 모두 길게 읽음",
                "첫 음절(qā)"
            ],
            "exp": "파트하가 붙은 Qaf 뒤의 무음 Alif가 qā를 2박자로 늘리고 la는 1박자를 유지합니다."
        },
        "IQ2-05": {
            "q": "هٰذَا와 ذٰلِكَ 같은 단어에서 세로로 선 파트하 기호는 몇 박자 동안 길게 읽습니까?",
            "opts": [
                "2박자(마드 알리프와 동일)",
                "짧은 1박자",
                "완전한 5박자",
                "완전한 6박자"
            ],
            "exp": "세로 파트하는 2박자 마드 타비이 장음과 같습니다."
        },
        "IQ2-06": {
            "q": "جَاهَدَ에서 2박자 장음 위치를 올바르게 발음한 것은 어느 것입니까?",
            "opts": [
                "jahadā(끝을 길게)",
                "jāhada(앞을 길게)",
                "jahāda(가운데를 길게)",
                "jāhādā(앞과 끝을 길게)"
            ],
            "exp": "Jā(Alif로 2박자), ha(1박자), da(1박자)."
        },
        "IQ2-07": {
            "q": "연결 단어 جَعَلَ의 가운데 글자는 무엇입니까?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "'Ain은 단어 중간에서 연결될 때 닫힌 삼각형 고리(ـعـ) 형태가 됩니다."
        },
        "IQ2-08": {
            "q": "رَزَقَ의 글자들이 서로 연결되지 않고 떨어져 쓰이는 이유는 무엇입니까?",
            "opts": [
                "장음 마드 글자라서",
                "튕기는 칼칼라 글자라서",
                "융합되는 이드가암 글자라서",
                "왼쪽으로 연결되지 않는 글자라서"
            ],
            "exp": "Ra와 Za 모두 왼쪽 뒤따르는 글자에 연결될 수 없습니다."
        },
        "IQ2-09": {
            "q": "이 글자들의 올바른 연결 표기를 보여 주는 보기는 어느 것입니까?",
            "exp": "Shad가 Alif와 이어지고 Alif가 Ha 앞에서 끊기며 Ha가 Ba와 이어짐 -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "كَانَ를 발음할 때 반드시 피해야 할 흔한 읽기 실수는 무엇입니까?",
            "opts": [
                "kā를 2박자 유지하는 것",
                "마지막 na까지 실수로 길게 늘려 읽는 것",
                "na를 1박자로 또렷이 읽는 것",
                "kā를 가볍게 발음하는 것"
            ],
            "exp": "Alif 마드(2박자)는 kā에만 있으며, 마지막 na는 짧은 파트하이므로 1박자를 유지합니다."
        },
        "IQ3-01": {
            "q": "이 단어의 정확한 발음은 무엇입니까?",
            "exp": "세 음절 모두 짧습니다(각 1박자): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "قِيلَ에서 카스라 뒤의 무음 Ya(يْ)는 어떤 역할을 합니까?",
            "opts": [
                "필수 정지 표시(와크프)",
                "'i' 모음을 2박자로 늘림(마드)",
                "칼칼라 반향 유발",
                "뒤따르는 자음을 겹침"
            ],
            "exp": "카스라 뒤에 무음 Ya가 오면 2박자 마드 타비이('ī')가 됩니다."
        },
        "IQ3-03": {
            "q": "رُزِقَ의 담마, 카스라, 파트하 순서와 일치하는 읽기는 어느 것입니까?",
            "exp": "담마(ru) - 카스라(zi) - 파트하(qa)."
        },
        "IQ3-04": {
            "q": "يَقُولُ에서 2박자 동안 끌어야 하는 음절은 어느 것입니까?",
            "opts": [
                "ya",
                "lu",
                "모든 음절",
                "qū"
            ],
            "exp": "담마와 무음 Wawu가 결합해 음절 qū를 2박자로 늘립니다."
        },
        "IQ3-05": {
            "q": "뒤집힌 담마(ـٗ)와 세로 카스라(ـٖ)는 몇 박자 길게 읽습니까?",
            "opts": [
                "2박자(마드 실라)",
                "짧은 1박자",
                "4박자",
                "6박자"
            ],
            "exp": "뒤집힌 담마와 세로 카스라는 2박자 장음을 나타냅니다."
        },
        "IQ3-06": {
            "q": "كَفَرُوا와 عَمِلُوا 같은 복수 동사 끝의 Wawu 뒤에 붙는 묵음 Alif의 기능은 무엇입니까?",
            "opts": [
                "모음을 4박자로 연장",
                "복수형 철자 표시(Alif Far'iyah, 묵음)",
                "끝에서 짧은 'a'로 발음",
                "비음 콧소리 표시"
            ],
            "exp": "Alif Far'iyah는 발음하지 않으며 rū와 lū는 2박자를 유지합니다."
        },
        "IQ3-07": {
            "q": "نُوحِيهَا에서 순서대로 연속해 나오는 세 개의 2박자 마드 글자는 무엇입니까?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū(Wawu) - hī(Ya) - hā(Alif)."
        },
        "IQ3-08": {
            "q": "카스라( ـِ )와 담마( ـُ ) 모음은 어떻게 발음해야 합니까?",
            "opts": [
                "카스라는 'e'로, 담마는 'o'로 기울여서",
                "둘 다 코 안에서 약화시켜서",
                "카스라는 항상 2박자 유지",
                "카스라는 맑고 또렷한 'i', 담마는 둥근 'u'로 순수하게"
            ],
            "exp": "'e'나 'o'로 치우치지 않도록 카스라는 선명한 'i', 담마는 둥근 'u'로 유지합니다."
        },
        "IQ3-09": {
            "q": "يُجَادِلُونَ의 짧은 음절과 2박자 음절을 정확히 살린 라틴어 표기는 무엇입니까?",
            "exp": "Yu(1박자), jā(2), di(1), lū(2), na(1)."
        },
        "IQ3-10": {
            "q": "2박자 마드 야(Mad Ya) 장음이 포함된 단어는 어느 것입니까?",
            "exp": "'Azhīmin에는 Zha의 카스라 뒤에 무음 Ya가 있습니다."
        },
        "IQ4-01": {
            "q": "이 세 가지 형태에서 탄윈 소리의 정확한 순서는 무엇입니까?",
            "exp": "파트하타인(-an), 카스라타인(-in), 담마타인(-un)."
        },
        "IQ4-02": {
            "q": "수쿤이 붙었을 때 튕기는 5개의 칼칼라 글자로만 구성된 그룹은 어느 것입니까?",
            "exp": "5개의 칼칼라 글자는 Quthbu Jadin(ق ط ب ج د)에 모여 있습니다."
        },
        "IQ4-03": {
            "q": "الْحَمْدُ와 أَنْعَمْتَ에서 수쿤이 붙은 Lam, Mim, Nun은 어떻게 발음해야 합니까?",
            "opts": [
                "칼칼라 반향을 넣어",
                "온전한 2박자 유지",
                "튕김 없이 깔끔하게 멈추어 발음",
                "소리 없이 생략"
            ],
            "exp": "Lam, Mim, Nun과 같은 비칼칼라 자음은 정지 시 절대 튕기지 마세요."
        },
        "IQ4-04": {
            "q": "خَوْفٌ와 بَيْتٌ에서 부드럽게 미끄러지는 소리(하르프 린)가 나는 이유는 무엇입니까?",
            "opts": [
                "담마 뒤의 Wawu 또는 Ya 수쿤",
                "끝에 겹친 Wawu 또는 Ya",
                "카스라 뒤의 Wawu 또는 Ya 수쿤",
                "파트하 뒤의 Wawu 또는 Ya 수쿤"
            ],
            "exp": "파트하 뒤에 무음 Wawu 또는 무음 Ya가 오면 부드럽게 미끄러집니다(린)."
        },
        "IQ4-05": {
            "q": "يَقْطَعُونَ와 يَدْخُلُونَ에서 단어 중간의 Qaf와 Dal 수쿤에는 어떤 규칙이 적용됩니까?",
            "opts": [
                "칼칼라 수그라(단어 중간의 가벼운 튕김)",
                "이즈하르 할키",
                "이드가암 비군나",
                "마드 타비이"
            ],
            "exp": "단어 중간에서 수쿤을 가진 칼칼라 글자는 칼칼라 수그라입니다."
        },
        "IQ4-06": {
            "q": "여기서 Nun 수쿤이 콧소리 없이 분명히 읽히는(이즈하르 할키) 이유는 무엇입니까?",
            "opts": [
                "칼칼라 글자 앞에 오기 때문에",
                "목구멍 글자(ء / ع)를 만나기 때문에",
                "구절 끝에 있기 때문에",
                "타쉬디드가 붙어 있기 때문에"
            ],
            "exp": "이즈하르 할키의 6개 목구멍 글자는 ء هـ ع ح غ خ 입니다."
        },
        "IQ4-07": {
            "q": "두 구절 모두 명료한 이즈하르 할키 규칙을 적용한 쌍은 어느 것입니까?",
            "exp": "목구멍 글자 'Ain(ع)과 Ha(ح)를 만나는 탄윈은 또렷하게 발음됩니다."
        },
        "IQ4-08": {
            "q": "이 구절의 정확한 라틴어 읽기는 무엇입니까?",
            "exp": "Nun 수쿤이 목구멍 글자 Ghain을 만나므로 'min'을 콧소리 없이 분명히 발음합니다."
        },
        "IQ4-09": {
            "q": "مَسْجِدٌ에서 수쿤을 가지며 튕김 없이 맑게 흘려야 하는 글자는 무엇입니까?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: Sin을 튕기지 않고 맑은 마찰음으로 부드럽게 흘립니다."
        },
        "IQ4-10": {
            "q": "يَبْتَغُونَ에서 Ba 수쿤을 가볍게 튕긴 후 Ta 뒤에 오는 위에 점이 하나 있는 글자는 무엇입니까?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na는 위에 점 1개가 있는 Ghain(غ)을 사용합니다."
        },
        "IQ5-01": {
            "q": "구절 끝 حَكِيمًا에서 멈출 때(와크프) 어떻게 발음합니까?",
            "opts": [
                "'alīman hakīmā (마드 이와드 2박자)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "파트하타인에서 멈추면 '-an'이 2박자 '-ā' 소리(마드 이와드)로 바뀝니다."
        },
        "IQ5-02": {
            "q": "끝에서 멈출 때(와크프) رَحْمَةً와 جَنَّةً는 어떤 소리가 납니까?",
            "opts": [
                "rahmatā와 jannatā",
                "rahmah와 jannah (숨소리 h)",
                "rahmat와 jannat",
                "rahmatan와 jannatan"
            ],
            "exp": "타 마르부타(ة)는 멈출 때마다 조용한 Ha(ـهْ)로 변합니다."
        },
        "IQ5-03": {
            "q": "2박자 동안 완전한 비음 군나를 유지해야 하는 두 겹자음(군나 무샤다다)은 무엇입니까?",
            "opts": [
                "بّ 와 دّ",
                "لّ 와 رّ",
                "نّ 와 مّ",
                "سّ 와 شّ"
            ],
            "exp": "겹친 Nun(نّ)과 겹친 Mim(مّ)은 항상 2박자 비음 유지를 수반합니다(예: إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "알리프 람 카마리야와 알리프 람 샴시야의 차이를 분명히 보여주는 단어 쌍은 어느 것입니까?",
            "opts": [
                "الشَّمْسُ 와 الرَّحْمٰنُ",
                "الْقَمَرُ 와 الْكِتَابُ",
                "النَّاسُ 와 الضَّالِّينَ",
                "الْقَمَرُ 와 الشَّمْسُ"
            ],
            "exp": "Al-qamaru는 Lam을 또렷이 발음하고(카마리야), Asy-syamsu는 Lam을 Syin에 동화시킵니다(샴시야)."
        },
        "IQ5-05": {
            "q": "이 예들에서 Nun 수쿤이 2박자 콧소리와 함께 합쳐지는 것은 어떤 규칙 때문입니까?",
            "opts": [
                "이드가암 비군나",
                "이드가암 빌라군나",
                "이즈하르 할키",
                "칼칼라 쿠브라"
            ],
            "exp": "ي ن م و 를 만나는 Nun 수쿤/탄윈은 2박자 비음화와 함께 합쳐집니다(이드가암 비군나)."
        },
        "IQ5-06": {
            "q": "이 이드가암 빌라군나 구절들의 정확한 읽기는 무엇입니까?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (콧소리 없음)",
                "2박자 콧소리를 포함한 Mir-rabbihim",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Nun 수쿤/탄윈이 ل 또는 ر 을 만나면 콧소리 없이 완전히 합쳐집니다."
        },
        "IQ5-07": {
            "q": "여기서 라파즈 알라의 Lam이 가볍게(타르키크) 읽히는 이유는 앞선 모음이 ……이기 때문입니다.",
            "opts": [
                "파트하",
                "담마",
                "카스라",
                "수쿤"
            ],
            "exp": "앞선 카스라는 알라의 Lam을 가볍고 얇게(타르키크) 만듭니다."
        },
        "IQ5-08": {
            "q": "반대로 이 예들에서 라파즈 알라가 굵게(타프힘) 읽히는 이유는 …… 뒤에 오기 때문입니다.",
            "opts": [
                "카스라 또는 수쿤",
                "카스라타인",
                "탄윈만 해당",
                "파트하 또는 담마"
            ],
            "exp": "앞선 파트하 또는 담마는 알라의 Lam을 풍성하고 굵게(타프힘) 만듭니다."
        },
        "IQ5-09": {
            "q": "마드 라짐에서 타쉬디드 자음을 누르기 전 모음을 몇 박자 늘립니까?",
            "opts": [
                "완전한 6박자 (마드 라짐)",
                "2박자",
                "3박자",
                "짧은 1박자"
            ],
            "exp": "한 단어 안에서 마드 글자 바로 뒤에 타쉬디드가 오면 6박자를 유지합니다."
        },
        "IQ5-10": {
            "q": "이즈하르 무틀라크(한 단어 안에서 Nun 수쿤 + Ya/Wawu를 또렷이 읽는 예외)에 해당하는 단어는 어느 것입니까?",
            "exp": "이즈하르 무틀라크의 네 단어는 Ad-dunyā, Bun-yān, Qin-wān, Shin-wān입니다."
        },
        "IQ6-01": {
            "q": "Ba 앞의 Nun 수쿤이나 탄윈을 2박자 비음 'm' 소리로 바꾸는 규칙을 무엇이라 합니까?",
            "opts": [
                "이클라브",
                "이즈하르 할키",
                "이드가암 빌라군나",
                "칼칼라"
            ],
            "exp": "이클라브는 Ba 앞의 Nun/탄윈을 2박자 군나를 동반한 가벼운 Mim 소리로 바꿉니다."
        },
        "IQ6-02": {
            "q": "Mim 수쿤 뒤에 Wawu 또는 Fa가 올 때 어떻게 발음합니까?",
            "opts": [
                "이흐파 샤파위 (비음화)",
                "이즈하르 샤파위 (입술에서 또렷이)",
                "이드가암 미미",
                "이클라브"
            ],
            "exp": "Wawu나 Fa를 만나는 Mim 수쿤은 비음 지연 없이 입술에서 특히 분명하게 조음해야 합니다."
        },
        "IQ6-03": {
            "q": "qadīr의 끝에서 멈출 때 마지막 글자 Ra는 어떻게 발음합니까?",
            "opts": [
                "굵게 (타프힘)",
                "튕겨서 (칼칼라)",
                "무음 Ya 뒤이므로 가볍게 (타르키크)",
                "2박자 콧소리로 유지"
            ],
            "exp": "무음 Ya 바로 뒤의 Ra에서 멈추면 Ra가 얇게(타르키크) 됩니다."
        },
        "IQ6-04": {
            "q": "수라 시작 글자 طه 와 يس 는 각각 몇 박자로 낭송됩니까?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "حي طهر 의 글자는 각 2박자(Thā, Hā, Yā = 각 2박자)이며, Sīn(س)은 6박자입니다."
        },
        "IQ6-05": {
            "q": "무스하프 정지 기호 قلى (Al-Waqfu Aula)와 صلى (Al-Washlu Aula)는 무엇을 의미합니까?",
            "opts": [
                "قلى = 멈추는 것이 권장됨; صلى = 이어 읽는 것이 권장됨",
                "قلى = 정지 금지; صلى = 필수 정지",
                "두 기호 모두 필수 정지를 요구함",
                "두 기호 모두 정지를 금지함"
            ],
            "exp": "Qif / Al-Waqfu Aula는 정지를 권장하고, Shil / Al-Washlu Aula는 멈추지 않고 이어 읽기를 권장합니다."
        },
        "IQ6-06": {
            "q": "동사 ادْعُ 와 اهْدِنَا 에서 낭송을 시작할 때(이브티다), 함자 와슬에 어떤 시작 모음이 적용됩니까?",
            "exp": "동사의 세 번째 글자를 확인하세요: 담마면 'U'로, 카스라/파트하면 'I'로 시작합니다."
        },
        "IQ6-07": {
            "q": "쿠란에서 사크타 기호(سكته)는 어떻게 읽습니까?",
            "opts": [
                "완전히 멈추고 깊게 숨을 쉰다",
                "콧소리와 함께 Lam을 Ra에 합친다",
                "숨을 쉬지 않고 약 2박자 조용히 멈춘다",
                "앞선 모음을 6박자 길게 끈다"
            ],
            "exp": "사크타는 계속 읽기 전 호흡을 끊지 않고 약 2박자 동안 또렷하게 침묵하는 휴지입니다."
        },
        "IQ6-08": {
            "q": "하프스 전승(‘an ‘Ashim)에서 이말라 쿠브라(rā를 rē로 기울임)가 나타나는 단어는 무엇입니까?",
            "exp": "후드 장 41절에서 مَجْرٰىهَا 는 이말라로 'majrēhā'라 읽습니다."
        },
        "IQ6-09": {
            "q": "أَنَا 의 Alif 위에 타원형 시프르 무스타틸이 있을 때 이어 읽으면(와살) 어떻게 발음합니까?",
            "opts": [
                "walā ana 'ābidun (짧은 ana, 1박자)",
                "walā anā 'ābidun (긴 anā, 2박자)",
                "walā anā 'ābidun (긴 anā, 4박자)",
                "walā an 'ābidun (무음 nun)"
            ],
            "exp": "시프르 무스타틸은 이어 읽을 때(와살) Alif 장음을 생략하여 ana를 1박자로 유지합니다."
        },
        "IQ6-10": {
            "q": "알-이클라스 장에서 두 구절 끝에서 멈출 때 마지막 글자 Dal에 적용되는 규칙은 무엇입니까?",
            "opts": [
                "이드가암 빌라군나",
                "칼칼라 쿠브라 (어말의 강한 튕김)",
                "이흐파 하키키",
                "마드 이와드"
            ],
            "exp": "절 끝에서 멈추어(와크프) 수쿤이 된 칼칼라 글자는 칼칼라 쿠브라가 됩니다."
        }
    },
    "ku": {
        "IQ1-01": {
            "q": "Hûn çawa van tîpên serbixwe yên li pey hev bêyî ku navên wan bixwînin rasterast dixwînin?",
            "exp": "1 xala jêr = Ba, 2 xalên jor = Ta, 3 xalên jor = Tsa."
        },
        "IQ1-02": {
            "q": "Kîjan tîpa Hîcayî ya bi Fethe bê xal e û ji nîvê qirikê bi paqijî tê bilêvkirin (ha)?",
            "exp": "Tîpa Ha (حَ) bê xal e û ji nîvê qirikê bi zelalî derdikeve."
        },
        "IQ1-03": {
            "q": "Ev koma tîpan bi çi rêza rast tê bilêvkirin?",
            "exp": "Dal (bê xal), Dzal (1 xal), Ra (bê xal), Za (1 xal)."
        },
        "IQ1-04": {
            "q": "Kîjan tîpa li jêr girêdayî koma qelew (Isti‘la) ye ku dengdêra wê ya Fethe kûr û gilover dibe?",
            "exp": "Shad (صَ) tîpeke bilind û qelew e ku bi hêz tê xwendin (sha/sho)."
        },
        "IQ1-05": {
            "q": "Xwendina Latînî ya rast bi rêzê ji bo van sê tîpan çi ye?",
            "exp": "Ji rastê ber bi çepê: Dhad (ضَ), Tha (طَ), û Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Cudahiya sereke di navbera bilêvkirina 'Ain (عَ) û Alif (اَ) di Iqro Cilda 1 de çi ye?",
            "opts": [
                "'Ain 2 lêdan tê dirêjkirin",
                "'Ain bi zelalî di nîvê qirikê de tê pêlkirin",
                "'Ain bi xunne ji pozê tê xwendin",
                "Her du xwedî heman cihê derketinê ne"
            ],
            "exp": "Mexreca 'Ain berevajî Alif bi zelalî ji nîvê qirikê derdikeve."
        },
        "IQ1-07": {
            "q": "Kîjan cot xwedî heman şiklê bingehîn in û bi 1 xala jor (fa) li hember 2 xalên jor (qa) tên cudakirin?",
            "exp": "Fa (فَ) 1 xal li jor heye, lê Qaf (قَ) 2 xal li jor heye."
        },
        "IQ1-08": {
            "q": "Rêza dengên rast ji bo van sê tîpan çi ye?",
            "exp": "Syin (3 xal), Shad (qelew, bê xal), Dhad (qelew, 1 xal)."
        },
        "IQ1-09": {
            "q": "Mexreca tîpa Ha (هَـ) ji ku derdikeve?",
            "opts": [
                "Bingeha qirikê (dengvedana kûr a sîngê)",
                "Serê zimanê ku digihîje diranên jorîn",
                "Girtina her du lêvan bi zexmî",
                "Valahiya pozê bi dengê xunne"
            ],
            "exp": "Ha ya mezin (هَـ) ji beşa herî kûr a bingeha qirikê derdikeve."
        },
        "IQ1-10": {
            "q": "Divê her tîpeke Fethe ya tekane li ser hemû rûpelên Iqro Cilda 1 bi çend lêdanan bê xwendin?",
            "opts": [
                "2 lêdanên dirêj",
                "1 lêdana kurt û zelal",
                "4 lêdanên hejandî",
                "6 lêdanên temam"
            ],
            "exp": "Hemû tîpên Fethe yên kurt di Iqro 1 de divê bi kurteyî di 1 lêdanê de bên xwendin."
        },
        "IQ2-01": {
            "q": "Xwendina rast ji bo vê peyva girêdayî ya sê-tîpî çi ye?",
            "exp": "Nun (1 xal jor), Ba (1 xal jêr), Ta (2 xal jor) -> nabata."
        },
        "IQ2-02": {
            "q": "Kîjan kom 6 tîpên Hîcayî yên ku NIKARIN bi tîpa dû xwe re ber bi çepê bên girêdan rêz dike?",
            "exp": "Alif, Dal, Dzal, Ra, Za û Wawu tenê ji rastê tên girêdan û qet ber bi çepê ve nayên girêdan."
        },
        "IQ2-03": {
            "q": "Kîjan sê tîpên serbixwe peyva girêdayî كَتَبَ pêk tînin?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Şiklê destpêkê كـ Kaf e, dû re Ta (ـتـ) û Ba (ـب) tê."
        },
        "IQ2-04": {
            "q": "Di peyva قَالَ de, kîjan kite 2 lêdan tê dirêjkirin (Mad Thabi‘i)?",
            "opts": [
                "Tenê kiteya dawîn (la)",
                "Her du kite kurt tên xwendin",
                "Her du kite dirêj tên xwendin",
                "Kiteya destpêkê (qā)"
            ],
            "exp": "Alif a bêdeng piştî Qaf a bi Fethe qā dike 2 lêdan lê la 1 lêdan dimîne."
        },
        "IQ2-05": {
            "q": "Nîşana Fethe ya rawestayî li ser peyvên wek هٰذَا û ذٰلِكَ çend lêdan tê xwendin?",
            "opts": [
                "2 lêdan (wekheva Mad Alif)",
                "1 lêdana kurt",
                "5 lêdanên temam",
                "6 lêdanên temam"
            ],
            "exp": "Fetheya rawestayî wek dirêjkirina Mad Thabi'i ya 2 lêdanan e."
        },
        "IQ2-06": {
            "q": "Kîjan bilêvkirin dirêjkirina 2 lêdanan di جَاهَدَ de rast bi cih dike?",
            "opts": [
                "jahadā (li dawiyê dirêj)",
                "jāhada (li destpêkê dirêj)",
                "jahāda (li navîn dirêj)",
                "jāhādā (li destpêk û dawiyê dirêj)"
            ],
            "exp": "Jā (2 lêdan bi Alif), ha (1 lêdan), da (1 lêdan)."
        },
        "IQ2-07": {
            "q": "Tîpa navîn di nav peyva girêdayî جَعَلَ de çi ye?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Dema di navîn de tê girêdan, 'Ain dibe xelekeke sêgoşe ya girtî (ـعـ)."
        },
        "IQ2-08": {
            "q": "Çima tîpên di رَزَقَ de li şûna girêdayî ji hev cuda tên nivîsandin?",
            "opts": [
                "Tîpên dirêjker ên Mad",
                "Tîpên vegerok ên Qalqalah",
                "Tîpên tevlihevker ên Idgham",
                "Tîpên ku ber bi çepê nayên girêdan"
            ],
            "exp": "Hem Ra û hem Za nikarin bi tîpa li çepê dû xwe ve bên girêdan."
        },
        "IQ2-09": {
            "q": "Kîjan bijarde nivîsandina girêdayî ya rast ji bo van tîpan nîşan dide?",
            "exp": "Shad bi Alif ve tê girêdan, Alif berî Ha qut dibe û Ha bi Ba ve tê girêdan -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Kîjan şaşiya xwendinê ya hevpar divê dema bilêvkirina كَانَ bê dûrxistin?",
            "opts": [
                "Girtina kā ji bo 2 lêdanan",
                "Bi xeletî dirêjkirina na ya dawîn",
                "Xwendina na bi zelalî di 1 lêdanê de",
                "Bilêvkirina kā bi sivikî"
            ],
            "exp": "Tenê kā Alif Mad heye (2 lêdan); na ya dawîn Fetheya kurt e û 1 lêdan dimîne."
        },
        "IQ3-01": {
            "q": "Bilêvkirina rast a vê peyvê çi ye?",
            "exp": "Her sê kite kurt in (her yek 1 lêdan): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Di قِيلَ de, tîpa Ya ya bêdeng (يْ) piştî Kesre çi rolê dilîze?",
            "opts": [
                "Nîşana rawestana mecbûrî (Waqaf)",
                "Dengdêra 'i' dike 2 lêdan (Mad)",
                "Vegeroka Qalqalah çêdike",
                "Tîpa bêdeng a dû xwe duqat dike"
            ],
            "exp": "Kesre û Ya ya bêdeng Mad Thabi'i ya 2 lêdanan ('ī') çêdikin."
        },
        "IQ3-03": {
            "q": "Kîjan xwendin li gorî rêza Damme, Kesre û Fethe di رُزِقَ de ye?",
            "exp": "Damme (ru) - Kesre (zi) - Fethe (qa)."
        },
        "IQ3-04": {
            "q": "Di يَقُولُ de, kîjan kite ji bo 2 lêdanan tê girtin?",
            "opts": [
                "ya",
                "lu",
                "Hemû kite",
                "qū"
            ],
            "exp": "Damme û Wawu ya bêdeng kiteya qū dikin 2 lêdan."
        },
        "IQ3-05": {
            "q": "Damme ya berovajî (ـٗ) û Kesre ya rawestayî (ـٖ) çend lêdan tên dirêjkirin?",
            "opts": [
                "2 lêdan (Mad Shilah)",
                "1 lêdana kurt",
                "4 lêdan",
                "6 lêdan"
            ],
            "exp": "Damme ya berovajî û Kesre ya rawestayî dirêjkirina 2 lêdanan nîşan didin."
        },
        "IQ3-06": {
            "q": "Erka Alif a bêdeng a dawiyê piştî Wawu di lêkerên pirjimar wek كَفَرُوا û عَمِلُوا de çi ye?",
            "opts": [
                "Dengdêrê dike 4 lêdan",
                "Nîşana nivîsa pirjimar (Alif Far'iyah, nayê xwendin)",
                "Li dawiyê wek 'a' ya kurt tê bilêvkirin",
                "Xunneya pozê nîşan dide"
            ],
            "exp": "Alif Far'iyah nayê xwendin; rū û lū 2 lêdan dimînin."
        },
        "IQ3-07": {
            "q": "Di نُوحِيهَا de, sê tîpên Mad ên 2-lêdanî yên li pey hev bi rêzê kîjan in?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Dengdêrên Kesre ( ـِ ) û Damme ( ـُ ) çawa divê bên bilêvkirin?",
            "opts": [
                "Kesre ber bi 'e', Damme ber bi 'o' ve xwar",
                "Her du di nav pozê de nermkirî",
                "Kesre her tim 2 lêdan bê girtin",
                "Ji bo Kesre 'i' ya zelal û ji bo Damme 'u' ya gilover"
            ],
            "exp": "Kesre zelal 'i' û Damme gilover 'u' bihêlin bêyî ku ber bi 'e' an 'o' bişemite."
        },
        "IQ3-09": {
            "q": "Kîjan transkripsiyona Latînî kiteyên kurt û 2-lêdanî yên يُجَادِلُونَ rast diparêze?",
            "exp": "Yu (1 lêdan), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Kîjan peyv dirêjkirina Mad Ya ya 2 lêdanan dihewîne?",
            "exp": "'Azhīmin piştî Kesre ya li ser Zha Ya ya bêdeng heye."
        },
        "IQ4-01": {
            "q": "Rêza rast a dengên Tanwîn di van sê şêweyan de çi ye?",
            "exp": "Fethateyn (-an), Kesrateyn (-in), Dammateyn (-un)."
        },
        "IQ4-02": {
            "q": "Kîjan kom tenê ji pênc tîpên Qalqalah (dengê vegerok) pêk tê dema Sukûn digirin?",
            "exp": "Pênc tîpên Qalqalah di Quthbu Jadin (ق ط ب ج د) de kom bûne."
        },
        "IQ4-03": {
            "q": "Divê tîpên Sukûn ên Lam, Mim û Nun di الْحَمْدُ û أَنْعَمْتَ de çawa bên bilêvkirin?",
            "opts": [
                "Bi vegeroka Qalqalah",
                "2 lêdanên temam bê girtin",
                "Bêyî ti vegerok bi zelalî rawestin",
                "Bi bêdengî bên avêtin"
            ],
            "exp": "Qet tîpên ne-Qalqalah wek Lam, Mim an Nun dema bêdeng in venegerînin."
        },
        "IQ4-04": {
            "q": "Çima خَوْفٌ û بَيْتٌ dengekî şemitoka nerm (Harf Lin) çêdikin?",
            "opts": [
                "Wawu an Ya Sukûn piştî Damme",
                "Wawu an Ya ya duqat li dawiyê",
                "Wawu an Ya Sukûn piştî Kesre",
                "Wawu an Ya Sukûn piştî Fethe"
            ],
            "exp": "Fethe piştî Wawu ya bêdeng an Ya ya bêdeng bi nermî diherike (Lin)."
        },
        "IQ4-05": {
            "q": "Di يَقْطَعُونَ û يَدْخُلُونَ de, kîjan rêzik li ser Qaf û Dal Sukûn di nîvê peyvê de derbas dibe?",
            "opts": [
                "Qalqalah Sughra (vegeroka sivik a nîvê peyvê)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Tîpeke Qalqalah ku di nîvê peyvê de Sukûn hildigire Qalqalah Sughra ye."
        },
        "IQ4-06": {
            "q": "Çima Nun Sukûn li vir bi zelalî bêyî xunneya pozê (Izhar Halqi) tê xwendin?",
            "opts": [
                "Berî tîpeke Qalqalah tê",
                "Ew digihîje tîpên qirikê (ء / ع)",
                "Li dawiya ayetê ye",
                "Şedde hildigire"
            ],
            "exp": "6 tîpên qirikê yên Izhar Halqi ء هـ ع ح غ خ ne."
        },
        "IQ4-07": {
            "q": "Kîjan cot hevok HER DU rêzika zelal a Izhar Halqi bi kar tînin?",
            "exp": "Tanwîn dema rastî tîpên qirikê 'Ain (ع) û Ha (ح) tê bi zelalî tê bilêvkirin."
        },
        "IQ4-08": {
            "q": "Xwendina Latînî ya rast ji bo vê hevokê çi ye?",
            "exp": "Nun Sukûn rastî Ghain (tîpa qirikê) tê, ji ber vê 'min' bêyî xunne zelal tê gotin."
        },
        "IQ4-09": {
            "q": "Kîjan tîp di مَسْجِدٌ de Sukûn hildigire û divê bêyî vegerok bi paqijî biherike?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: bila Sin bi dengê xwe yê paqij bê vegerok nerm biherike."
        },
        "IQ4-10": {
            "q": "Piştî vegerandina sivik a Ba Sukûn di يَبْتَغُونَ de, kîjan tîpa bi yek xala jor li pey Ta tê?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na tîpa Ghain (غ) bi kar tîne ku 1 xal li jor heye."
        },
        "IQ5-01": {
            "q": "Dawiya ayeta حَكِيمًا dema rawestanê (Waqaf) çawa tê bilêvkirin?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 lêdan)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Rawestana li ser Fethateyn '-an' diguherîne dengê 2-lêdanî '-ā' (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Dema rawestana (Waqaf) li dawiyê, رَحْمَةً û جَنَّةً çawa tên bihîstin?",
            "opts": [
                "rahmatā û jannatā",
                "rahmah û jannah (h ya bi nefes)",
                "rahmat û jannat",
                "rahmatan û jannatan"
            ],
            "exp": "Ta Marbuthah (ة) her gava li ser bê rawestan dibe Ha ya bêdeng (ـهْ)."
        },
        "IQ5-03": {
            "q": "Kîjan du tîpên şeddekirî girtina Ghunneya pozê ya 2 lêdanên temam (Ghunnah Musyaddadah) dixwazin?",
            "opts": [
                "بّ û دّ",
                "لّ û رّ",
                "نّ û مّ",
                "سّ û شّ"
            ],
            "exp": "Nun a şeddekirî (نّ) û Mim a şeddekirî (مّ) her tim 2 lêdan xunne hildigirin (wek إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Kîjan cot peyv bi zelalî Alif Lam Qamariyah li hember Alif Lam Syamsiyah nîşan dide?",
            "opts": [
                "الشَّمْسُ û الرَّحْمٰنُ",
                "الْقَمَرُ û الْكِتَابُ",
                "النَّاسُ û الضَّالِّينَ",
                "الْقَمَرُ û الشَّمْسُ"
            ],
            "exp": "Al-qamaru Lam zelal dixwîne (Qamariyah), lê Asy-syamsu Lam dixe nav Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Di van mînakan de, Nun Sukûn bi xunneya pozê ya 2 lêdanan tevlihev dibe ji ber kîjan rêzikê?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukûn/Tanwîn dema rastî ي ن م و tê bi 2 lêdan xunne tevlihev dibe (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Xwendina rast ji bo van hevokên Idgham Bilaghunnah çi ye?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (bê xunne)",
                "Mir-rabbihim bi 2 lêdan xunne",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Dema Nun Sukûn/Tanwîn rastî ل an ر tê, bê xunne bi tevahî tevlihev dibe."
        },
        "IQ5-07": {
            "q": "Lam di Lafaz Allah de li vir bi ziravî (Tarqiq) tê xwendin ji ber ku dengdêra pêşî ... ye.",
            "opts": [
                "Fethe",
                "Damme",
                "Kesre",
                "Sukûn"
            ],
            "exp": "Kesreya pêşîn Lam a di Allah de zirav û sivik dike (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Berevajî vê, Lafaz Allah di van mînakan de qelew (Tafkhim) tê xwendin ji ber ku piştî ... tê.",
            "opts": [
                "Kesre an Sukûn",
                "Kesrateyn",
                "Tenê Tanwîn",
                "Fethe an Damme"
            ],
            "exp": "Fethe an Dammeya pêşîn Lam a di Allah de tije û qelew dike (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Berî pêlkirina tîpa şeddekirî di Mad Lazim de dengdêr çend lêdan tê dirêjkirin?",
            "opts": [
                "6 lêdanên temam (Mad Lazim)",
                "2 lêdan",
                "3 lêdan",
                "1 lêdana kurt"
            ],
            "exp": "Tîpeke Mad ku rasterast di heman peyvê de Şedde li dû tê 6 lêdan tê girtin."
        },
        "IQ5-10": {
            "q": "Kîjan peyv di bin Izhar Mutlaq de îstîsna ne (Nun Sukûn + Ya/Wawu di yek peyvê de bi zelalî tê xwendin)?",
            "exp": "Çar peyvên Izhar Mutlaq ev in: Ad-dunyā, Bun-yān, Qin-wān û Shin-wān."
        },
        "IQ6-01": {
            "q": "Guhertina Nun Sukûn an Tanwîn berî Ba bo dengê 'm' yê bi xunneya 2 lêdanan tê gotin ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab Nun/Tanwîn a berî Ba vediguherîne dengê Mim ê sivik bi 2 lêdan Ghunnah."
        },
        "IQ6-02": {
            "q": "Mim Sukûn dema Wawu an Fa li pey tê çawa tê bilêvkirin?",
            "opts": [
                "Ikhfa Syafawi (bi xunne)",
                "Izhar Syafawi (zelal li ser lêvan)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukûn dema rastî Wawu an Fa tê divê bêyî derengiya xunneyê li ser lêvan pir zelal bê bilêvkirin."
        },
        "IQ6-03": {
            "q": "Dema rawestanê li dawiya qadīr, tîpa dawîn Ra çawa tê bilêvkirin?",
            "opts": [
                "Qelew (Tafkhim)",
                "Vegerok (Qalqalah)",
                "Zirav (Tarqiq) ji ber ku piştî Ya ya bêdeng e",
                "Bi 2 lêdan xunneya pozê"
            ],
            "exp": "Rawestana li ser Ra ku rasterast piştî Ya ya bêdeng tê Ra dike zirav (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Tîpên destpêka sûreyê طه û يس bi çi dirêjiyên lêdanan tên xwendin?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Tîpên di حي طهر de 2 lêdan digirin (Thā, Hā, Yā = her yek 2 lêdan); Sīn (س) 6 lêdan digire."
        },
        "IQ6-05": {
            "q": "Wateya nîşanên rawestana Mûshafê قلى (Al-Waqfu Aula) û صلى (Al-Washlu Aula) çi ye?",
            "opts": [
                "قلى = rawestan baştir e; صلى = berdewamkirin baştir e",
                "قلى = rawestan qedexe ye; صلى = divê bê rawestan",
                "Her du nîşan rawestana mecbûrî dixwazin",
                "Her du nîşan rawestanê qedexe dikin"
            ],
            "exp": "Qif / Al-Waqfu Aula rawestanê tercîh dike; Shil / Al-Washlu Aula berdewamkirina bê rawestan tercîh dike."
        },
        "IQ6-06": {
            "q": "Dema xwendinê (Ibtida’) ji lêkerên ادْعُ û اهْدِنَا dest pê dike, kîjan dengdêrên destpêkê li ser Hamzah Washal tên sepandin?",
            "opts": [
                "Id'u û Uhdinā",
                "Ud'u û Ihdinā",
                "Ad'u û Ahdinā",
                "Ud'u û Uhdinā"
            ],
            "exp": "Li tîpa 3yem a lêkerê binêrin: Damme bi 'U' dest pê dike, lê Kesre/Fethe bi 'I' dest pê dike."
        },
        "IQ6-07": {
            "q": "Nîşana Saktah (سكته) di Qur’anê de çawa tê xwendin?",
            "opts": [
                "Bi tevahî rawestin û bêhneke kûr standin",
                "Lam bi xunne tevlihevî Ra kirin",
                "BÊYÎ bêhnstandinê ~2 lêdan bêdeng rawestîn",
                "Dengdêra berê 6 lêdan dirêjkirin"
            ],
            "exp": "Saktah rawestaneke bêdeng a zelal e (~2 lêdan) bêyî qutkirina bêhnê berî berdewamkirinê."
        },
        "IQ6-08": {
            "q": "Di riwayeta Hafs ‘an ‘Ashim de, kîjan peyv Imalah Kubra (xwarbûna rā ber bi rē) nîşan dide?",
            "exp": "Di Sûreya Hûd: 41 de, مَجْرٰىهَا bi Imalah wek 'majrēhā' tê xwendin."
        },
        "IQ6-09": {
            "q": "Bi nîşana hêkî Shifr Mustathil li ser Alif a أَنَا, dema girêdanê (Washal) çawa tê xwendin?",
            "opts": [
                "walā ana 'ābidun (ana kurt, 1 lêdan)",
                "walā anā 'ābidun (anā dirêj, 2 lêdan)",
                "walā anā 'ābidun (anā dirêj, 4 lêdan)",
                "walā an 'ābidun (nun bêdeng)"
            ],
            "exp": "Shifr Mustathil dirêjiya Alif di xwendina berdewam (washal) de davêje û ana 1 lêdan dihêle."
        },
        "IQ6-10": {
            "q": "Di Sûreya Al-Ikhlas de, kîjan rêzik li ser tîpa dawîn Dal dema rawestana li dawiya her du ayetan tê sepandin?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (vegeroka bihêz a dawiyê)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Dema tîpeke Qalqalah li dawiya ayetekê bê rawestan (bi Waqaf bibe Sukûn), dibe Qalqalah Kubra."
        }
    },
    "ms": {
        "IQ1-01": {
            "q": "Bagaimanakah cara membaca rangkaian huruf tunggal berikut secara terus tanpa mengeja?",
            "exp": "Titik bawah 1 = Ba, atas 2 = Ta, atas 3 = Tsa."
        },
        "IQ1-02": {
            "q": "Manakah huruf Hijaiyah berbaris Fathah yang tidak bertitik dan disebut bersih dari tengah kerongkong (ha)?",
            "exp": "Huruf Ha (حَ) tidak bertitik dan keluar bersih dari tengah kerongkong."
        },
        "IQ1-03": {
            "q": "Dalam urutan bunyi manakah kumpulan huruf ini disebut dengan tepat?",
            "exp": "Dal (tiada titik), Dzal (1 titik), Ra (tiada titik), Za (1 titik)."
        },
        "IQ1-04": {
            "q": "Huruf manakah di bawah ini tergolong dalam huruf tebal (Isti‘la) sehingga vokal Fathahnya berbunyi bulat dan tebal?",
            "exp": "Shad (صَ) ialah huruf tebal Isti‘la yang disebut dengan tegas (sha/sho)."
        },
        "IQ1-05": {
            "q": "Apakah bacaan Latin yang betul secara berturutan bagi ketiga-tiga huruf ini?",
            "exp": "Dari kanan ke kiri: Dhad (ضَ), Tha (طَ), dan Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Apakah perbezaan utama antara sebutan 'Ain (عَ) dan Alif (اَ) dalam Iqro Jilid 1?",
            "opts": [
                "'Ain ditahan selama 2 ketukan",
                "'Ain ditekan jernih di tengah kerongkong",
                "'Ain didengungkan melalui hidung",
                "Kedua-duanya mempunyai makhraj yang sama persis"
            ],
            "exp": "Makhraj 'Ain disebut jelas dari tengah kerongkong, berbeza dengan Alif."
        },
        "IQ1-07": {
            "q": "Pasangan manakah berkongsi bentuk asas yang sama dan dibezakan dengan 1 titik di atas (fa) dan 2 titik di atas (qa)?",
            "exp": "Fa (فَ) bertitik 1 di atas, manakala Qaf (قَ) bertitik 2 di atas."
        },
        "IQ1-08": {
            "q": "Apakah urutan bunyi yang tepat bagi ketiga-tiga huruf berikut?",
            "exp": "Syin (3 titik), Shad (tebal, tiada titik), Dhad (tebal, 1 titik)."
        },
        "IQ1-09": {
            "q": "Dari manakah keluarnya makhraj huruf Ha (هَـ)?",
            "opts": [
                "Pangkal kerongkong (gema dada dalam)",
                "Hujung lidah menyentuh gigi atas",
                "Merapatkan kedua-dua bibir",
                "Rongga hidung dengan dengungan"
            ],
            "exp": "Ha besar (هَـ) keluar dari bahagian paling dalam/pangkal kerongkong."
        },
        "IQ1-10": {
            "q": "Berapa ketukankah panjang setiap huruf Fathah tunggal perlu dibaca pada semua halaman Iqro Jilid 1?",
            "opts": [
                "2 ketukan panjang",
                "1 ketukan singkat dan tegas",
                "4 ketukan ayunan",
                "6 ketukan penuh"
            ],
            "exp": "Semua huruf Fathah pendek dalam Iqro 1 mesti dibaca ringkas 1 ketukan."
        },
        "IQ2-01": {
            "q": "Apakah bacaan yang tepat bagi perkataan bersambung tiga huruf ini?",
            "exp": "Nun (1 titik atas), Ba (1 titik bawah), Ta (2 titik atas) -> nabata."
        },
        "IQ2-02": {
            "q": "Kumpulan manakah menyenaraikan 6 huruf Hijaiyah yang TIDAK boleh bersambung ke kiri dengan huruf selepasnya?",
            "exp": "Alif, Dal, Dzal, Ra, Za, dan Wawu hanya bersambung dari kanan dan tidak pernah ke kiri."
        },
        "IQ2-03": {
            "q": "Tiga huruf tunggal manakah yang membentuk perkataan bersambung كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Bentuk awal كـ ialah Kaf, diikuti Ta (ـتـ) dan Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Dalam perkataan قَالَ, suku kata manakah dipanjangkan 2 ketukan (Mad Thabi‘i)?",
            "opts": [
                "Hanya suku kata akhir (la)",
                "Kedua-dua suku kata dibaca pendek",
                "Kedua-dua suku kata dibaca panjang",
                "Suku kata pembuka (qā)"
            ],
            "exp": "Alif mati selepas Qaf berbaris Fathah memanjangkan qā kepada 2 ketukan manakala la kekal 1 ketukan."
        },
        "IQ2-05": {
            "q": "Berapa ketukankah tanda Fathah tegak dibaca pada perkataan seperti هٰذَا dan ذٰلِكَ?",
            "opts": [
                "2 ketukan (bersamaan Mad Alif)",
                "1 ketukan pendek",
                "5 ketukan penuh",
                "6 ketukan penuh"
            ],
            "exp": "Fathah tegak menyamai pemanjangan Mad Thabi'i 2 ketukan."
        },
        "IQ2-06": {
            "q": "Sebutan manakah meletakkan pemanjangan 2 ketukan dengan betul dalam جَاهَدَ?",
            "opts": [
                "jahadā (panjang di hujung)",
                "jāhada (panjang di awal)",
                "jahāda (panjang di tengah)",
                "jāhādā (panjang di awal dan hujung)"
            ],
            "exp": "Jā (2 ketukan dengan Alif), ha (1 ketukan), da (1 ketukan)."
        },
        "IQ2-07": {
            "q": "Apakah huruf tengah dalam perkataan bersambung جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Apabila bersambung di tengah, 'Ain bertutup menjadi gelung segi tiga (ـعـ)."
        },
        "IQ2-08": {
            "q": "Mengapakah huruf-huruf dalam رَزَقَ ditulis berasingan dan tidak bersambung?",
            "opts": [
                "Huruf pemanjang Mad",
                "Huruf pantulan Qalqalah",
                "Huruf peleburan Idgham",
                "Huruf pemutus sambungan ke kiri"
            ],
            "exp": "Kedua-dua Ra dan Za tidak boleh bersambung ke huruf berikutnya di sebelah kiri."
        },
        "IQ2-09": {
            "q": "Pilihan manakah menunjukkan penulisan bersambung yang betul bagi huruf-huruf ini?",
            "exp": "Shad menyambung Alif, Alif terputus sebelum Ha, dan Ha menyambung Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Apakah kesilapan bacaan biasa yang mesti dielakkan semasa menyebut كَانَ?",
            "opts": [
                "Menahan kā selama 2 ketukan",
                "Terpanjang menyebut huruf akhir na",
                "Membaca na dengan tegas dalam 1 ketukan",
                "Menyebut kā dengan sebutan ringan"
            ],
            "exp": "Hanya kā mempunyai Alif Mad (2 ketukan); huruf akhir na berbaris Fathah pendek dan kekal 1 ketukan."
        },
        "IQ3-01": {
            "q": "Apakah sebutan yang betul bagi perkataan ini?",
            "exp": "Ketiga-tiga suku kata dibaca pendek (1 ketukan setiap satu): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Dalam قِيلَ, apakah peranan huruf Ya mati (يْ) selepas Kasrah?",
            "opts": [
                "Penanda berhenti wajib (Waqaf)",
                "Memanjangkan vokal 'i' kepada 2 ketukan (Mad)",
                "Mencetuskan pantulan Qalqalah",
                "Menggandakan konsonan berikutnya"
            ],
            "exp": "Kasrah diikuti Ya mati menghasilkan Mad Thabi'i 2 ketukan ('ī')."
        },
        "IQ3-03": {
            "q": "Bacaan manakah menepati urutan Dhammah, Kasrah, dan Fathah dalam رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Dalam يَقُولُ, suku kata manakah ditahan selama 2 ketukan?",
            "opts": [
                "ya",
                "lu",
                "Semua suku kata",
                "qū"
            ],
            "exp": "Dhammah bersama Wawu mati memanjangkan suku kata qū kepada 2 ketukan."
        },
        "IQ3-05": {
            "q": "Berapa lamakah Dhammah terbalik (ـٗ) dan Kasrah berdiri (ـٖ) dipanjangkan?",
            "opts": [
                "2 ketukan (Mad Shilah)",
                "1 ketukan pendek",
                "4 ketukan",
                "6 ketukan"
            ],
            "exp": "Dhammah terbalik dan Kasrah berdiri menandakan pemanjangan 2 ketukan."
        },
        "IQ3-06": {
            "q": "Apakah fungsi Alif mati di hujung selepas Wawu pada kata kerja jamak seperti كَفَرُوا dan عَمِلُوا?",
            "opts": [
                "Memanjangkan vokal kepada 4 ketukan",
                "Penanda ejaan jamak (Alif Far'iyah, tidak dibaca)",
                "Disebut sebagai 'a' pendek di hujung",
                "Menandakan dengungan hidung"
            ],
            "exp": "Alif Far'iyah tidak dibaca; rū dan lū kekal 2 ketukan."
        },
        "IQ3-07": {
            "q": "Dalam نُوحِيهَا, apakah tiga huruf Mad 2 ketukan berturut-turut mengikut urutan?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Bagaimanakah vokal Kasrah ( ـِ ) dan Dhammah ( ـُ ) mesti disebut?",
            "opts": [
                "Kasrah condong ke 'e', Dhammah condong ke 'o'",
                "Kedua-duanya dilembutkan dalam hidung",
                "Kasrah sentiasa ditahan 2 ketukan",
                "'i' yang tulen dan jelas untuk Kasrah serta 'u' yang bulat untuk Dhammah"
            ],
            "exp": "Pastikan Kasrah jelas 'i' dan Dhammah bulat 'u' tanpa menyerong ke 'e' atau 'o'."
        },
        "IQ3-09": {
            "q": "Transliterasi Latin manakah menepati suku kata pendek dan 2 ketukan dalam يُجَادِلُونَ?",
            "exp": "Yu (1 ketukan), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Perkataan manakah mengandungi pemanjangan Mad Ya 2 ketukan?",
            "exp": "'Azhīmin mempunyai Ya mati selepas Kasrah pada Zha."
        },
        "IQ4-01": {
            "q": "Apakah urutan bunyi Tanwin yang tepat dalam ketiga-tiga bentuk ini?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Kumpulan manakah terdiri sepenuhnya daripada lima huruf Qalqalah (memantul) apabila berbaris Sukun?",
            "exp": "Lima huruf Qalqalah terhimpun dalam Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Bagaimanakah huruf Sukun Lam, Mim, dan Nun harus disebut dalam الْحَمْدُ dan أَنْعَمْتَ?",
            "opts": [
                "Dengan pantulan Qalqalah",
                "Ditahan selama 2 ketukan penuh",
                "Berhenti mati dengan jelas tanpa sebarang pantulan",
                "Digugurkan secara senyap"
            ],
            "exp": "Jangan sekali-kali memantulkan konsonan bukan Qalqalah seperti Lam, Mim, atau Nun apabila mati."
        },
        "IQ4-04": {
            "q": "Mengapakah خَوْفٌ dan بَيْتٌ menghasilkan bunyi luncuran lembut (Harf Lin)?",
            "opts": [
                "Wawu atau Ya Sukun selepas Dhammah",
                "Wawu atau Ya berganda di hujung",
                "Wawu atau Ya Sukun selepas Kasrah",
                "Wawu atau Ya Sukun selepas Fathah"
            ],
            "exp": "Fathah diikuti Wawu mati atau Ya mati meluncur lembut (Lin)."
        },
        "IQ4-05": {
            "q": "Dalam يَقْطَعُونَ dan يَدْخُلُونَ, hukum apakah terpakai pada Qaf dan Dal Sukun di tengah perkataan?",
            "opts": [
                "Qalqalah Sughra (pantulan ringan di tengah kata)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Huruf Qalqalah berbaris Sukun di tengah kata ialah Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Mengapakah Nun Sukun dibaca jelas tanpa dengungan hidung (Izhar Halqi) di sini?",
            "opts": [
                "Ia mendahului huruf Qalqalah",
                "Ia bertemu huruf kerongkong (ء / ع)",
                "Ia berada di hujung ayat",
                "Ia membawa tanda Tasydid"
            ],
            "exp": "6 huruf kerongkong Izhar Halqi ialah ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Pasangan frasa manakah KEDUA-DUANYA melaksanakan hukum Izhar Halqi yang jelas?",
            "exp": "Tanwin bertemu huruf kerongkong 'Ain (ع) dan Ha (ح) disebut dengan jelas."
        },
        "IQ4-08": {
            "q": "Apakah bacaan Latin yang tepat bagi frasa ini?",
            "exp": "Nun Sukun bertemu Ghain (huruf kerongkong), maka 'min' disebut jelas tanpa dengung."
        },
        "IQ4-09": {
            "q": "Huruf manakah membawa Sukun dalam مَسْجِدٌ dan mesti mengalir bersih tanpa pantulan?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: biarkan Sin mengalir lembut dengan desis bersihnya tanpa memantul."
        },
        "IQ4-10": {
            "q": "Selepas memantulkan Ba Sukun secara ringan dalam يَبْتَغُونَ, huruf bertitik satu di atas manakah mengikuti Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na menggunakan Ghain (غ) yang mempunyai 1 titik di atas."
        },
        "IQ5-01": {
            "q": "Bagaimanakah hujung ayat حَكِيمًا disebut apabila berhenti (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 ketukan)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Berhenti pada Fathatain menukar '-an' menjadi bunyi '-ā' 2 ketukan (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Apabila berhenti (Waqaf) di hujung, bagaimanakah bunyi رَحْمَةً dan جَنَّةً?",
            "opts": [
                "rahmatā dan jannatā",
                "rahmah dan jannah (bunyi h mati)",
                "rahmat dan jannat",
                "rahmatan dan jannatan"
            ],
            "exp": "Ta Marbuthah (ة) bertukar menjadi Ha mati (ـهْ) setiap kali anda berhenti padanya."
        },
        "IQ5-03": {
            "q": "Dua huruf bertasydid manakah memerlukan penahanan Ghunnah hidung selama 2 ketukan penuh (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ dan دّ",
                "لّ dan رّ",
                "نّ dan مّ",
                "سّ dan شّ"
            ],
            "exp": "Nun bertasydid (نّ) dan Mim bertasydid (مّ) sentiasa membawa tahanan dengung 2 ketukan (cth. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Pasangan perkataan manakah menunjukkan dengan jelas Alif Lam Qamariyah berbanding Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ dan الرَّحْمٰنُ",
                "الْقَمَرُ dan الْكِتَابُ",
                "النَّاسُ dan الضَّالِّينَ",
                "الْقَمَرُ dan الشَّمْسُ"
            ],
            "exp": "Al-qamaru menyebut Lam dengan jelas (Qamariyah), manakala Asy-syamsu meleburkan Lam ke dalam Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Dalam contoh-contoh ini, Nun Sukun melebur dengan dengung hidung 2 ketukan disebabkan hukum apa?",
            "exp": "Nun Sukun/Tanwin bertemu ي ن م و berpadu dengan dengungan 2 ketukan (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Apakah bacaan yang tepat bagi frasa Idgham Bilaghunnah ini?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (tanpa dengung)",
                "Mir-rabbihim dengan dengung 2 ketukan",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Apabila Nun Sukun/Tanwin bertemu ل atau ر, leburkan sepenuhnya tanpa dengungan."
        },
        "IQ5-07": {
            "q": "Lam pada Lafaz Allah dibaca nipis (Tarqiq) di sini kerana baris sebelumnya ialah ...",
            "exp": "Kasrah sebelumnya menjadikan Lam pada Allah nipis/ringan (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Sebaliknya, Lafaz Allah dibaca tebal (Tafkhim) dalam contoh ini kerana ia mengikut ...",
            "opts": [
                "Kasrah atau Sukun",
                "Kasratain",
                "Tanwin sahaja",
                "Fathah atau Dhammah"
            ],
            "exp": "Fathah atau Dhammah sebelumnya menjadikan Lam pada Allah penuh dan tebal (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Berapa ketukankah vokal dipanjangkan sebelum menekan konsonan Tasydid dalam Mad Lazim?",
            "opts": [
                "6 ketukan penuh (Mad Lazim)",
                "2 ketukan",
                "3 ketukan",
                "1 ketukan pendek"
            ],
            "exp": "Huruf Mad yang diikuti terus oleh Tasydid dalam satu kata ditahan selama 6 ketukan."
        },
        "IQ5-10": {
            "q": "Perkataan manakah merupakan pengecualian di bawah Izhar Mutlaq (Nun Sukun + Ya/Wawu dalam satu kata dibaca jelas)?",
            "exp": "Empat perkataan Izhar Mutlaq ialah Ad-dunyā, Bun-yān, Qin-wān, dan Shin-wān."
        },
        "IQ6-01": {
            "q": "Menukar Nun Sukun atau Tanwin sebelum Ba menjadi bunyi 'm' berdengung 2 ketukan dipanggil ...",
            "exp": "Iqlab menukar Nun/Tanwin sebelum Ba menjadi bunyi Mim ringan dengan 2 ketukan Ghunnah."
        },
        "IQ6-02": {
            "q": "Bagaimanakah Mim Sukun disebut apabila diikuti oleh Wawu atau Fa?",
            "opts": [
                "Ikhfa Syafawi (berdengung)",
                "Izhar Syafawi (jelas di bibir)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun bertemu Wawu atau Fa mesti disebut amat jelas di bibir tanpa lengahan dengung."
        },
        "IQ6-03": {
            "q": "Apabila berhenti di hujung qadīr, bagaimanakah huruf akhir Ra disebut?",
            "opts": [
                "Tebal (Tafkhim)",
                "Memantul (Qalqalah)",
                "Nipis (Tarqiq) kerana mengikuti Ya mati",
                "Ditahan dengan 2 ketukan dengung hidung"
            ],
            "exp": "Berhenti pada Ra yang didahului terus oleh Ya mati menjadikan Ra nipis (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Dengan tempoh ketukan manakah huruf pembuka surah طه dan يس dibaca?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Huruf dalam حي طهر mengambil 2 ketukan (Thā, Hā, Yā = 2 ketukan setiap satu); Sīn (س) mengambil 6 ketukan."
        },
        "IQ6-05": {
            "q": "Apakah maksud tanda berhenti Mushaf قلى (Al-Waqfu Aula) dan صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = berhenti lebih utama; صلى = meneruskan lebih utama",
                "قلى = dilarang berhenti; صلى = wajib berhenti",
                "Kedua-dua tanda memerlukan berhenti wajib",
                "Kedua-dua tanda melarang berhenti"
            ],
            "exp": "Qif / Al-Waqfu Aula mengutamakan berhenti; Shil / Al-Washlu Aula mengutamakan meneruskan tanpa berhenti."
        },
        "IQ6-06": {
            "q": "Apabila memulakan bacaan (Ibtida’) daripada kata kerja ادْعُ dan اهْدِنَا, apakah vokal pembuka bagi Hamzah Washal?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "Lihat huruf ke-3 kata kerja: Dhammah bermula dengan 'U', manakala Kasrah/Fathah bermula dengan 'I'."
        },
        "IQ6-07": {
            "q": "Bagaimanakah tanda Saktah (سكته) dibaca dalam Al-Qur’an?",
            "opts": [
                "Berhenti sepenuhnya dan tarik nafas dalam",
                "Leburkan Lam ke dalam Ra dengan bunyi hidung",
                "Berhenti senyap ~2 ketukan TANPA mengambil nafas",
                "Panjangkan vokal sebelumnya selama 6 ketukan"
            ],
            "exp": "Saktah ialah jeda senyap yang tegas (~2 ketukan) tanpa memutuskan nafas sebelum menyambung."
        },
        "IQ6-08": {
            "q": "Dalam riwayat Hafs ‘an ‘Ashim, perkataan manakah menunjukkan Imalah Kubra (menyerongkan rā ke rē)?",
            "exp": "Dalam QS. Hud: 41, مَجْرٰىهَا dibaca dengan Imalah sebagai 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Dengan tanda bujur Shifr Mustathil di atas Alif pada أَنَا, bagaimanakah ia dibaca ketika menyambung (Washal)?",
            "opts": [
                "walā ana 'ābidun (ana pendek, 1 ketukan)",
                "walā anā 'ābidun (anā panjang, 2 ketukan)",
                "walā anā 'ābidun (anā panjang, 4 ketukan)",
                "walā an 'ābidun (nun mati)"
            ],
            "exp": "Shifr Mustathil menggugurkan panjang Alif semasa bacaan bersambung (washal), mengekalkan ana 1 ketukan."
        },
        "IQ6-10": {
            "q": "Dalam Surah Al-Ikhlas, hukum apakah terpakai pada huruf akhir Dal apabila berhenti di hujung kedua-dua ayat?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (pantulan akhir yang kuat)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Apabila huruf Qalqalah dihentikan di hujung ayat (dimatikan oleh Waqaf), ia mencetuskan Qalqalah Kubra."
        }
    },
    "nl": {
        "IQ1-01": {
            "q": "Hoe lees je de volgende reeks losse letters rechtstreeks zonder hun namen te spellen?",
            "exp": "1 punt onder = Ba, 2 punten boven = Ta, 3 punten boven = Tsa."
        },
        "IQ1-02": {
            "q": "Welke Hijaiyah-letter met Fathah heeft geen punten en wordt zuiver vanuit het midden van de keel (ha) uitgesproken?",
            "exp": "De letter Ha (حَ) heeft geen punten en komt zuiver uit het midden van de keel."
        },
        "IQ1-03": {
            "q": "In welke exacte volgorde wordt deze groep letters uitgesproken?",
            "exp": "Dal (geen punt), Dzal (1 punt), Ra (geen punt), Za (1 punt)."
        },
        "IQ1-04": {
            "q": "Welke letter hieronder behoort tot de zware groep (Isti‘la) zodat de Fathah-klinker diep en rond klinkt?",
            "exp": "Shad (صَ) is een verheven zware letter die krachtig wordt uitgesproken (sha/sho)."
        },
        "IQ1-05": {
            "q": "Wat is de juiste opeenvolgende Latijnse lezing voor deze drie letters?",
            "exp": "Van rechts naar links: Dhad (ضَ), Tha (طَ) en Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Wat is het belangrijkste verschil tussen het uitspreken van 'Ain (عَ) en Alif (اَ) in Iqro Deel 1?",
            "opts": [
                "'Ain wordt 2 tellen aangehouden",
                "'Ain wordt duidelijk in het midden van de keel gedrukt",
                "'Ain wordt door de neus genasaliseerd",
                "Beide hebben precies dezelfde articulatie"
            ],
            "exp": "De makhraj van 'Ain wordt in tegenstelling tot Alif duidelijk vanuit het midden van de keel gevormd."
        },
        "IQ1-07": {
            "q": "Welk paar deelt dezelfde basisvorm en wordt onderscheiden door 1 punt boven (fa) tegenover 2 punten boven (qa)?",
            "exp": "Fa (فَ) heeft 1 punt boven, terwijl Qaf (قَ) 2 punten boven heeft."
        },
        "IQ1-08": {
            "q": "Wat is de juiste volgorde van klanken voor deze drie letters?",
            "exp": "Syin (3 punten), Shad (zwaar, geen punt), Dhad (zwaar, 1 punt)."
        },
        "IQ1-09": {
            "q": "Waar ontspringt de makhraj van de letter Ha (هَـ)?",
            "opts": [
                "Diep onderin de keel (diepe borstresonantie)",
                "Punt van de tong die de boventanden raakt",
                "Stevig sluiten van beide lippen",
                "Neusholte met zoemende resonantie"
            ],
            "exp": "Grote Ha (هَـ) ontspringt uit het diepste deel van de keelbasis."
        },
        "IQ1-10": {
            "q": "Hoeveel tellen moet elke losse Fathah-letter op alle pagina's van Iqro Deel 1 gelezen worden?",
            "opts": [
                "2 lange tellen",
                "1 korte en heldere tel",
                "4 zwaaiende tellen",
                "Volledige 6 tellen"
            ],
            "exp": "Alle korte Fathah-letters in Iqro 1 moeten bondig in 1 tel worden gelezen."
        },
        "IQ2-01": {
            "q": "Wat is de juiste lezing voor dit verbonden woord van drie letters?",
            "exp": "Nun (1 punt boven), Ba (1 punt onder), Ta (2 punten boven) -> nabata."
        },
        "IQ2-02": {
            "q": "Welke groep somt de 6 Hijaiyah-letters op die NIET naar links aan de volgende letter kunnen vasthechten?",
            "exp": "Alif, Dal, Dzal, Ra, Za en Wawu verbinden alleen vanaf rechts en nooit naar links."
        },
        "IQ2-03": {
            "q": "Welke drie losse letters vormen het verbonden woord كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "De beginvorm كـ is Kaf, gevolgd door Ta (ـتـ) en Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Welke lettergreep in het woord قَالَ wordt 2 tellen verlengd (Mad Thabi‘i)?",
            "opts": [
                "Alleen de eindlettergreep (la)",
                "Beide lettergrepen worden kort gelezen",
                "Beide lettergrepen worden lang gelezen",
                "De beginlettergreep (qā)"
            ],
            "exp": "Stille Alif na Qaf met Fathah verlengt qā tot 2 tellen terwijl la 1 tel blijft."
        },
        "IQ2-05": {
            "q": "Hoeveel tellen wordt het staande Fathah-teken gelezen op woorden zoals هٰذَا en ذٰلِكَ?",
            "opts": [
                "2 tellen (gelijk aan Mad Alif)",
                "1 korte tel",
                "5 volle tellen",
                "6 volle tellen"
            ],
            "exp": "Een staande Fathah staat gelijk aan een Mad Thabi'i-verlenging van 2 tellen."
        },
        "IQ2-06": {
            "q": "Welke uitspraak plaatst de verlenging van 2 tellen correct in جَاهَدَ?",
            "opts": [
                "jahadā (lang aan het eind)",
                "jāhada (lang aan het begin)",
                "jahāda (lang in het midden)",
                "jāhādā (lang aan begin en eind)"
            ],
            "exp": "Jā (2 tellen met Alif), ha (1 tel), da (1 tel)."
        },
        "IQ2-07": {
            "q": "Wat is de middelste letter in het verbonden woord جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Wanneer 'Ain in het midden wordt verbonden, sluit het zich in een driehoekige lus (ـعـ)."
        },
        "IQ2-08": {
            "q": "Waarom worden de letters in رَزَقَ gescheiden geschreven in plaats van verbonden?",
            "opts": [
                "Mad-verlengingsletters",
                "Qalqalah-stuitletters",
                "Idgham-samensmeltingsletters",
                "Niet-naar-links-verbindende letters"
            ],
            "exp": "Zowel Ra als Za kunnen niet verbinden met de letter die links na hen volgt."
        },
        "IQ2-09": {
            "q": "Welke optie toont de juiste verbonden schrijfwijze voor deze letters?",
            "exp": "Shad verbindt met Alif, Alif breekt vóór Ha, en Ha verbindt met Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Welke veelgemaakte leesfout moet worden vermeden bij het uitspreken van كَانَ?",
            "opts": [
                "kā 2 tellen aanhouden",
                "Per ongeluk de laatste na verlengen",
                "na helder in 1 tel lezen",
                "kā licht uitspreken"
            ],
            "exp": "Alleen kā heeft Alif Mad (2 tellen); de laatste na heeft korte Fathah en blijft 1 tel."
        },
        "IQ3-01": {
            "q": "Wat is de juiste uitspraak van dit woord?",
            "exp": "Alle drie lettergrepen zijn kort (elk 1 tel): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Welke rol vervult de stille Ya (يْ) na Kasrah in قِيلَ?",
            "opts": [
                "Verplicht stopteken (Waqaf)",
                "Verlengt de 'i'-klinker tot 2 tellen (Mad)",
                "Wekt Qalqalah-terugslag op",
                "Verdubbelt de volgende medeklinker"
            ],
            "exp": "Kasrah gevolgd door stille Ya vormt een 2-tellen Mad Thabi'i ('ī')."
        },
        "IQ3-03": {
            "q": "Welke lezing komt overeen met de volgorde Dhammah, Kasrah en Fathah in رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Welke lettergreep wordt in يَقُولُ 2 tellen aangehouden?",
            "opts": [
                "ya",
                "lu",
                "Alle lettergrepen",
                "qū"
            ],
            "exp": "Dhammah plus stille Wawu verlengt de lettergreep qū tot 2 tellen."
        },
        "IQ3-05": {
            "q": "Hoe lang worden omgekeerde Dhammah (ـٗ) en staande Kasrah (ـٖ) verlengd?",
            "opts": [
                "2 tellen (Mad Shilah)",
                "1 korte tel",
                "4 tellen",
                "6 tellen"
            ],
            "exp": "Omgekeerde Dhammah en staande Kasrah duiden op een verlenging van 2 tellen."
        },
        "IQ3-06": {
            "q": "Wat is de functie van de stille Alif achteraan na Wawu in meervoudswerkwoorden zoals كَفَرُوا en عَمِلُوا?",
            "opts": [
                "Verlengt de klinker tot 4 tellen",
                "Meervoudsspelteken (Alif Far'iyah, stil)",
                "Uitgesproken als een korte 'a' op het eind",
                "Geeft neuszoem aan"
            ],
            "exp": "Alif Far'iyah is stil; rū en lū blijven 2 tellen."
        },
        "IQ3-07": {
            "q": "Wat zijn in volgorde de drie opeenvolgende 2-tellen Mad-letters in نُوحِيهَا?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Hoe moeten de klinkers Kasrah ( ـِ ) en Dhammah ( ـُ ) worden uitgesproken?",
            "opts": [
                "Kasrah geneigd naar 'e', Dhammah naar 'o'",
                "Beide verzacht in de neus",
                "Kasrah altijd 2 tellen aangehouden",
                "Zuivere heldere 'i' voor Kasrah en ronde 'u' voor Dhammah"
            ],
            "exp": "Houd Kasrah helder 'i' en Dhammah rond 'u' zonder af te glijden naar 'e' of 'o'."
        },
        "IQ3-09": {
            "q": "Welke Latijnse transliteratie behoudt nauwkeurig de korte en 2-tellen lettergrepen van يُجَادِلُونَ?",
            "exp": "Yu (1 tel), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Welk woord bevat een 2-tellen Mad Ya-verlenging?",
            "exp": "'Azhīmin heeft een stille Ya na een Kasrah op Zha."
        },
        "IQ4-01": {
            "q": "Wat is de exacte volgorde van Tanwin-klanken in deze drie vormen?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Welke groep bestaat strikt uit de vijf Qalqalah-letters (stuitend) wanneer zij Sukun dragen?",
            "exp": "De vijf Qalqalah-letters zijn verzameld in Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Hoe moeten de Sukun-letters Lam, Mim en Nun worden uitgesproken in الْحَمْدُ en أَنْعَمْتَ?",
            "opts": [
                "Met een Qalqalah-terugslag",
                "Volle 2 tellen aangehouden",
                "Helder gestopt zonder enige terugslag",
                "Stil weggelaten"
            ],
            "exp": "Laat niet-Qalqalah medeklinkers zoals Lam, Mim of Nun nooit terugkaatsen wanneer ze stil zijn."
        },
        "IQ4-04": {
            "q": "Waarom geven خَوْفٌ en بَيْتٌ een zacht glijdend geluid (Harf Lin)?",
            "opts": [
                "Wawu of Ya Sukun na Dhammah",
                "Verdubbelde Wawu of Ya aan het eind",
                "Wawu of Ya Sukun na Kasrah",
                "Wawu of Ya Sukun na Fathah"
            ],
            "exp": "Fathah gevolgd door stille Wawu of stille Ya glijdt zachtjes (Lin)."
        },
        "IQ4-05": {
            "q": "Welke regel geldt in يَقْطَعُونَ en يَدْخُلُونَ voor Qaf en Dal Sukun midden in het woord?",
            "opts": [
                "Qalqalah Sughra (lichte terugslag midden in het woord)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Een Qalqalah-letter met Sukun midden in een woord is Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Waarom wordt Nun Sukun hier duidelijk zonder neuszoem gelezen (Izhar Halqi)?",
            "opts": [
                "Het gaat vooraf aan een Qalqalah-letter",
                "Het ontmoet keelletters (ء / ع)",
                "Het staat aan het einde van een vers",
                "Het draagt Tasydid"
            ],
            "exp": "De 6 keelletters van Izhar Halqi zijn ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Welk woordpaar past BEIDE de duidelijke Izhar Halqi-regel toe?",
            "exp": "Tanwin die keelletters 'Ain (ع) en Ha (ح) ontmoet wordt duidelijk uitgesproken."
        },
        "IQ4-08": {
            "q": "Wat is de juiste Latijnse lezing voor deze frase?",
            "exp": "Nun Sukun ontmoet Ghain (keelletter), dus 'min' wordt duidelijk zonder nasalisatie uitgesproken."
        },
        "IQ4-09": {
            "q": "Welke letter draagt Sukun in مَسْجِدٌ en moet helder vloeien zonder terugslag?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: laat Sin zacht stromen met een heldere sisklank zonder terug te kaatsen."
        },
        "IQ4-10": {
            "q": "Welke letter met één punt erboven volgt op Ta na het licht laten terugkaatsen van Ba Sukun in يَبْتَغُونَ?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na gebruikt Ghain (غ), die 1 punt erboven heeft."
        },
        "IQ5-01": {
            "q": "Hoe wordt het verseinde حَكِيمًا uitgesproken bij het stoppen (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 tellen)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Stoppen op Fathatain verandert '-an' in een 2-tellen '-ā'-klank (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Hoe klinken رَحْمَةً en جَنَّةً bij het stoppen (Waqaf) aan het eind?",
            "opts": [
                "rahmatā en jannatā",
                "rahmah en jannah (zachte h)",
                "rahmat en jannat",
                "rahmatan en jannatan"
            ],
            "exp": "Ta Marbuthah (ة) verandert in een rustige Ha (ـهْ) telkens wanneer je erop stopt."
        },
        "IQ5-03": {
            "q": "Welke twee verdubbelde letters vereisen het aanhouden van nasale Ghunnah voor volle 2 tellen (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ en دّ",
                "لّ en رّ",
                "نّ en مّ",
                "سّ en شّ"
            ],
            "exp": "Verdubbelde Nun (نّ) en verdubbelde Mim (مّ) dragen altijd een nasale pauze van 2 tellen (bijv. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Welk woordpaar toont duidelijk Alif Lam Qamariyah versus Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ en الرَّحْمٰنُ",
                "الْقَمَرُ en الْكِتَابُ",
                "النَّاسُ en الضَّالِّينَ",
                "الْقَمَرُ en الشَّمْسُ"
            ],
            "exp": "Al-qamaru spreekt Lam duidelijk uit (Qamariyah), terwijl Asy-syamsu Lam in Syin laat opgaan (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Door welke regel smelt Nun Sukun in deze voorbeelden samen met een 2-tellen neuszoem?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin die ي ن م و ontmoet mengt met 2-tellen nasalisatie (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Wat is de juiste lezing voor deze Idgham Bilaghunnah-frasen?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (zonder neus)",
                "Mir-rabbihim met 2-tellen neusklank",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Wanneer Nun Sukun/Tanwin ل of ر ontmoet, smelt volledig samen zonder nasalisatie."
        },
        "IQ5-07": {
            "q": "De Lam in Lafaz Allah wordt hier licht (Tarqiq) gelezen omdat de voorafgaande klinker ... is.",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Een voorafgaande Kasrah maakt de Lam in Allah licht/dun (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Omgekeerd wordt Lafaz Allah in deze voorbeelden zwaar (Tafkhim) gelezen omdat het volgt op ...",
            "opts": [
                "Kasrah of Sukun",
                "Kasratain",
                "Alleen Tanwin",
                "Fathah of Dhammah"
            ],
            "exp": "Een voorafgaande Fathah of Dhammah maakt de Lam in Allah vol en zwaar (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Hoeveel tellen wordt de klinker verlengd vóór het indrukken van de Tasydid-medeklinker in Mad Lazim?",
            "opts": [
                "6 volle tellen (Mad Lazim)",
                "2 tellen",
                "3 tellen",
                "1 korte tel"
            ],
            "exp": "Een Mad-letter direct gevolgd door Tasydid binnen één woord wordt 6 tellen aangehouden."
        },
        "IQ5-10": {
            "q": "Welke woorden zijn uitzonderingen onder Izhar Mutlaq (Nun Sukun + Ya/Wawu binnen één woord duidelijk gelezen)?",
            "exp": "De vier Izhar Mutlaq-woorden zijn Ad-dunyā, Bun-yān, Qin-wān en Shin-wān."
        },
        "IQ6-01": {
            "q": "Het veranderen van Nun Sukun of Tanwin vóór Ba in een 2-tellen nasale 'm'-klank heet ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab zet Nun/Tanwin vóór Ba om in een lichte Mim-klank met 2 tellen Ghunnah."
        },
        "IQ6-02": {
            "q": "Hoe wordt Mim Sukun uitgesproken wanneer gevolgd door Wawu of Fa?",
            "opts": [
                "Ikhfa Syafawi (genasaliseerd)",
                "Izhar Syafawi (duidelijk op de lippen)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun die Wawu of Fa ontmoet moet extra duidelijk op de lippen worden gearticuleerd zonder nasale vertraging."
        },
        "IQ6-03": {
            "q": "Hoe wordt de laatste letter Ra uitgesproken bij het stoppen aan het eind van qadīr?",
            "opts": [
                "Zwaar (Tafkhim)",
                "Terugkaatsend (Qalqalah)",
                "Dun (Tarqiq) omdat het volgt op stille Ya",
                "Aangehouden met 2 tellen neuszoem"
            ],
            "exp": "Stoppen op Ra direct voorafgegaan door stille Ya maakt de Ra dun (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Met welke telduur worden de openingsletters van de Sura طه en يس gereciteerd?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Letters in حي طهر nemen 2 tellen (Thā, Hā, Yā = elk 2 tellen); Sīn (س) neemt 6 tellen."
        },
        "IQ6-05": {
            "q": "Wat betekenen de Mushaf-pauzetekens قلى (Al-Waqfu Aula) en صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = pauzeren aanbevolen; صلى = doorgaan aanbevolen",
                "قلى = verboden te pauzeren; صلى = verplicht pauzeren",
                "Beide tekens vereisen een verplichte stop",
                "Beide tekens verbieden stoppen"
            ],
            "exp": "Qif / Al-Waqfu Aula geeft voorkeur aan stoppen; Shil / Al-Washlu Aula geeft voorkeur aan doorgaan zonder stop."
        },
        "IQ6-06": {
            "q": "Welke beginklinkers gelden voor Hamzah Washal bij het starten van de recitatie (Ibtida’) vanaf de werkwoorden ادْعُ en اهْدِنَا?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "Kijk naar de 3e letter van het werkwoord: Dhammah begint met 'U', terwijl Kasrah/Fathah begint met 'I'."
        },
        "IQ6-07": {
            "q": "Hoe wordt een Saktah-teken (سكته) gelezen in de Qur’an?",
            "opts": [
                "Volledig stoppen en diep ademhalen",
                "Lam met neusklank laten opgaan in Ra",
                "Stil pauzeren voor ~2 tellen ZONDER adem te halen",
                "De vorige klinker 6 tellen rekken"
            ],
            "exp": "Saktah is een korte stille pauze (~2 tellen) zonder adem te onderbreken voordat je doorgaat."
        },
        "IQ6-08": {
            "q": "Welk woord in de Hafs ‘an ‘Ashim-overlevering vertoont Imalah Kubra (kantelen van rā naar rē)?",
            "exp": "In QS. Hud: 41 wordt مَجْرٰىهَا met Imalah gelezen als 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Hoe wordt أَنَا met de ovale Shifr Mustathil boven de Alif gelezen bij het doorlezen (Washal)?",
            "opts": [
                "walā ana 'ābidun (korte ana, 1 tel)",
                "walā anā 'ābidun (lange anā, 2 tellen)",
                "walā anā 'ābidun (lange anā, 4 tellen)",
                "walā an 'ābidun (stille nun)"
            ],
            "exp": "Shifr Mustathil laat de Alif-lengte weg tijdens doorlopend lezen (washal) en houdt ana op 1 tel."
        },
        "IQ6-10": {
            "q": "Welke regel geldt in Sura Al-Ikhlas voor de eindletter Dal bij het stoppen aan het eind van beide verzen?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (krachtige eindterugslag)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Wanneer op een Qalqalah-letter aan het eind van een ayah gestopt wordt (Sukun door Waqaf), treedt Qalqalah Kubra op."
        }
    },
    "pl": {
        "IQ1-01": {
            "q": "Jak bezpośrednio odczytać poniższy ciąg pojedynczych liter bez literowania ich nazw?",
            "exp": "1 kropka na dole = Ba, 2 kropki na górze = Ta, 3 kropki na górze = Tsa."
        },
        "IQ1-02": {
            "q": "Która litera Hijaiyah z Fathah nie ma kropek i wymawiana jest czysto ze środka gardła (ha)?",
            "exp": "Litera Ha (حَ) nie ma kropek i wychodzi czysto ze środka gardła."
        },
        "IQ1-03": {
            "q": "W jakiej dokładnej kolejności wymawiana jest ta grupa liter?",
            "exp": "Dal (bez kropki), Dzal (1 kropka), Ra (bez kropki), Za (1 kropka)."
        },
        "IQ1-04": {
            "q": "Która litera poniżej należy do grupy grubych (Isti‘la), przez co jej samogłoska Fathah brzmi głęboko i okrągło?",
            "exp": "Shad (صَ) to podniesiona litera gruba wymawiana mocno (sha/sho)."
        },
        "IQ1-05": {
            "q": "Jaka jest poprawna kolejna wymowa łacińska tych trzech liter?",
            "exp": "Od prawej do lewej: Dhad (ضَ), Tha (طَ) oraz Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Jaka jest główna różnica między wymową 'Ain (عَ) a Alif (اَ) w Iqro Tom 1?",
            "opts": [
                "'Ain jest przytrzymywane przez 2 takty",
                "'Ain jest wyraźnie przyciskane w środku gardła",
                "'Ain jest wymawiane nosowo",
                "Obie mają dokładnie taką samą artykulację"
            ],
            "exp": "Makhraj 'Ain jest wyraźnie artykułowany ze środka gardła, w przeciwieństwie do Alif."
        },
        "IQ1-07": {
            "q": "Która para ma ten sam podstawowy kształt i różni się 1 kropką u góry (fa) vs 2 kropkami u góry (qa)?",
            "exp": "Fa (فَ) ma 1 kropkę u góry, natomiast Qaf (قَ) ma 2 kropki u góry."
        },
        "IQ1-08": {
            "q": "Jaka jest dokładna kolejność dźwięków tych trzech liter?",
            "exp": "Syin (3 kropki), Shad (gruba, bez kropki), Dhad (gruba, 1 kropka)."
        },
        "IQ1-09": {
            "q": "Skąd pochodzi makhraj litery Ha (هَـ)?",
            "opts": [
                "Podstawa gardła (głęboki rezonans piersiowy)",
                "Czubek języka dotykający górnych zębów",
                "Mocne złączenie obu warg",
                "Jama nosowa z brzęczącym rezonansem"
            ],
            "exp": "Wielkie Ha (هَـ) pochodzi z najgłębszej części podstawy gardła."
        },
        "IQ1-10": {
            "q": "Przez ile taktów należy czytać każdą pojedynczą literę z Fathah na wszystkich stronach Iqro Tom 1?",
            "opts": [
                "2 długie takty",
                "1 krótki i wyraźny takt",
                "4 kołyszące takty",
                "Pełne 6 taktów"
            ],
            "exp": "Wszystkie krótkie litery z Fathah w Iqro 1 muszą być czytane zwięźle w 1 takcie."
        },
        "IQ2-01": {
            "q": "Jak brzmi poprawne czytanie tego połączonego słowa trzyliterowego?",
            "exp": "Nun (1 kropka u góry), Ba (1 kropka na dole), Ta (2 kropki u góry) -> nabata."
        },
        "IQ2-02": {
            "q": "Która grupa wymienia 6 liter Hijaiyah, które NIE mogą łączyć się w lewo z następną literą?",
            "exp": "Alif, Dal, Dzal, Ra, Za i Wawu łączą się tylko od prawej strony i nigdy w lewo."
        },
        "IQ2-03": {
            "q": "Które trzy osobne litery tworzą połączone słowo كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Kształt początkowy كـ to Kaf, po którym następuje Ta (ـتـ) i Ba (ـب)."
        },
        "IQ2-04": {
            "q": "W słowie قَالَ, która sylaba jest wydłużana na 2 takty (Mad Thabi‘i)?",
            "opts": [
                "Tylko końcowa sylaba (la)",
                "Obie sylaby czytane są krótko",
                "Obie sylaby czytane są długo",
                "Sylaba otwierająca (qā)"
            ],
            "exp": "Niemy Alif po Qaf z Fathah wydłuża qā do 2 taktów, podczas gdy la pozostaje 1 taktem."
        },
        "IQ2-05": {
            "q": "Przez ile taktów czyta się pionowy znak Fathah w słowach takich jak هٰذَا i ذٰلِكَ?",
            "opts": [
                "2 takty (równoważne Mad Alif)",
                "1 krótki takt",
                "5 pełnych taktów",
                "6 pełnych taktów"
            ],
            "exp": "Pionowy znak Fathah odpowiada 2-taktowemu wydłużeniu Mad Thabi'i."
        },
        "IQ2-06": {
            "q": "Która wymowa prawidłowo umiejscawia 2-taktowe wydłużenie w جَاهَدَ?",
            "opts": [
                "jahadā (długie na końcu)",
                "jāhada (długie na początku)",
                "jahāda (długie w środku)",
                "jāhādā (długie na początku i na końcu)"
            ],
            "exp": "Jā (2 takty z Alif), ha (1 takt), da (1 takt)."
        },
        "IQ2-07": {
            "q": "Jaka jest środkowa litera w połączonym słowie جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Połączone w środku 'Ain zamyka się w trójkątną pętlę (ـعـ)."
        },
        "IQ2-08": {
            "q": "Dlaczego litery w رَزَقَ są zapisane osobno zamiast połączone?",
            "opts": [
                "Litery wydłużające Mad",
                "Litery odbijające Qalqalah",
                "Litery łączące Idgham",
                "Litery niełączące się w lewo"
            ],
            "exp": "Zarówno Ra, jak i Za nie mogą łączyć się z kolejną literą po lewej."
        },
        "IQ2-09": {
            "q": "Która opcja przedstawia poprawny zapis łączony dla tych liter?",
            "exp": "Shad łączy się z Alif, Alif przerywa przed Ha, a Ha łączy się z Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Jakiego częstego błędu czytania należy unikać podczas wymawiania كَانَ?",
            "opts": [
                "Utrzymywania kā przez 2 takty",
                "Przypadkowego wydłużenia końcowego na",
                "Wyraźnego czytania na w 1 takcie",
                "Lekkiego wymawiania kā"
            ],
            "exp": "Tylko kā ma Alif Mad (2 takty); końcowe na ma krótką Fathah i zostaje 1 taktem."
        },
        "IQ3-01": {
            "q": "Jaka jest poprawna wymowa tego słowa?",
            "exp": "Wszystkie trzy sylaby są krótkie (po 1 takcie każda): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "W قِيلَ, jaką rolę pełni niema Ya (يْ) po Kasrah?",
            "opts": [
                "Obowiązkowy znak pauzy (Waqaf)",
                "Wydłuża samogłoskę 'i' do 2 taktów (Mad)",
                "Wywołuje odbicie Qalqalah",
                "Podwaja następną spółgłoskę"
            ],
            "exp": "Kasrah po której następuje niema Ya tworzy 2-taktowe Mad Thabi'i ('ī')."
        },
        "IQ3-03": {
            "q": "Które czytanie odpowiada kolejności Dhammah, Kasrah i Fathah w رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "W يَقُولُ, która sylaba jest przytrzymywana przez 2 takty?",
            "opts": [
                "ya",
                "lu",
                "Wszystkie sylaby",
                "qū"
            ],
            "exp": "Dhammah wraz z niemą Wawu wydłuża sylabę qū do 2 taktów."
        },
        "IQ3-05": {
            "q": "Jak długo wydłuża się odwróconą Dhammah (ـٗ) i pionową Kasrah (ـٖ)?",
            "opts": [
                "2 takty (Mad Shilah)",
                "1 krótki takt",
                "4 takty",
                "6 taktów"
            ],
            "exp": "Odwrócona Dhammah i pionowa Kasrah oznaczają 2-taktowe wydłużenie."
        },
        "IQ3-06": {
            "q": "Jaka jest funkcja końcowej niemej Alif po Wawu w czasownikach w liczbie mnogiej takich jak كَفَرُوا i عَمِلُوا?",
            "opts": [
                "Wydłuża samogłoskę do 4 taktów",
                "Znak pisowni liczby mnogiej (Alif Far'iyah, nieme)",
                "Wymawiane jako krótkie 'a' na końcu",
                "Oznacza brzęczenie nosowe"
            ],
            "exp": "Alif Far'iyah jest nieme; rū i lū pozostają 2 takty."
        },
        "IQ3-07": {
            "q": "W نُوحِيهَا, jakie są po kolei trzy następujące po sobie 2-taktowe litery Mad?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Jak muszą być wymawiane samogłoski Kasrah ( ـِ ) i Dhammah ( ـُ )?",
            "opts": [
                "Kasrah pochylone do 'e', Dhammah do 'o'",
                "Oba złagodzone w nosie",
                "Kasrah zawsze trzymane 2 takty",
                "Czyste wyraźne 'i' dla Kasrah i okrągłe 'u' dla Dhammah"
            ],
            "exp": "Utrzymuj Kasrah czyste 'i' i Dhammah okrągłe 'u' bez zsuwania do 'e' lub 'o'."
        },
        "IQ3-09": {
            "q": "Która transliteracja łacińska dokładnie zachowuje krótkie i 2-taktowe sylaby يُجَادِلُونَ?",
            "exp": "Yu (1 takt), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Które słowo zawiera 2-taktowe wydłużenie Mad Ya?",
            "exp": "'Azhīmin ma niemą Ya po Kasrah na Zha."
        },
        "IQ4-01": {
            "q": "Jaka jest dokładna kolejność dźwięków Tanwin w tych trzech formach?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Która grupa składa się ściśle z pięciu liter Qalqalah (odbijających), gdy mają Sukun?",
            "exp": "Pięć liter Qalqalah zebrano w Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Jak należy wymawiać litery z Sukun Lam, Mim i Nun w الْحَمْدُ i أَنْعَمْتَ?",
            "opts": [
                "Z odbiciem Qalqalah",
                "Przytrzymane przez 2 pełne takty",
                "Zatrzymane czysto bez żadnego odbicia",
                "Bezdźwięcznie opuszczone"
            ],
            "exp": "Nigdy nie odbijaj spółgłosek niebędących Qalqalah, takich jak Lam, Mim czy Nun, gdy są nieme."
        },
        "IQ4-04": {
            "q": "Dlaczego خَوْفٌ i بَيْتٌ wytwarzają miękki ślizgający się dźwięk (Harf Lin)?",
            "opts": [
                "Wawu lub Ya Sukun po Dhammah",
                "Podwojone Wawu lub Ya na końcu",
                "Wawu lub Ya Sukun po Kasrah",
                "Wawu lub Ya Sukun po Fathah"
            ],
            "exp": "Fathah po którym następuje niema Wawu lub niema Ya płynie miękko (Lin)."
        },
        "IQ4-05": {
            "q": "W يَقْطَعُونَ i يَدْخُلُونَ, jaka zasada obowiązuje dla Qaf i Dal Sukun w środku słowa?",
            "opts": [
                "Qalqalah Sughra (lekkie odbicie w środku słowa)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Litera Qalqalah z Sukun w środku słowa to Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Dlaczego Nun Sukun jest tu czytane wyraźnie bez brzęczenia nosowego (Izhar Halqi)?",
            "opts": [
                "Poprzedza literę Qalqalah",
                "Spotyka litery gardłowe (ء / ع)",
                "Stoi na końcu wersetu",
                "Nosi Tasydid"
            ],
            "exp": "6 liter gardłowych Izhar Halqi to ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Która para wyrażeń OBIE stosuje wyraźną zasadę Izhar Halqi?",
            "exp": "Tanwin spotykające litery gardłowe 'Ain (ع) i Ha (ح) wymawiane jest wyraźnie."
        },
        "IQ4-08": {
            "q": "Jak brzmi poprawne czytanie łacińskie tego wyrażenia?",
            "exp": "Nun Sukun spotyka Ghain (literę gardłową), więc 'min' wymawia się wyraźnie bez nosowości."
        },
        "IQ4-09": {
            "q": "Która litera nosi Sukun w مَسْجِدٌ i musi płynąć czysto bez odbicia?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: pozwól Sin płynąć miękko z jej czystym sykiem bez odbijania."
        },
        "IQ4-10": {
            "q": "Po lekkim odbiciu Ba Sukun w يَبْتَغُونَ, która litera z jedną kropką u góry następuje po Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na używa Ghain (غ), które ma 1 kropkę u góry."
        },
        "IQ5-01": {
            "q": "Jak wymawia się zakończenie wersetu حَكِيمًا podczas zatrzymania (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 takty)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Zatrzymanie na Fathatain zamienia '-an' w 2-taktowy dźwięk '-ā' (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Podczas zatrzymania (Waqaf) na końcu jak brzmią رَحْمَةً i جَنَّةً?",
            "opts": [
                "rahmatā i jannatā",
                "rahmah i jannah (bezdźwięczne h)",
                "rahmat i jannat",
                "rahmatan i jannatan"
            ],
            "exp": "Ta Marbuthah (ة) zmienia się w ciche Ha (ـهْ) za każdym razem, gdy się na niej zatrzymujesz."
        },
        "IQ5-03": {
            "q": "Które dwie podwojone litery wymagają utrzymania nosowej Ghunnah przez pełne 2 takty (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ i دّ",
                "لّ i رّ",
                "نّ i مّ",
                "سّ i شّ"
            ],
            "exp": "Podwojona Nun (نّ) i podwojona Mim (مّ) zawsze niosą 2-taktowe zatrzymanie nosowe (np. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Która para słów wyraźnie pokazuje Alif Lam Qamariyah vs Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ i الرَّحْمٰنُ",
                "الْقَمَرُ i الْكِتَابُ",
                "النَّاسُ i الضَّالِّينَ",
                "الْقَمَرُ i الشَّمْسُ"
            ],
            "exp": "Al-qamaru wymawia Lam wyraźnie (Qamariyah), podczas gdy Asy-syamsu wtapia Lam w Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "W tych przykładach Nun Sukun łączy się z 2-taktowym dźwiękiem nosowym zgodnie z jaką zasadą?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin spotykające ي ن م و łączy się z 2-taktową nosowością (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Jak brzmi poprawne czytanie tych wyrażeń Idgham Bilaghunnah?",
            "opts": [
                "Min-rabbihim i hudan-lilmuttaqīn",
                "Mir-rabbihim i hudal-lilmuttaqīn (bez nosa)",
                "Mir-rabbihim z 2-taktowym nosem",
                "Ming-rabbihim i hudam-lilmuttaqīn"
            ],
            "exp": "Gdy Nun Sukun/Tanwin spotyka ل lub ر, połącz całkowicie bez nosowości."
        },
        "IQ5-07": {
            "q": "Lam w Lafaz Allah czyta się tu lekko (Tarqiq), ponieważ poprzednia samogłoska to ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Poprzedzająca Kasrah czyni Lam w Allah lekką/cienką (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Odwrotnie, Lafaz Allah w tych przykładach czyta się ciężko (Tafkhim), ponieważ następuje po ...",
            "opts": [
                "Kasrah lub Sukun",
                "Kasratain",
                "Tylko Tanwin",
                "Fathah lub Dhammah"
            ],
            "exp": "Poprzedzająca Fathah lub Dhammah czyni Lam w Allah pełną i ciężką (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Przez ile taktów wydłuża się samogłoskę przed dociśnięciem spółgłoski Tasydid w Mad Lazim?",
            "opts": [
                "6 pełnych taktów (Mad Lazim)",
                "2 takty",
                "3 takty",
                "1 krótki takt"
            ],
            "exp": "Litera Mad bezpośrednio przed Tasydid w jednym słowie jest utrzymywana przez 6 taktów."
        },
        "IQ5-10": {
            "q": "Które słowa są wyjątkami w Izhar Mutlaq (Nun Sukun + Ya/Wawu w jednym słowie czytane wyraźnie)?",
            "exp": "Cztery słowa Izhar Mutlaq to Ad-dunyā, Bun-yān, Qin-wān i Shin-wān."
        },
        "IQ6-01": {
            "q": "Zamiana Nun Sukun lub Tanwin przed Ba na 2-taktowy nosowy dźwięk 'm' nazywa się ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab przekształca Nun/Tanwin przed Ba w lekki dźwięk Mim z 2 taktami Ghunnah."
        },
        "IQ6-02": {
            "q": "Jak wymawia się Mim Sukun, gdy następuje po nim Wawu lub Fa?",
            "opts": [
                "Ikhfa Syafawi (nosowo)",
                "Izhar Syafawi (wyraźnie na wargach)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun spotykające Wawu lub Fa musi być artykułowane wyjątkowo wyraźnie na wargach bez nosowego opóźnienia."
        },
        "IQ6-03": {
            "q": "Zatrzymując się na końcu qadīr, jak wymawia się ostatnią literę Ra?",
            "opts": [
                "Ciężko (Tafkhim)",
                "Odbijająco (Qalqalah)",
                "Cienko (Tarqiq), ponieważ następuje po niemej Ya",
                "Przytrzymane z 2 taktami nosowego brzęczenia"
            ],
            "exp": "Zatrzymanie na Ra bezpośrednio po niemej Ya sprawia, że Ra jest cienkie (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Z jakimi długościami taktów recytuje się litery otwierające Surę طه i يس?",
            "opts": [
                "Thā (6), Hā (6) i Yā (6), Sīn (2)",
                "Thā (1), Hā (1) i Yā (1), Sīn (1)",
                "Thā (4), Hā (2) i Yā (4), Sīn (6)",
                "Thā (2), Hā (2) i Yā (2), Sīn (6)"
            ],
            "exp": "Litery w حي طهر trwają 2 takty (Thā, Hā, Yā = po 2 takty); Sīn (س) trwa 6 taktów."
        },
        "IQ6-05": {
            "q": "Co oznaczają znaki pauzy Mushafu قلى (Al-Waqfu Aula) i صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = lepiej się zatrzymać; صلى = lepiej kontynuować",
                "قلى = zakaz zatrzymania; صلى = obowiązek zatrzymania",
                "Oba znaki wymagają obowiązkowego postoju",
                "Oba znaki zakazują zatrzymania"
            ],
            "exp": "Qif / Al-Waqfu Aula preferuje zatrzymanie; Shil / Al-Washlu Aula preferuje dalsze czytanie bez pauzy."
        },
        "IQ6-06": {
            "q": "Rozpoczynając recytację (Ibtida’) od czasowników ادْعُ i اهْدِنَا, jakie samogłoski początkowe obowiązują dla Hamzah Washal?",
            "opts": [
                "Id'u i Uhdinā",
                "Ud'u i Ihdinā",
                "Ad'u i Ahdinā",
                "Ud'u i Uhdinā"
            ],
            "exp": "Sprawdź 3. literę czasownika: Dhammah zaczyna się od 'U', natomiast Kasrah/Fathah zaczyna się od 'I'."
        },
        "IQ6-07": {
            "q": "Jak czyta się znak Saktah (سكته) w Koranie?",
            "opts": [
                "Całkowicie się zatrzymać i głęboko odetchnąć",
                "Połączyć Lam z Ra dźwiękiem nosowym",
                "Zamilknąć na ~2 takty BEZ nabierania powietrza",
                "Wydłużyć poprzednią samogłoskę na 6 taktów"
            ],
            "exp": "Saktah to krótka, cicha pauza (~2 takty) bez przerywania oddechu przed kontynuacją."
        },
        "IQ6-08": {
            "q": "W przekazie Hafs ‘an ‘Ashim, które słowo wykazuje Imalah Kubra (pochylenie rā do rē)?",
            "exp": "W QS. Hud: 41, مَجْرٰىهَا czytane jest z Imalah jako 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Mając owalny Shifr Mustathil nad Alif w أَنَا, jak czyta się je przy łączeniu (Washal)?",
            "opts": [
                "walā ana 'ābidun (krótkie ana, 1 takt)",
                "walā anā 'ābidun (długie anā, 2 takty)",
                "walā anā 'ābidun (długie anā, 4 takty)",
                "walā an 'ābidun (nieme nun)"
            ],
            "exp": "Shifr Mustathil pomija długość Alif podczas ciągłego czytania (washal), utrzymując ana na 1 takcie."
        },
        "IQ6-10": {
            "q": "W Surze Al-Ikhlas, jaka zasada ma zastosowanie do ostatniej litery Dal podczas zatrzymania na końcu obu wersetów?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (silne odbicie końcowe)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Gdy litera Qalqalah zostaje zatrzymana na końcu aji (staje się Sukun przez Waqaf), wywołuje Qalqalah Kubra."
        }
    },
    "pt": {
        "IQ1-01": {
            "q": "Como se lê diretamente a seguinte sequência de letras isoladas sem soletrar seus nomes?",
            "exp": "1 ponto abaixo = Ba, 2 pontos acima = Ta, 3 pontos acima = Tsa."
        },
        "IQ1-02": {
            "q": "Qual letra Hijaiyah com Fathah não tem pontos e é pronunciada limpamente do meio da garganta (ha)?",
            "exp": "A letra Ha (حَ) não tem pontos e sai limpamente do meio da garganta."
        },
        "IQ1-03": {
            "q": "Em qual sequência exata este grupo de letras é pronunciado?",
            "exp": "Dal (sem ponto), Dzal (1 ponto), Ra (sem ponto), Za (1 ponto)."
        },
        "IQ1-04": {
            "q": "Qual letra abaixo pertence ao grupo enfático/pesado (Isti‘la), fazendo sua vogal Fathah soar profunda e arredondada?",
            "exp": "Shad (صَ) é uma letra elevada pesada pronunciada com firmeza (sha/sho)."
        },
        "IQ1-05": {
            "q": "Qual é a leitura latina sequencial correta para essas três letras?",
            "exp": "Da direita para a esquerda: Dhad (ضَ), Tha (طَ) e Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Qual é a principal diferença entre pronunciar 'Ain (عَ) e Alif (اَ) no Iqro Vol. 1?",
            "opts": [
                "'Ain é sustentada por 2 tempos",
                "'Ain é pressionada claramente no meio da garganta",
                "'Ain é nasalizada pelo nariz",
                "Ambas têm exatamente a mesma articulação"
            ],
            "exp": "O makhraj de 'Ain é articulado claramente no meio da garganta, diferente de Alif."
        },
        "IQ1-07": {
            "q": "Qual par compartilha a mesma forma básica e se distingue por 1 ponto acima (fa) vs 2 pontos acima (qa)?",
            "exp": "Fa (فَ) tem 1 ponto acima, enquanto Qaf (قَ) tem 2 pontos acima."
        },
        "IQ1-08": {
            "q": "Qual é a ordem precisa dos sons para essas três letras?",
            "exp": "Syin (3 pontos), Shad (pesada, sem ponto), Dhad (pesada, 1 ponto)."
        },
        "IQ1-09": {
            "q": "De onde se origina o makhraj da letra Ha (هَـ)?",
            "opts": [
                "Base da garganta (ressonância profunda do peito)",
                "Ponta da língua tocando os dentes superiores",
                "Fechamento firme de ambos os lábios",
                "Cavidade nasal com zumbido"
            ],
            "exp": "O Ha grande (هَـ) origina-se da parte mais profunda da base da garganta."
        },
        "IQ1-10": {
            "q": "Por quantos tempos cada letra Fathah isolada deve ser lida em todas as páginas do Iqro Vol. 1?",
            "opts": [
                "2 tempos longos",
                "1 tempo curto e firme",
                "4 tempos oscilantes",
                "6 tempos completos"
            ],
            "exp": "Todas as letras curtas com Fathah no Iqro 1 devem ser lidas concisamente em 1 tempo."
        },
        "IQ2-01": {
            "q": "Qual é a leitura correta para esta palavra ligada de três letras?",
            "exp": "Nun (1 ponto acima), Ba (1 ponto abaixo), Ta (2 pontos acima) -> nabata."
        },
        "IQ2-02": {
            "q": "Qual grupo lista as 6 letras Hijaiyah que NÃO podem se ligar à esquerda com a letra seguinte?",
            "exp": "Alif, Dal, Dzal, Ra, Za e Wawu só se unem pela direita e nunca se ligam à esquerda."
        },
        "IQ2-03": {
            "q": "Quais três letras isoladas formam a palavra ligada كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "A forma inicial كـ é Kaf, seguida por Ta (ـتـ) e Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Na palavra قَالَ, qual sílaba é prolongada por 2 tempos (Mad Thabi‘i)?",
            "opts": [
                "Apenas a sílaba final (la)",
                "Ambas as sílabas são lidas curtas",
                "Ambas as sílabas são lidas longas",
                "A sílaba inicial (qā)"
            ],
            "exp": "Alif mudo após Qaf com Fathah alonga qā para 2 tempos enquanto la permanece 1 tempo."
        },
        "IQ2-05": {
            "q": "Por quantos tempos o sinal Fathah vertical é lido em palavras como هٰذَا e ذٰلِكَ?",
            "opts": [
                "2 tempos (equivalente a Mad Alif)",
                "1 tempo curto",
                "5 tempos completos",
                "6 tempos completos"
            ],
            "exp": "Um Fathah vertical equivale a um alongamento Mad Thabi'i de 2 tempos."
        },
        "IQ2-06": {
            "q": "Qual pronúncia posiciona corretamente o alongamento de 2 tempos em جَاهَدَ?",
            "opts": [
                "jahadā (longo no final)",
                "jāhada (longo no início)",
                "jahāda (longo no meio)",
                "jāhādā (longo no início e no final)"
            ],
            "exp": "Jā (2 tempos com Alif), ha (1 tempo), da (1 tempo)."
        },
        "IQ2-07": {
            "q": "Qual é a letra do meio na palavra ligada جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Quando ligada no meio, 'Ain fecha-se em um laço triangular (ـعـ)."
        },
        "IQ2-08": {
            "q": "Por que as letras em رَزَقَ são escritas separadas em vez de ligadas?",
            "opts": [
                "Letras de alongamento Mad",
                "Letras de rebote Qalqalah",
                "Letras de fusão Idgham",
                "Letras que não se ligam à esquerda"
            ],
            "exp": "Tanto Ra quanto Za não conseguem se conectar à letra seguinte à esquerda."
        },
        "IQ2-09": {
            "q": "Qual opção mostra a escrita ligada correta para essas letras?",
            "exp": "Shad liga-se a Alif, Alif corta antes de Ha, e Ha liga-se a Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Qual erro comum de leitura deve ser evitado ao pronunciar كَانَ?",
            "opts": [
                "Sustentar kā por 2 tempos",
                "Prolongar acidentalmente o na final",
                "Ler na com firmeza em 1 tempo",
                "Pronunciar kā com articulação leve"
            ],
            "exp": "Apenas kā tem Alif Mad (2 tempos); o na final tem Fathah curto e fica em 1 tempo."
        },
        "IQ3-01": {
            "q": "Qual é a pronúncia correta desta palavra?",
            "exp": "Todas as três sílabas são curtas (1 tempo cada): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Em قِيلَ, qual papel desempenha o Ya mudo (يْ) após Kasrah?",
            "opts": [
                "Marcador de pausa obrigatória (Waqaf)",
                "Alonga a vogal 'i' para 2 tempos (Mad)",
                "Ativa o rebote Qalqalah",
                "Dobra a consoante seguinte"
            ],
            "exp": "Kasrah seguido de Ya mudo cria um Mad Thabi'i de 2 tempos ('ī')."
        },
        "IQ3-03": {
            "q": "Qual leitura corresponde à sequência de Dhammah, Kasrah e Fathah em رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Em يَقُولُ, qual sílaba é sustentada por 2 tempos?",
            "opts": [
                "ya",
                "lu",
                "Todas as sílabas",
                "qū"
            ],
            "exp": "Dhammah mais Wawu mudo alonga a sílaba qū para 2 tempos."
        },
        "IQ3-05": {
            "q": "Por quanto tempo são alongados o Dhammah invertido (ـٗ) e o Kasrah vertical (ـٖ)?",
            "opts": [
                "2 tempos (Mad Shilah)",
                "1 tempo curto",
                "4 tempos",
                "6 tempos"
            ],
            "exp": "Dhammah invertido e Kasrah vertical indicam um alongamento de 2 tempos."
        },
        "IQ3-06": {
            "q": "Qual é a função do Alif mudo final após Wawu em verbos no plural como كَفَرُوا e عَمِلُوا?",
            "opts": [
                "Estende a vogal para 4 tempos",
                "Marcador ortográfico de plural (Alif Far'iyah, mudo)",
                "Pronunciado como 'a' curto no final",
                "Marca zumbido nasal"
            ],
            "exp": "Alif Far'iyah é mudo; rū e lū permanecem 2 tempos."
        },
        "IQ3-07": {
            "q": "Em نُوحِيهَا, quais são em ordem as três letras Mad consecutivas de 2 tempos?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Como as vogais Kasrah ( ـِ ) e Dhammah ( ـُ ) devem ser pronunciadas?",
            "opts": [
                "Kasrah inclinado para 'e', Dhammah para 'o'",
                "Ambas suavizadas no nariz",
                "Kasrah sempre mantido 2 tempos",
                "'i' puro e claro para Kasrah e 'u' arredondado para Dhammah"
            ],
            "exp": "Mantenha Kasrah claro 'i' e Dhammah arredondado 'u' sem deslizar para 'e' ou 'o'."
        },
        "IQ3-09": {
            "q": "Qual transliteração latina preserva com precisão as sílabas curtas e de 2 tempos de يُجَادِلُونَ?",
            "exp": "Yu (1 tempo), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Qual palavra contém um alongamento Mad Ya de 2 tempos?",
            "exp": "'Azhīmin possui um Ya mudo após Kasrah em Zha."
        },
        "IQ4-01": {
            "q": "Qual é a sequência exata de sons Tanwin nestas três formas?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Qual grupo consiste estritamente nas cinco letras Qalqalah (com rebote) quando levam Sukun?",
            "exp": "As cinco letras Qalqalah estão reunidas em Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Como devem ser pronunciadas as letras com Sukun Lam, Mim e Nun em الْحَمْدُ e أَنْعَمْتَ?",
            "opts": [
                "Com um rebote Qalqalah",
                "Sustentadas por 2 tempos completos",
                "Paradas limpamente sem nenhum rebote",
                "Omitidas em silêncio"
            ],
            "exp": "Nunca faça rebotar consoantes não-Qalqalah como Lam, Mim ou Nun quando mudas."
        },
        "IQ4-04": {
            "q": "Por que خَوْفٌ e بَيْتٌ produzem um som deslizante suave (Harf Lin)?",
            "opts": [
                "Wawu ou Ya Sukun após Dhammah",
                "Wawu ou Ya dobrado no final",
                "Wawu ou Ya Sukun após Kasrah",
                "Wawu ou Ya Sukun após Fathah"
            ],
            "exp": "Fathah seguido de Wawu mudo ou Ya mudo desliza suavemente (Lin)."
        },
        "IQ4-05": {
            "q": "Em يَقْطَعُونَ e يَدْخُلُونَ, qual regra se aplica a Qaf e Dal Sukun no meio da palavra?",
            "opts": [
                "Qalqalah Sughra (rebote leve no meio da palavra)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Uma letra Qalqalah com Sukun no meio de uma palavra é Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Por que Nun Sukun é lido aqui claramente sem zumbido nasal (Izhar Halqi)?",
            "opts": [
                "Precede uma letra Qalqalah",
                "Encontra letras guturais (ء / ع)",
                "Fica no final de um versículo",
                "Leva Tasydid"
            ],
            "exp": "As 6 letras guturais de Izhar Halqi são ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Qual par de expressões aplica AMBAS a regra clara de Izhar Halqi?",
            "exp": "Tanwin ao encontrar letras guturais 'Ain (ع) e Ha (ح) é pronunciado claramente."
        },
        "IQ4-08": {
            "q": "Qual é a leitura latina exata para esta expressão?",
            "exp": "Nun Sukun encontra Ghain (letra gutural), então 'min' é pronunciado claramente sem nasalização."
        },
        "IQ4-09": {
            "q": "Qual letra carrega Sukun em مَسْجِدٌ e deve fluir limpamente sem rebote?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: deixe Sin fluir suavemente com seu sibilo limpo sem rebotar."
        },
        "IQ4-10": {
            "q": "Após fazer rebotar levemente Ba Sukun em يَبْتَغُونَ, qual letra com um ponto acima segue Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na usa Ghain (غ), que tem 1 ponto acima."
        },
        "IQ5-01": {
            "q": "Como o final do versículo حَكِيمًا é pronunciado ao parar (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 tempos)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Parar em Fathatain transforma '-an' em um som '-ā' de 2 tempos (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Ao parar (Waqaf) no final, como soam رَحْمَةً e جَنَّةً?",
            "opts": [
                "rahmatā e jannatā",
                "rahmah e jannah (h soprado)",
                "rahmat e jannat",
                "rahmatan e jannatan"
            ],
            "exp": "Ta Marbuthah (ة) torna-se um Ha silencioso (ـهْ) sempre que você para nele."
        },
        "IQ5-03": {
            "q": "Quais duas letras dobradas exigem segurar a Ghunnah nasal por 2 tempos completos (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ e دّ",
                "لّ e رّ",
                "نّ e مّ",
                "سّ e شّ"
            ],
            "exp": "Nun dobrado (نّ) e Mim dobrado (مّ) sempre carregam retenção nasal de 2 tempos (ex. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Qual par de palavras demonstra claramente Alif Lam Qamariyah vs Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ e الرَّحْمٰنُ",
                "الْقَمَرُ e الْكِتَابُ",
                "النَّاسُ e الضَّالِّينَ",
                "الْقَمَرُ e الشَّمْسُ"
            ],
            "exp": "Al-qamaru pronuncia Lam claramente (Qamariyah), enquanto Asy-syamsu funde Lam em Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Nestes exemplos, Nun Sukun funde-se com um zumbido nasal de 2 tempos devido a qual regra?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin encontrando ي ن م و mistura-se com nasalização de 2 tempos (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Qual é a leitura exata para essas frases de Idgham Bilaghunnah?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (sem nasal)",
                "Mir-rabbihim com nasal de 2 tempos",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Quando Nun Sukun/Tanwin encontra ل ou ر, funda completamente sem nasalização."
        },
        "IQ5-07": {
            "q": "O Lam em Lafaz Allah é lido leve (Tarqiq) aqui porque a vogal anterior é ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Um Kasrah anterior torna o Lam em Allah leve/fino (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Por outro lado, Lafaz Allah é lido pesado (Tafkhim) nestes exemplos porque segue ...",
            "opts": [
                "Kasrah ou Sukun",
                "Kasratain",
                "Apenas Tanwin",
                "Fathah ou Dhammah"
            ],
            "exp": "Um Fathah ou Dhammah anterior torna o Lam em Allah cheio e pesado (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Por quantos tempos a vogal é prolongada antes de pressionar a consoante Tasydid em Mad Lazim?",
            "opts": [
                "6 tempos completos (Mad Lazim)",
                "2 tempos",
                "3 tempos",
                "1 tempo curto"
            ],
            "exp": "Uma letra Mad seguida diretamente por Tasydid na mesma palavra é mantida 6 tempos."
        },
        "IQ5-10": {
            "q": "Quais palavras são exceções em Izhar Mutlaq (Nun Sukun + Ya/Wawu numa só palavra lidos claramente)?",
            "exp": "As quatro palavras de Izhar Mutlaq são Ad-dunyā, Bun-yān, Qin-wān e Shin-wān."
        },
        "IQ6-01": {
            "q": "Trocar Nun Sukun ou Tanwin antes de Ba para um som nasal 'm' de 2 tempos chama-se ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab converte Nun/Tanwin antes de Ba em um som Mim suave com 2 tempos de Ghunnah."
        },
        "IQ6-02": {
            "q": "Como se pronuncia Mim Sukun quando seguido por Wawu ou Fa?",
            "opts": [
                "Ikhfa Syafawi (nasalizado)",
                "Izhar Syafawi (claramente nos lábios)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun ao encontrar Wawu ou Fa deve ser articulado bem claramente nos lábios sem atraso nasal."
        },
        "IQ6-03": {
            "q": "Ao parar no final de qadīr, como a letra final Ra é pronunciada?",
            "opts": [
                "Pesada (Tafkhim)",
                "Com rebote (Qalqalah)",
                "Fina (Tarqiq) porque segue Ya mudo",
                "Mantida com 2 tempos de zumbido nasal"
            ],
            "exp": "Parar em Ra precedido imediatamente por Ya mudo torna o Ra fino (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Com quais durações de tempo as letras de abertura da Surata طه e يس são recitadas?",
            "opts": [
                "Thā (6), Hā (6) e Yā (6), Sīn (2)",
                "Thā (1), Hā (1) e Yā (1), Sīn (1)",
                "Thā (4), Hā (2) e Yā (4), Sīn (6)",
                "Thā (2), Hā (2) e Yā (2), Sīn (6)"
            ],
            "exp": "Letras em حي طهر levam 2 tempos (Thā, Hā, Yā = 2 tempos cada); Sīn (س) leva 6 tempos."
        },
        "IQ6-05": {
            "q": "O que significam os sinais de pausa do Mushaf قلى (Al-Waqfu Aula) e صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = preferível parar; صلى = preferível continuar",
                "قلى = proibido parar; صلى = obrigatório parar",
                "Ambos os sinais exigem parada obrigatória",
                "Ambos os sinais proíbem parar"
            ],
            "exp": "Qif / Al-Waqfu Aula prefere parar; Shil / Al-Washlu Aula prefere continuar sem parar."
        },
        "IQ6-06": {
            "q": "Ao iniciar a recitação (Ibtida’) pelos verbos ادْعُ e اهْدِنَا, quais vogais iniciais se aplicam a Hamzah Washal?",
            "opts": [
                "Id'u e Uhdinā",
                "Ud'u e Ihdinā",
                "Ad'u e Ahdinā",
                "Ud'u e Uhdinā"
            ],
            "exp": "Observe a 3ª letra do verbo: Dhammah começa com 'U', enquanto Kasrah/Fathah começa com 'I'."
        },
        "IQ6-07": {
            "q": "Como se lê um sinal Saktah (سكته) no Alcorão?",
            "opts": [
                "Parar completamente e respirar fundo",
                "Fundir Lam em Ra com som nasal",
                "Pausar em silêncio por ~2 tempos SEM respirar",
                "Estender a vogal anterior por 6 tempos"
            ],
            "exp": "Saktah é uma pausa silenciosa curta (~2 tempos) sem cortar o fôlego antes de continuar."
        },
        "IQ6-08": {
            "q": "Na transmissão Hafs ‘an ‘Ashim, qual palavra exibe Imalah Kubra (inclinando rā para rē)?",
            "exp": "Em QS. Hud: 41, مَجْرٰىهَا é lida com Imalah como 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Com o oval Shifr Mustathil acima do Alif de أَنَا, como é lido ao continuar (Washal)?",
            "opts": [
                "walā ana 'ābidun (ana curto, 1 tempo)",
                "walā anā 'ābidun (anā longo, 2 tempos)",
                "walā anā 'ābidun (anā longo, 4 tempos)",
                "walā an 'ābidun (nun mudo)"
            ],
            "exp": "Shifr Mustathil remove o alongamento do Alif na leitura contínua (washal), mantendo ana em 1 tempo."
        },
        "IQ6-10": {
            "q": "Na Surata Al-Ikhlas, qual regra se aplica à letra final Dal ao parar no fim de ambos os versículos?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (rebote final forte)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Quando uma letra Qalqalah é parada no fim de uma aia (tornada Sukun por Waqaf), ativa Qalqalah Kubra."
        }
    },
    "ru": {
        "IQ1-01": {
            "q": "Как читается следующая цепочка отдельных букв напрямую без называния их имён по буквам?",
            "exp": "1 точка снизу = Ba, 2 точки сверху = Ta, 3 точки сверху = Tsa."
        },
        "IQ1-02": {
            "q": "Какая буква хиджаия с Фатхой не имеет точек и произносится чисто из середины гортани (ha)?",
            "exp": "Буква Ха (حَ) не имеет точек и выходит чисто из середины гортани."
        },
        "IQ1-03": {
            "q": "В какой точной последовательности произносится эта группа букв?",
            "exp": "Даль (без точки), Заль (1 точка), Ра (без точки), За (1 точка)."
        },
        "IQ1-04": {
            "q": "Какая буква ниже относится к твёрдой группе (Исти'ля), отчего её гласный Фатха звучит глубоко и округло?",
            "exp": "Шад (صَ) — возвышенная твёрдая буква, произносимая полнозвучно (sha/sho)."
        },
        "IQ1-05": {
            "q": "Каково правильное последовательное латинское чтение этих трёх букв?",
            "exp": "Справа налево: Дад (ضَ), Та (طَ) и За (ظَ)."
        },
        "IQ1-06": {
            "q": "В чём главное различие между произношением 'Айн (عَ) и Алиф (اَ) в Икра Том 1?",
            "opts": [
                "'Айн тянется 2 такта",
                "'Айн чётко прижимается в середине гортани",
                "'Айн произносится в нос с гунной",
                "У обеих абсолютно одинаковая артикуляция"
            ],
            "exp": "Махрадж 'Айн в отличие от Алифа чётко артикулируется в середине гортани."
        },
        "IQ1-07": {
            "q": "Какая пара имеет одинаковую базовую форму и различается 1 точкой сверху (fa) против 2 точек сверху (qa)?",
            "exp": "Фа (فَ) имеет 1 точку сверху, а Каф (قَ) — 2 точки сверху."
        },
        "IQ1-08": {
            "q": "Каков точный порядок звуков для этих трёх букв?",
            "exp": "Шин (3 точки), Сад (твёрдая, без точек), Дад (твёрдая, 1 точка)."
        },
        "IQ1-09": {
            "q": "Откуда исходит махрадж буквы Ха (هَـ)?",
            "opts": [
                "Основание гортани (глубокий грудной резонанс)",
                "Кончик языка касается верхних зубов",
                "Плотное смыкание обеих губ",
                "Носовая полость с гудящим резонансом"
            ],
            "exp": "Большая Ха (هَـ) исходит из самой глубокой части основания гортани."
        },
        "IQ1-10": {
            "q": "Сколько тактов длится чтение каждой отдельной буквы с Фатхой на всех страницах Икра Том 1?",
            "opts": [
                "2 долгих такта",
                "1 короткий и чёткий такт",
                "4 плавных такта",
                "Полных 6 тактов"
            ],
            "exp": "Все короткие буквы с Фатхой в Икра 1 должны читаться кратко — в 1 такт."
        },
        "IQ2-01": {
            "q": "Каково правильное чтение этого слитного трёхбуквенного слова?",
            "exp": "Нун (1 точка сверху), Ба (1 точка снизу), Та (2 точки сверху) -> nabata."
        },
        "IQ2-02": {
            "q": "Какая группа перечисляет 6 букв хиджаия, которые НЕ могут соединяться влево со следующей буквой?",
            "exp": "Алиф, Даль, Заль, Ра, За и Ваву соединяются только справа и никогда не соединяются влево."
        },
        "IQ2-03": {
            "q": "Какие три отдельные буквы образуют слитное слово كَتَبَ?",
            "opts": [
                "Лям - Та - Ба",
                "Кяф - Нун - Та",
                "Кяф - Та - Ба",
                "Каф - Та - Ба"
            ],
            "exp": "Начальная форма كـ — это Кяф, за ней следуют Та (ـتـ) и Ба (ـب)."
        },
        "IQ2-04": {
            "q": "В слове قَالَ какой слог удлиняется на 2 такта (Мад Табии)?",
            "opts": [
                "Только конечный слог (la)",
                "Оба слога читаются коротко",
                "Оба слога читаются долго",
                "Начальный слог (qā)"
            ],
            "exp": "Беззвучный Алиф после Каф с Фатхой удлиняет qā до 2 тактов, а la остаётся 1 тактом."
        },
        "IQ2-05": {
            "q": "Сколько тактов читается знак вертикальной Фатхи в словах вроде هٰذَا и ذٰلِكَ?",
            "opts": [
                "2 такта (равно Мад Алиф)",
                "1 короткий такт",
                "Полных 5 тактов",
                "Полных 6 тактов"
            ],
            "exp": "Вертикальная Фатха равна 2-тактному удлинению Мад Табии."
        },
        "IQ2-06": {
            "q": "Какое произношение правильно размещает 2-тактное растяжение в جَاهَدَ?",
            "opts": [
                "jahadā (долго в конце)",
                "jāhada (долго в начале)",
                "jahāda (долго в середине)",
                "jāhādā (долго в начале и конце)"
            ],
            "exp": "Jā (2 такта с Алифом), ha (1 такт), da (1 такт)."
        },
        "IQ2-07": {
            "q": "Какая средняя буква находится внутри слитного слова جَعَلَ?",
            "opts": [
                "Ха (ح)",
                "Мим (م)",
                "'Айн (ع)",
                "Гайн (غ)"
            ],
            "exp": "При соединении в середине слова 'Айн замыкается в треугольную петлю (ـعـ)."
        },
        "IQ2-08": {
            "q": "Почему буквы в رَزَقَ пишутся раздельно, а не слитно?",
            "opts": [
                "Буквы удлинения Мад",
                "Отскакивающие буквы Калькаля",
                "Сливающие буквы Идгам",
                "Буквы, не соединяющиеся влево"
            ],
            "exp": "И Ра, и За не могут соединяться со следующей за ними буквой слева."
        },
        "IQ2-09": {
            "q": "Какой вариант показывает правильное слитное написание этих букв?",
            "exp": "Шад соединяется с Алифом, Алиф обрывается перед Ха, а Ха соединяется с Ба -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Какой частой ошибки чтения нужно избегать при произнесении كَانَ?",
            "opts": [
                "Держать kā 2 такта",
                "Случайно удлинить конечное na",
                "Читать na чётко в 1 такт",
                "Произносить kā мягко"
            ],
            "exp": "Только kā имеет Алиф Мад (2 такта); конечное na с короткой Фатхой остаётся 1 тактом."
        },
        "IQ3-01": {
            "q": "Каково правильное произношение этого слова?",
            "exp": "Все три слога короткие (по 1 такту каждый): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Какую роль в قِيلَ играет немая Йа (يْ) после Кясры?",
            "opts": [
                "Знак обязательной паузы (Вакф)",
                "Удлиняет гласный «i» до 2 тактов (Мад)",
                "Вызывает отскок Калькаля",
                "Удваивает следующую согласную"
            ],
            "exp": "Кясра с последующей немой Йа создаёт 2-тактный Мад Табии («ī»)."
        },
        "IQ3-03": {
            "q": "Какое чтение соответствует порядку Даммы, Кясры и Фатхи в رُزِقَ?",
            "exp": "Дамма (ru) - Кясра (zi) - Фатха (qa)."
        },
        "IQ3-04": {
            "q": "В слове يَقُولُ какой слог удерживается 2 такта?",
            "opts": [
                "ya",
                "lu",
                "Все слоги",
                "qū"
            ],
            "exp": "Дамма плюс немая Ваву удлиняет слог qū до 2 тактов."
        },
        "IQ3-05": {
            "q": "На сколько тактов удлиняются перевёрнутая Дамма (ـٗ) и вертикальная Кясра (ـٖ)?",
            "opts": [
                "2 такта (Мад Сыля)",
                "1 короткий такт",
                "4 такта",
                "6 тактов"
            ],
            "exp": "Перевёрнутая Дамма и вертикальная Кясра указывают на 2-тактное удлинение."
        },
        "IQ3-06": {
            "q": "Какова функция немого Алифа на конце после Ваву в глаголах множественного числа вроде كَفَرُوا и عَمِلُوا?",
            "opts": [
                "Продлевает гласный до 4 тактов",
                "Орфографический знак множественного числа (Алиф Фарика, не читается)",
                "Произносится как краткое «a» в конце",
                "Обозначает носовое гудение"
            ],
            "exp": "Алиф Фарика не читается; rū и lū остаются 2 такта."
        },
        "IQ3-07": {
            "q": "В نُوحِيهَا каковы по порядку три подряд идущие 2-тактные буквы Мад?",
            "opts": [
                "Алиф - Ваву - Йа",
                "Йа - Алиф - Ваву",
                "Ваву - Йа - Алиф",
                "Ваву - Алиф - Йа"
            ],
            "exp": "Nū (Ваву) - hī (Йа) - hā (Алиф)."
        },
        "IQ3-08": {
            "q": "Как должны произноситься гласные Кясра ( ـِ ) и Дамма ( ـُ )?",
            "opts": [
                "Кясра с наклоном к «e», Дамма — к «o»",
                "Оба смягчены в нос",
                "Кясра всегда тянется 2 такта",
                "Чистый звонкий «i» для Кясры и округлый «u» для Даммы"
            ],
            "exp": "Сохраняйте чёткий «i» для Кясры и округлый «u» для Даммы, не скатываясь в «e» или «o»."
        },
        "IQ3-09": {
            "q": "Какая латинская транслитерация точно сохраняет короткие и 2-тактные слоги يُجَادِلُونَ?",
            "exp": "Yu (1 такт), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Какое слово содержит 2-тактное удлинение Мад Йа?",
            "exp": "В 'Azhīmin после Кясры на За стоит немая Йа."
        },
        "IQ4-01": {
            "q": "Какова точная последовательность звуков Танвина в этих трёх формах?",
            "exp": "Фатхатайн (-an), Кясратайн (-in), Дамматайн (-un)."
        },
        "IQ4-02": {
            "q": "Какая группа состоит строго из пяти букв Калькаля (отскакивающих) при наличии Сукуна?",
            "exp": "Пять букв Калькаля собраны в формуле Кутбу Джаддин (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Как должны произноситься буквы с Сукуном Лям, Мим и Нун в الْحَمْدُ и أَنْعَمْتَ?",
            "opts": [
                "С отскоком Калькаля",
                "Удерживаться полных 2 такта",
                "Останавливаться чисто без какого-либо отскока",
                "Беззвучно опускаться"
            ],
            "exp": "Никогда не отскакивайте на согласных не-Калькаля, таких как Лям, Мим или Нун, когда они с сукуном."
        },
        "IQ4-04": {
            "q": "Почему خَوْفٌ и بَيْتٌ дают мягкий скользящий звук (Харф Лин)?",
            "opts": [
                "Ваву или Йа Сукун после Даммы",
                "Удвоенные Ваву или Йа в конце",
                "Ваву или Йа Сукун после Кясры",
                "Ваву или Йа Сукун после Фатхи"
            ],
            "exp": "Фатха с последующей немой Ваву или немой Йа мягко скользит (Лин)."
        },
        "IQ4-05": {
            "q": "В يَقْطَعُونَ и يَدْخُلُونَ какое правило применяется к Каф и Даль Сукун в середине слова?",
            "opts": [
                "Калькаля Сугра (лёгкий отскок в середине слова)",
                "Изхар Халки",
                "Идгам Бигунна",
                "Мад Табии"
            ],
            "exp": "Буква Калькаля с Сукуном в середине слова — это Калькаля Сугра."
        },
        "IQ4-06": {
            "q": "Почему Нун Сукун здесь читается чётко без носового гудения (Изхар Халки)?",
            "opts": [
                "Стоит перед буквой Калькаля",
                "Встречает гортанные буквы (ء / ع)",
                "Находится в конце аята",
                "Несёт Ташдид"
            ],
            "exp": "6 гортанных букв Изхар Халки: ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "В какой паре выражений ОБА применяют ясное правило Изхар Халки?",
            "exp": "Танвин перед гортанными буквами 'Айн (ع) и Ха (ح) произносится чётко."
        },
        "IQ4-08": {
            "q": "Каково точное латинское чтение этого выражения?",
            "exp": "Нун Сукун встречает Гайн (гортанную букву), поэтому «min» произносится чётко без назализации."
        },
        "IQ4-09": {
            "q": "Какая буква в مَسْجِدٌ несёт Сукун и должна течь чисто без отскока?",
            "opts": [
                "Син (سْ)",
                "Джим (ج)",
                "Мим (م)",
                "Даль (دٌ)"
            ],
            "exp": "Mas-jidun: дайте Син мягко течь со своим чистым свистом без отскока."
        },
        "IQ4-10": {
            "q": "После лёгкого отскока Ба Сукун в يَبْتَغُونَ какая буква с одной точкой сверху следует за Та?",
            "opts": [
                "'Айн (ع)",
                "Гайн (غ)",
                "Фа (ف)",
                "Ха (خ)"
            ],
            "exp": "В Yab-ta-ghū-na используется Гайн (غ), у которой 1 точка сверху."
        },
        "IQ5-01": {
            "q": "Как произносится конец аята حَكِيمًا при остановке (Вакф)?",
            "opts": [
                "'alīman hakīmā (Мад Ивад 2 такта)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Остановка на Фатхатайн заменяет «-an» на 2-тактный звук «-ā» (Мад Ивад)."
        },
        "IQ5-02": {
            "q": "При остановке (Вакф) в конце как звучат رَحْمَةً и جَنَّةً?",
            "opts": [
                "rahmatā и jannatā",
                "rahmah и jannah (выдыхаемое h)",
                "rahmat и jannat",
                "rahmatan и jannatan"
            ],
            "exp": "Та Марбута (ة) превращается в тихую Ха (ـهْ) каждый раз при остановке на ней."
        },
        "IQ5-03": {
            "q": "Какие две удвоенные буквы требуют удержания носовой Гунны полных 2 такта (Гунна Мушаддада)?",
            "opts": [
                "بّ и دّ",
                "لّ и رّ",
                "نّ и مّ",
                "سّ и شّ"
            ],
            "exp": "Удвоенная Нун (نّ) и удвоенная Мим (مّ) всегда несут 2-тактную носовую задержку (напр., إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Какая пара слов наглядно показывает Алиф Лям Камария против Алиф Лям Шамсия?",
            "opts": [
                "الشَّمْسُ и الرَّحْمٰنُ",
                "الْقَمَرُ и الْكِتَابُ",
                "النَّاسُ и الضَّالِّينَ",
                "الْقَمَرُ и الشَّمْسُ"
            ],
            "exp": "Al-qamaru произносит Лям отчётливо (Камария), а Asy-syamsu сливает Лям с Шин (Шамсия)."
        },
        "IQ5-05": {
            "q": "В этих примерах Нун Сукун сливается с 2-тактным носовым гудением по какому правилу?",
            "opts": [
                "Идгам Бигунна",
                "Идгам Билагунна",
                "Изхар Халки",
                "Калькаля Кубра"
            ],
            "exp": "Нун Сукун/Танвин перед ي ن م و сливается с 2-тактной назализацией (Идгам Бигунна)."
        },
        "IQ5-06": {
            "q": "Каково правильное чтение этих фраз Идгам Билагунна?",
            "opts": [
                "Min-rabbihim и hudan-lilmuttaqīn",
                "Mir-rabbihim и hudal-lilmuttaqīn (без носа)",
                "Mir-rabbihim с 2-тактным носовым",
                "Ming-rabbihim и hudam-lilmuttaqīn"
            ],
            "exp": "Когда Нун Сукун/Танвин встречает ل или ر, сливайте полностью без назализации."
        },
        "IQ5-07": {
            "q": "Лям в Лафаз Аллах здесь читается тонко (Таркик), потому что предшествующая огласовка — ...",
            "opts": [
                "Фатха",
                "Дамма",
                "Кясра",
                "Сукун"
            ],
            "exp": "Предшествующая Кясра делает Лям в слове Аллах лёгкой/тонкой (Таркик)."
        },
        "IQ5-08": {
            "q": "Напротив, Лафаз Аллах в этих примерах читается твёрдо (Тафхим), потому что следует за ...",
            "opts": [
                "Кясрой или Сукуном",
                "Кясратайн",
                "Только Танвин",
                "Фатхой или Даммой"
            ],
            "exp": "Предшествующая Фатха или Дамма делает Лям в слове Аллах полной и твёрдой (Тафхим)."
        },
        "IQ5-09": {
            "q": "На сколько тактов удлиняется гласный перед нажатием на согласную с Ташдидом в Мад Лазим?",
            "opts": [
                "Полных 6 тактов (Мад Лазим)",
                "2 такта",
                "3 такта",
                "1 короткий такт"
            ],
            "exp": "Буква Мад, за которой в одном слове сразу следует Ташдид, тянется 6 тактов."
        },
        "IQ5-10": {
            "q": "Какие слова являются исключениями по Изхар Мутлак (Нун Сукун + Йа/Ваву внутри одного слова читаются ясно)?",
            "exp": "Четыре слова Изхар Мутлак: Ad-dunyā, Bun-yān, Qin-wān и Shin-wān."
        },
        "IQ6-01": {
            "q": "Замена Нун Сукун или Танвина перед Ба на 2-тактный носовой звук «m» называется ...",
            "opts": [
                "Иклаб",
                "Изхар Халки",
                "Идгам Билагунна",
                "Калькаля"
            ],
            "exp": "Иклаб преобразует Нун/Танвин перед Ба в мягкий звук Мим с 2 тактами Гунны."
        },
        "IQ6-02": {
            "q": "Как произносится Мим Сукун, когда за ней следуют Ваву или Фа?",
            "opts": [
                "Ихфа Шафави (с носом)",
                "Изхар Шафави (чётко на губах)",
                "Идгам Мими",
                "Иклаб"
            ],
            "exp": "Мим Сукун перед Ваву или Фа должна артикулироваться предельно чётко на губах без носовой задержки."
        },
        "IQ6-03": {
            "q": "При остановке в конце qadīr как произносится последняя буква Ра?",
            "opts": [
                "Твёрдо (Тафхим)",
                "С отскоком (Калькаля)",
                "Тонко (Таркик), так как идёт после немой Йа",
                "С 2 тактами носового гудения"
            ],
            "exp": "Остановка на Ра непосредственно после немой Йа делает Ра тонкой (Таркик)."
        },
        "IQ6-04": {
            "q": "С какими длительностями тактов читаются начальные буквы сур طه и يس?",
            "opts": [
                "Thā (6), Hā (6) и Yā (6), Sīn (2)",
                "Thā (1), Hā (1) и Yā (1), Sīn (1)",
                "Thā (4), Hā (2) и Yā (4), Sīn (6)",
                "Thā (2), Hā (2) и Yā (2), Sīn (6)"
            ],
            "exp": "Буквы в حي طهر тянутся 2 такта (Thā, Hā, Yā = по 2 такта); Sīn (س) тянется 6 тактов."
        },
        "IQ6-05": {
            "q": "Что означают знаки остановки Мусхафа قلى (Аль-Вакфу Ауля) и صلى (Аль-Васлу Ауля)?",
            "opts": [
                "قلى = предпочтительна остановка; صلى = предпочтительно продолжение",
                "قلى = остановка запрещена; صلى = обязательная остановка",
                "Оба знака требуют обязательной остановки",
                "Оба знака запрещают остановку"
            ],
            "exp": "Киф / Аль-Вакфу Ауля предпочитает паузу; Сыль / Аль-Васлу Ауля предпочитает чтение без остановки."
        },
        "IQ6-06": {
            "q": "Начиная чтение (Ибтида) от глаголов ادْعُ и اهْدِنَا, какие начальные гласные применяются к Хамза Васл?",
            "opts": [
                "Id'u и Uhdinā",
                "Ud'u и Ihdinā",
                "Ad'u и Ahdinā",
                "Ud'u и Uhdinā"
            ],
            "exp": "Смотрите на 3-ю букву глагола: Дамма начинается с «U», а Кясра/Фатха — с «I»."
        },
        "IQ6-07": {
            "q": "Как читается знак Сакта (سكته) в Коране?",
            "opts": [
                "Полностью остановиться и глубоко вдохнуть",
                "Слить Лям в Ра с носовым звуком",
                "Тихо помолчать ~2 такта БЕЗ вдоха",
                "Растянуть предыдущую гласную на 6 тактов"
            ],
            "exp": "Сакта — это чёткая тихая пауза (~2 такта) без разрыва дыхания перед продолжением."
        },
        "IQ6-08": {
            "q": "В передаче Хафс ‘ан ‘Асим в каком слове проявляется Ималя Кубра (наклон rā к rē)?",
            "exp": "В суре Худ: 41 слово مَجْرٰىهَا читается с Ималя как «majrēhā»."
        },
        "IQ6-09": {
            "q": "При овальном Шифр Мустатиль над Алифом أَنَا как оно читается при соединении (Васл)?",
            "opts": [
                "walā ana 'ābidun (краткое ana, 1 такт)",
                "walā anā 'ābidun (долгое anā, 2 такта)",
                "walā anā 'ābidun (долгое anā, 4 такта)",
                "walā an 'ābidun (немая нун)"
            ],
            "exp": "Шифр Мустатиль убирает долготу Алифа при слитном чтении (васл), оставляя ana 1 тактом."
        },
        "IQ6-10": {
            "q": "В суре Аль-Ихлас какое правило применяется к конечной букве Даль при остановке в конце обоих аятов?",
            "opts": [
                "Идгам Билагунна",
                "Калькаля Кубра (сильный конечный отскок)",
                "Ихфа Хакики",
                "Мад Ивад"
            ],
            "exp": "Когда буква Калькаля останавливается в конце аята (становится Сукуном по Вакфу), срабатывает Калькаля Кубра."
        }
    },
    "sv": {
        "IQ1-01": {
            "q": "Hur läser du följande rad fristående bokstäver direkt utan att bokstavera deras namn?",
            "exp": "1 prick under = Ba, 2 prickar ovan = Ta, 3 prickar ovan = Tsa."
        },
        "IQ1-02": {
            "q": "Vilken Hijaiyah-bokstav med Fathah saknar prickar och uttalas rent från mitten av halsen (ha)?",
            "exp": "Bokstaven Ha (حَ) saknar prickar och kommer rent från mitten av halsen."
        },
        "IQ1-03": {
            "q": "I vilken exakt ordning uttalas denna grupp bokstäver?",
            "exp": "Dal (utan prick), Dzal (1 prick), Ra (utan prick), Za (1 prick)."
        },
        "IQ1-04": {
            "q": "Vilken bokstav nedan tillhör den tunga gruppen (Isti‘la) så att dess Fathah-vokal låter djup och rund?",
            "exp": "Shad (صَ) är en upphöjd tung bokstav som uttalas fylligt (sha/sho)."
        },
        "IQ1-05": {
            "q": "Vad är den korrekta latinska läsningen i ordningsföljd för dessa tre bokstäver?",
            "exp": "Från höger till vänster: Dhad (ضَ), Tha (طَ) och Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Vad är huvudskillnaden mellan att uttala 'Ain (عَ) och Alif (اَ) i Iqro Vol. 1?",
            "opts": [
                "'Ain hålls i 2 takter",
                "'Ain trycks tydligt fram i mitten av halsen",
                "'Ain nasaliseras genom näsan",
                "Båda har exakt samma artikulation"
            ],
            "exp": "Makhraj för 'Ain artikuleras tydligt från mitten av halsen, till skillnad från Alif."
        },
        "IQ1-07": {
            "q": "Vilket par delar samma grundform och skiljs åt genom 1 prick ovan (fa) mot 2 prickar ovan (qa)?",
            "exp": "Fa (فَ) har 1 prick ovanför, medan Qaf (قَ) har 2 prickar ovanför."
        },
        "IQ1-08": {
            "q": "Vad är den exakta ljudordningen för dessa tre bokstäver?",
            "exp": "Syin (3 prickar), Shad (tung, utan prick), Dhad (tung, 1 prick)."
        },
        "IQ1-09": {
            "q": "Varifrån kommer makhraj för bokstaven Ha (هَـ)?",
            "opts": [
                "Halsens botten (djup bröstresonans)",
                "Tungspetsen mot övre tänderna",
                "Fast slutning av båda läpparna",
                "Näshålan med summande resonans"
            ],
            "exp": "Stora Ha (هَـ) kommer från den djupaste delen längst ned i halsen."
        },
        "IQ1-10": {
            "q": "Hur många takter lång ska varje enskild Fathah-bokstav läsas på alla sidor i Iqro Vol. 1?",
            "opts": [
                "2 långa takter",
                "1 kort och krispig takt",
                "4 gungande takter",
                "6 hela takter"
            ],
            "exp": "Alla korta Fathah-bokstäver i Iqro 1 måste läsas kortfattat i 1 takt."
        },
        "IQ2-01": {
            "q": "Vad är den rätta läsningen för detta sammansatta trebokstavsord?",
            "exp": "Nun (1 prick ovan), Ba (1 prick under), Ta (2 prickar ovan) -> nabata."
        },
        "IQ2-02": {
            "q": "Vilken grupp listar de 6 Hijaiyah-bokstäver som INTE kan bindas åt vänster till nästa bokstav?",
            "exp": "Alif, Dal, Dzal, Ra, Za och Wawu kan bara fästas från höger och binds aldrig åt vänster."
        },
        "IQ2-03": {
            "q": "Vilka tre fristående bokstäver bildar det sammansatta ordet كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Inledningsformen كـ är Kaf, följt av Ta (ـتـ) och Ba (ـب)."
        },
        "IQ2-04": {
            "q": "I ordet قَالَ, vilken stavelse förlängs i 2 takter (Mad Thabi‘i)?",
            "opts": [
                "Endast slutstavelsen (la)",
                "Båda stavelserna läses korta",
                "Båda stavelserna läses långa",
                "Inledningsstavelsen (qā)"
            ],
            "exp": "Tyst Alif efter Qaf med Fathah förlänger qā till 2 takter medan la förblir 1 takt."
        },
        "IQ2-05": {
            "q": "I hur många takter läses det stående Fathah-tecknet på ord som هٰذَا och ذٰلِكَ?",
            "opts": [
                "2 takter (motsvarar Mad Alif)",
                "1 kort takt",
                "5 hela takter",
                "6 hela takter"
            ],
            "exp": "Ett stående Fathah motsvarar en 2-takts Mad Thabi'i-förlängning."
        },
        "IQ2-06": {
            "q": "Vilket uttal placerar 2-taktsförlängningen korrekt i جَاهَدَ?",
            "opts": [
                "jahadā (lång i slutet)",
                "jāhada (lång i början)",
                "jahāda (lång i mitten)",
                "jāhādā (lång i början och slutet)"
            ],
            "exp": "Jā (2 takter med Alif), ha (1 takt), da (1 takt)."
        },
        "IQ2-07": {
            "q": "Vad är mittbokstaven inuti det sammansatta ordet جَعَلَ?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "När 'Ain binds i mitten sluts det till en trekantig ögla (ـعـ)."
        },
        "IQ2-08": {
            "q": "Varför skrivs bokstäverna i رَزَقَ åtskilda istället för sammanbundna?",
            "opts": [
                "Mad-förlängningsbokstäver",
                "Qalqalah-studsbokstäver",
                "Idgham-sammansmältningsbokstäver",
                "Bokstäver som inte binder åt vänster"
            ],
            "exp": "Varken Ra eller Za kan binda till bokstaven som följer dem till vänster."
        },
        "IQ2-09": {
            "q": "Vilket alternativ visar rätt sammanbunden skrift för dessa bokstäver?",
            "exp": "Shad binds till Alif, Alif bryter före Ha och Ha binds till Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Vilket vanligt läsfel måste undvikas när man uttalar كَانَ?",
            "opts": [
                "Att hålla kā i 2 takter",
                "Att oavsiktligt förlänga sista na",
                "Att läsa na distinkt i 1 takt",
                "Att uttala kā med lätt artikulation"
            ],
            "exp": "Endast kā har Alif Mad (2 takter); sista na har kort Fathah och förblir 1 takt."
        },
        "IQ3-01": {
            "q": "Vad är det rätta uttalet av detta ord?",
            "exp": "Alla tre stavelserna är korta (1 takt vardera): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Vilken roll fyller tyst Ya (يْ) efter Kasrah i قِيلَ?",
            "opts": [
                "Obligatoriskt stopptecken (Waqaf)",
                "Förlänger 'i'-vokalen till 2 takter (Mad)",
                "Utlöser Qalqalah-studs",
                "Dubblerar nästa konsonant"
            ],
            "exp": "Kasrah följt av tyst Ya skapar en 2-takts Mad Thabi'i ('ī')."
        },
        "IQ3-03": {
            "q": "Vilken läsning stämmer med ordningen Dhammah, Kasrah och Fathah i رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Vilken stavelse hålls i 2 takter i يَقُولُ?",
            "opts": [
                "ya",
                "lu",
                "Alla stavelser",
                "qū"
            ],
            "exp": "Dhammah plus tyst Wawu förlänger stavelsen qū till 2 takter."
        },
        "IQ3-05": {
            "q": "Hur länge förlängs omvänd Dhammah (ـٗ) och stående Kasrah (ـٖ)?",
            "opts": [
                "2 takter (Mad Shilah)",
                "1 kort takt",
                "4 takter",
                "6 takter"
            ],
            "exp": "Omvänd Dhammah och stående Kasrah anger en 2-taktsförlängning."
        },
        "IQ3-06": {
            "q": "Vad är funktionen hos den tysta avslutande Alif efter Wawu i pluralverb som كَفَرُوا och عَمِلُوا?",
            "opts": [
                "Förlänger vokalen till 4 takter",
                "Pluralstavningstecken (Alif Far'iyah, tyst)",
                "Uttalas som ett kort 'a' i slutet",
                "Markerar nasalt summande"
            ],
            "exp": "Alif Far'iyah är tyst; rū och lū förblir 2 takter."
        },
        "IQ3-07": {
            "q": "Vilka är i tur och ordning de tre på varandra följande 2-takts Mad-bokstäverna i نُوحِيهَا?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Hur måste vokalerna Kasrah ( ـِ ) och Dhammah ( ـُ ) uttalas?",
            "opts": [
                "Kasrah lutad mot 'e', Dhammah lutad mot 'o'",
                "Båda mjukade inuti näsan",
                "Kasrah hålls alltid i 2 takter",
                "Rent krispigt 'i' för Kasrah och runt 'u' för Dhammah"
            ],
            "exp": "Håll Kasrah distinkt 'i' och Dhammah runt 'u' utan att glida mot 'e' eller 'o'."
        },
        "IQ3-09": {
            "q": "Vilken latinsk transkription bevarar korrekt de korta och 2-takts stavelserna i يُجَادِلُونَ?",
            "exp": "Yu (1 takt), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Vilket ord innehåller en 2-takts Mad Ya-förlängning?",
            "exp": "'Azhīmin har en tyst Ya efter Kasrah på Zha."
        },
        "IQ4-01": {
            "q": "Vad är den exakta ordningen av Tanwin-ljud i dessa tre former?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Vilken grupp består strikt av de fem Qalqalah-bokstäverna (studsande) när de har Sukun?",
            "exp": "De fem Qalqalah-bokstäverna samlas i Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Hur bör Sukun-bokstäverna Lam, Mim och Nun uttalas i الْحَمْدُ och أَنْعَمْتَ?",
            "opts": [
                "Med en Qalqalah-studs",
                "Hålls i 2 hela takter",
                "Stannade rent utan någon studs",
                "Tyst utelämnade"
            ],
            "exp": "Studsa aldrig icke-Qalqalah-konsonanter som Lam, Mim eller Nun när de är stumma."
        },
        "IQ4-04": {
            "q": "Varför ger خَوْفٌ och بَيْتٌ ett mjukt glidande ljud (Harf Lin)?",
            "opts": [
                "Wawu eller Ya Sukun efter Dhammah",
                "Dubblerad Wawu eller Ya i slutet",
                "Wawu eller Ya Sukun efter Kasrah",
                "Wawu eller Ya Sukun efter Fathah"
            ],
            "exp": "Fathah följd av tyst Wawu eller tyst Ya glider mjukt (Lin)."
        },
        "IQ4-05": {
            "q": "Vilken regel gäller för Qaf och Dal Sukun mitt i ordet i يَقْطَعُونَ och يَدْخُلُونَ?",
            "opts": [
                "Qalqalah Sughra (lätt studs mitt i ordet)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "En Qalqalah-bokstav med Sukun mitt i ett ord är Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Varför läses Nun Sukun här tydligt utan nasalt summande (Izhar Halqi)?",
            "opts": [
                "Den föregår en Qalqalah-bokstav",
                "Den möter halsbokstäver (ء / ع)",
                "Den står i slutet av en vers",
                "Den bär Tasydid"
            ],
            "exp": "De 6 halsbokstäverna för Izhar Halqi är ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Vilket fraspar tillämpar BÅDA den tydliga Izhar Halqi-regeln?",
            "exp": "Tanwin som möter halsbokstäverna 'Ain (ع) och Ha (ح) uttalas tydligt."
        },
        "IQ4-08": {
            "q": "Vad är den korrekta latinska läsningen för denna fras?",
            "exp": "Nun Sukun möter Ghain (halsbokstav), så 'min' uttalas tydligt utan nasalisering."
        },
        "IQ4-09": {
            "q": "Vilken bokstav bär Sukun i مَسْجِدٌ och måste flyta rent utan studs?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: låt Sin flyta mjukt med sitt rena väsljud utan att studsa."
        },
        "IQ4-10": {
            "q": "Efter att ha studsat Ba Sukun lätt i يَبْتَغُونَ, vilken bokstav med en prick ovan följer Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na använder Ghain (غ), som bär 1 prick ovan."
        },
        "IQ5-01": {
            "q": "Hur uttalas versslutet حَكِيمًا när man stannar (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 takter)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Att pausa på Fathatain ändrar '-an' till ett 2-takts '-ā'-ljud (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Hur låter رَحْمَةً och جَنَّةً när man stannar (Waqaf) i slutet?",
            "opts": [
                "rahmatā och jannatā",
                "rahmah och jannah (andigt h)",
                "rahmat och jannat",
                "rahmatan och jannatan"
            ],
            "exp": "Ta Marbuthah (ة) blir ett stilla Ha (ـهْ) varje gång du stannar på det."
        },
        "IQ5-03": {
            "q": "Vilka två dubblerade bokstäver kräver att man håller nasal Ghunnah i 2 hela takter (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ och دّ",
                "لّ och رّ",
                "نّ och مّ",
                "سّ och شّ"
            ],
            "exp": "Dubblerad Nun (نّ) och dubblerad Mim (مّ) bär alltid 2-takts nasal hållning (t.ex. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Vilket ordpar visar tydligt Alif Lam Qamariyah mot Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ och الرَّحْمٰنُ",
                "الْقَمَرُ och الْكِتَابُ",
                "النَّاسُ och الضَّالِّينَ",
                "الْقَمَرُ och الشَّمْسُ"
            ],
            "exp": "Al-qamaru uttalar Lam tydligt (Qamariyah), medan Asy-syamsu smälter samman Lam i Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "I dessa exempel smälter Nun Sukun samman med ett 2-takts nasalt summande på grund av vilken regel?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin som möter ي ن م و blandas med 2-takts nasalisering (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Vad är den exakta läsningen för dessa Idgham Bilaghunnah-fraser?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (ingen nasal)",
                "Mir-rabbihim med 2-takts nasal",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "När Nun Sukun/Tanwin möter ل eller ر, smält samman helt utan nasalisering."
        },
        "IQ5-07": {
            "q": "Lam i Lafaz Allah läses lätt (Tarqiq) här eftersom föregående vokal är ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "En föregående Kasrah gör Lam i Allah lätt/tunn (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Omvänt läses Lafaz Allah tungt (Tafkhim) i dessa exempel eftersom det följer efter ...",
            "opts": [
                "Kasrah eller Sukun",
                "Kasratain",
                "Endast Tanwin",
                "Fathah eller Dhammah"
            ],
            "exp": "En föregående Fathah eller Dhammah gör Lam i Allah fyllig och tung (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Hur många takter förlängs vokalen innan man trycker på Tasydid-konsonanten i Mad Lazim?",
            "opts": [
                "6 hela takter (Mad Lazim)",
                "2 takter",
                "3 takter",
                "1 kort takt"
            ],
            "exp": "En Mad-bokstav direkt följd av Tasydid inom ett ord hålls i 6 takter."
        },
        "IQ5-10": {
            "q": "Vilka ord är undantag under Izhar Mutlaq (Nun Sukun + Ya/Wawu i ett ord läses tydligt)?",
            "exp": "De fyra Izhar Mutlaq-orden är Ad-dunyā, Bun-yān, Qin-wān och Shin-wān."
        },
        "IQ6-01": {
            "q": "Att ändra Nun Sukun eller Tanwin före Ba till ett 2-takts nasalt 'm'-ljud kallas ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab omvandlar Nun/Tanwin före Ba till ett lätt Mim-ljud med 2 takter Ghunnah."
        },
        "IQ6-02": {
            "q": "Hur uttalas Mim Sukun när den följs av Wawu eller Fa?",
            "opts": [
                "Ikhfa Syafawi (nasaliserad)",
                "Izhar Syafawi (tydligt på läpparna)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun som möter Wawu eller Fa måste artikuleras extra tydligt på läpparna utan nasal fördröjning."
        },
        "IQ6-03": {
            "q": "Hur uttalas sista bokstaven Ra när man stannar vid slutet av qadīr?",
            "opts": [
                "Tung (Tafkhim)",
                "Studsande (Qalqalah)",
                "Tunn (Tarqiq) eftersom den följer tyst Ya",
                "Hållen med 2 takters nasalt summande"
            ],
            "exp": "Att stanna på Ra direkt föregången av tyst Ya gör Ra tunn (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Med vilka taktlängder reciteras surah-inledningsbokstäverna طه och يس?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Bokstäver i حي طهر tar 2 takter (Thā, Hā, Yā = 2 takter vardera); Sīn (س) tar 6 takter."
        },
        "IQ6-05": {
            "q": "Vad betyder Mushafs paustecken قلى (Al-Waqfu Aula) och صلى (Al-Washlu Aula)?",
            "opts": [
                "قلى = paus rekommenderas; صلى = fortsättning rekommenderas",
                "قلى = förbjudet att pausa; صلى = måste pausa",
                "Båda tecknen kräver obligatoriskt stopp",
                "Båda tecknen förbjuder stopp"
            ],
            "exp": "Qif / Al-Waqfu Aula föredrar att pausa; Shil / Al-Washlu Aula föredrar att fortsätta utan att stanna."
        },
        "IQ6-06": {
            "q": "När man börjar recitationen (Ibtida’) från verben ادْعُ och اهْدِنَا, vilka inledningsvokaler gäller för Hamzah Washal?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "Se på verbets 3:e bokstav: Dhammah börjar med 'U', medan Kasrah/Fathah börjar med 'I'."
        },
        "IQ6-07": {
            "q": "Hur läses ett Saktah-tecken (سكته) i Koranen?",
            "opts": [
                "Stanna helt och ta ett djupt andetag",
                "Smält samman Lam i Ra med nasalt ljud",
                "Pausa tyst i ~2 takter UTAN att andas",
                "Förläng föregående vokal i 6 takter"
            ],
            "exp": "Saktah är en distinkt tyst paus (~2 takter) utan att bryta andningen innan man fortsätter."
        },
        "IQ6-08": {
            "q": "Vilket ord uppvisar Imalah Kubra (lutning av rā mot rē) i Hafs ‘an ‘Ashim-traditionen?",
            "exp": "I QS. Hud: 41 läses مَجْرٰىهَا med Imalah som 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Hur läses أَنَا när man fortsätter (Washal) med den ovala Shifr Mustathil ovanför dess Alif?",
            "opts": [
                "walā ana 'ābidun (kort ana, 1 takt)",
                "walā anā 'ābidun (lång anā, 2 takter)",
                "walā anā 'ābidun (lång anā, 4 takter)",
                "walā an 'ābidun (tyst nun)"
            ],
            "exp": "Shifr Mustathil slopar Alifs längd vid sammanhängande läsning (washal) och håller ana 1 takt."
        },
        "IQ6-10": {
            "q": "Vilken regel gäller i Sura Al-Ikhlas för slutbokstaven Dal när man stannar vid slutet av båda verserna?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (stark slutstuds)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "När en Qalqalah-bokstav pausas vid slutet av en ayah (blir Sukun genom Waqaf) utlöses Qalqalah Kubra."
        }
    },
    "th": {
        "IQ1-01": {
            "q": "คุณอ่านกลุ่มอักษรเดี่ยวต่อไปนี้โดยตรงอย่างไรโดยไม่ต้องสะกดชื่ออักษร?",
            "exp": "1 จุดล่าง = Ba, 2 จุดบน = Ta, 3 จุดบน = Tsa"
        },
        "IQ1-02": {
            "q": "อักษรฮิญาอียะฮ์ตัวใดที่มีสระฟัตฮะฮ์ ไม่มีจุด และออกเสียงใสจากกลางลำคอ (ha)?",
            "exp": "อักษร Ha (حَ) ไม่มีจุดและออกเสียงใสจากกลางลำคอ"
        },
        "IQ1-03": {
            "q": "อักษรกลุ่มนี้เรียงลำดับการออกเสียงที่ถูกต้องอย่างไร?",
            "exp": "Dal (ไม่มีจุด), Dzal (1 จุด), Ra (ไม่มีจุด), Za (1 จุด)"
        },
        "IQ1-04": {
            "q": "อักษรใดด้านล่างอยู่ในกลุ่มเสียงหนา (อิสติอ์ลาอ์) ทำให้เสียงสระฟัตฮะฮ์ทุ้มลึกและกลม?",
            "exp": "Shad (صَ) เป็นอักษรยกเสียงหนาที่ออกเสียงหนักแน่น (sha/sho)"
        },
        "IQ1-05": {
            "q": "คำอ่านอักษรโรมันตามลำดับที่ถูกต้องสำหรับอักษรทั้งสามตัวนี้คือข้อใด?",
            "exp": "จากขวาไปซ้าย: Dhad (ضَ), Tha (طَ) และ Zha (ظَ)"
        },
        "IQ1-06": {
            "q": "ความแตกต่างหลักระหว่างการออกเสียง 'Ain (عَ) และ Alif (اَ) ในอิกเราะอ์ เล่ม 1 คืออะไร?",
            "opts": [
                "'Ain หน่วงไว้ 2 จังหวะ",
                "'Ain กดออกเสียงชัดเจนที่กลางลำคอ",
                "'Ain ขึ้นจมูกผ่านโพรงจมูก",
                "ทั้งสองมีตำแหน่งเกิดเสียงเหมือนกันทุกประการ"
            ],
            "exp": "มัคร็อจญ์ของ 'Ain ออกเสียงชัดเจนจากกลางลำคอ ต่างจาก Alif"
        },
        "IQ1-07": {
            "q": "คู่ใดมีรูปทรงพื้นฐานเหมือนกันและแยกความต่างด้วย 1 จุดบน (fa) กับ 2 จุดบน (qa)?",
            "exp": "Fa (فَ) มี 1 จุดด้านบน ส่วน Qaf (قَ) มี 2 จุดด้านบน"
        },
        "IQ1-08": {
            "q": "ลำดับเสียงที่ถูกต้องของอักษรทั้งสามตัวนี้คือข้อใด?",
            "exp": "Syin (3 จุด), Shad (เสียงหนา ไม่มีจุด), Dhad (เสียงหนา 1 จุด)"
        },
        "IQ1-09": {
            "q": "มัคร็อจญ์ของอักษร Ha (هَـ) เกิดจากส่วนใด?",
            "opts": [
                "โคนลำคอ (เสียงก้องลึกจากหน้าอก)",
                "ปลายลิ้นแตะฟันบน",
                "ปิดริมฝีปากทั้งสองแน่น",
                "โพรงจมูกที่มีเสียงฮัม"
            ],
            "exp": "Ha ใหญ่ (هَـ) เกิดจากส่วนลึกที่สุดบริเวณโคนลำคอ"
        },
        "IQ1-10": {
            "q": "อักษรเดี่ยวที่มีฟัตฮะฮ์ทุกตัวในทุกหน้าของอิกเราะอ์ เล่ม 1 ควรอ่านยาวกี่จังหวะ?",
            "opts": [
                "2 จังหวะยาว",
                "1 จังหวะสั้นและกระชับ",
                "4 จังหวะแกว่ง",
                "เต็ม 6 จังหวะ"
            ],
            "exp": "อักษรฟัตฮะฮ์สั้นทั้งหมดในอิกเราะอ์ 1 ต้องอ่านกระชับใน 1 จังหวะ"
        },
        "IQ2-01": {
            "q": "คำอ่านที่ถูกต้องของคำเชื่อมสามอักษรนี้คือข้อใด?",
            "exp": "Nun (1 จุดบน), Ba (1 จุดล่าง), Ta (2 จุดบน) -> nabata"
        },
        "IQ2-02": {
            "q": "กลุ่มใดแสดงรายการอักษรฮิญาอียะฮ์ 6 ตัวที่ ไม่สามารถ เชื่อมไปทางซ้ายกับอักษรถัดไปได้?",
            "exp": "Alif, Dal, Dzal, Ra, Za และ Wawu เชื่อมจากทางขวาเท่านั้นและไม่เชื่อมไปทางซ้ายเลย"
        },
        "IQ2-03": {
            "q": "อักษรเดี่ยวสามตัวใดประกอบกันเป็นคำเชื่อม كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "รูปต้นคำ كـ คือ Kaf ตามด้วย Ta (ـتـ) และ Ba (ـب)"
        },
        "IQ2-04": {
            "q": "ในคำว่า قَالَ พยางค์ใดที่ลากเสียงยาว 2 จังหวะ (มัด ฏอบีอี)?",
            "opts": [
                "เฉพาะพยางค์ท้าย (la)",
                "ทั้งสองพยางค์อ่านสั้น",
                "ทั้งสองพยางค์อ่านยาว",
                "พยางค์แรก (qā)"
            ],
            "exp": "อลิฟนิ่งหลัง Qaf ที่มีฟัตฮะฮ์ลากเสียง qā เป็น 2 จังหวะ ส่วน la คงไว้ 1 จังหวะ"
        },
        "IQ2-05": {
            "q": "เครื่องหมายฟัตฮะฮ์ตั้งตรงบนคำอย่าง هٰذَا และ ذٰلِكَ อ่านลากยาวกี่จังหวะ?",
            "opts": [
                "2 จังหวะ (เทียบเท่ามัดอลิฟ)",
                "1 จังหวะสั้น",
                "เต็ม 5 จังหวะ",
                "เต็ม 6 จังหวะ"
            ],
            "exp": "ฟัตฮะฮ์ตั้งตรงเทียบเท่าการลากเสียง มัด ฏอบีอี 2 จังหวะ"
        },
        "IQ2-06": {
            "q": "การออกเสียงใดวางตำแหน่งเสียงยาว 2 จังหวะใน جَاهَدَ ได้ถูกต้อง?",
            "opts": [
                "jahadā (ยาวที่ท้ายคำ)",
                "jāhada (ยาวที่ต้นคำ)",
                "jahāda (ยาวที่กลางคำ)",
                "jāhādā (ยาวที่ต้นและท้ายคำ)"
            ],
            "exp": "Jā (2 จังหวะด้วยอลิฟ), ha (1 จังหวะ), da (1 จังหวะ)"
        },
        "IQ2-07": {
            "q": "อักษรตัวกลางในคำเชื่อม جَعَلَ คือตัวใด?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "เมื่อเชื่อมตรงกลางคำ 'Ain จะปิดเป็นวงสามเหลี่ยม (ـعـ)"
        },
        "IQ2-08": {
            "q": "เหตุใดตัวอักษรใน رَزَقَ จึงเขียนแยกกันแทนที่จะเชื่อมติดกัน?",
            "opts": [
                "อักษรลากเสียง มัด",
                "อักษรสะท้อนเสียง กอลกอละฮ์",
                "อักษรกลืนเสียง อิดฆอม",
                "อักษรที่ไม่เชื่อมไปทางซ้าย"
            ],
            "exp": "ทั้ง Ra และ Za ไม่สามารถเชื่อมกับอักษรถัดไปทางซ้ายได้"
        },
        "IQ2-09": {
            "q": "ตัวเลือกใดแสดงการเขียนเชื่อมที่ถูกต้องสำหรับอักษรเหล่านี้?",
            "exp": "Shad เชื่อม Alif, Alif ตัดก่อน Ha และ Ha เชื่อม Ba -> صَاحَبَ"
        },
        "IQ2-10": {
            "q": "ข้อผิดพลาดในการอ่านที่พบบ่อยซึ่งต้องหลีกเลี่ยงเมื่ออ่าน كَانَ คืออะไร?",
            "opts": [
                "การค้าง kā ไว้ 2 จังหวะ",
                "การเผลอลากเสียง na ท้ายคำให้ยาวขึ้น",
                "การอ่าน na กระชับใน 1 จังหวะ",
                "การออกเสียง kā อย่างแผ่วเบา"
            ],
            "exp": "เฉพาะ kā เท่านั้นที่มี Alif Mad (2 จังหวะ); na ท้ายคำมีฟัตฮะฮ์สั้นจึงคงไว้ 1 จังหวะ"
        },
        "IQ3-01": {
            "q": "การออกเสียงที่ถูกต้องของคำนี้คือข้อใด?",
            "exp": "ทั้งสามพยางค์สั้นหมด (พยางค์ละ 1 จังหวะ): sa-mi-‘a"
        },
        "IQ3-02": {
            "q": "ใน قِيلَ อักษร Ya นิ่ง (يْ) หลังกัสเราะฮ์ทำหน้าที่อะไร?",
            "opts": [
                "เครื่องหมายบังคับหยุด (วะกัฟ)",
                "ลากสระ 'i' เป็น 2 จังหวะ (มัด)",
                "ทำให้เกิดเสียงสะท้อน กอลกอละฮ์",
                "ซ้ำพยัญชนะถัดไป"
            ],
            "exp": "กัสเราะฮ์ตามด้วย Ya นิ่งทำให้เกิด มัด ฏอบีอี 2 จังหวะ ('ī')"
        },
        "IQ3-03": {
            "q": "คำอ่านใดตรงกับลำดับ ฎ็อมมะฮ์, กัสเราะฮ์ และ ฟัตฮะฮ์ ใน رُزِقَ?",
            "exp": "ฎ็อมมะฮ์ (ru) - กัสเราะฮ์ (zi) - ฟัตฮะฮ์ (qa)"
        },
        "IQ3-04": {
            "q": "ใน يَقُولُ พยางค์ใดที่ค้างเสียงไว้ 2 จังหวะ?",
            "opts": [
                "ya",
                "lu",
                "ทุกพยางค์",
                "qū"
            ],
            "exp": "ฎ็อมมะฮ์ร่วมกับ Wawu นิ่งทำให้พยางค์ qū ยาว 2 จังหวะ"
        },
        "IQ3-05": {
            "q": "ฎ็อมมะฮ์กลับหัว (ـٗ) และ กัสเราะฮ์ตั้ง (ـٖ) ลากเสียงยาวกี่จังหวะ?",
            "opts": [
                "2 จังหวะ (มัด ศิละฮ์)",
                "1 จังหวะสั้น",
                "4 จังหวะ",
                "6 จังหวะ"
            ],
            "exp": "ฎ็อมมะฮ์กลับหัวและกัสเราะฮ์ตั้งบ่งบอกการลากเสียงยาว 2 จังหวะ"
        },
        "IQ3-06": {
            "q": "Alif นิ่งที่ท้ายคำหลัง Wawu ในคำกริยาพหูพจน์อย่าง كَفَرُوا และ عَمِلُوا มีหน้าที่อะไร?",
            "opts": [
                "ขยายเสียงสระเป็น 4 จังหวะ",
                "เครื่องหมายสะกดพหูพจน์ (Alif Far'iyah, ไม่ออกเสียง)",
                "ออกเสียงเป็น 'a' สั้นตอนท้าย",
                "บอกเสียงขึ้นจมูก"
            ],
            "exp": "Alif Far'iyah ไม่ออกเสียง; rū และ lū คงไว้ 2 จังหวะ"
        },
        "IQ3-07": {
            "q": "ใน نُوحِيهَا อักษร มัด 2 จังหวะสามตัวติดกันตามลำดับคืออะไร?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)"
        },
        "IQ3-08": {
            "q": "สระ กัสเราะฮ์ ( ـِ ) และ ฎ็อมมะฮ์ ( ـُ ) ต้องออกเสียงอย่างไร?",
            "opts": [
                "กัสเราะฮ์เอียงไป 'e', ฎ็อมมะฮ์เอียงไป 'o'",
                "ทั้งคู่อ่อนลงในจมูก",
                "กัสเราะฮ์ลาก 2 จังหวะเสมอ",
                "เสียง 'i' บริสุทธิ์คมชัดสำหรับกัสเราะฮ์ และเสียง 'u' กลมสำหรับฎ็อมมะฮ์"
            ],
            "exp": "รักษากัสเราะฮ์ให้ชัด 'i' และฎ็อมมะฮ์ให้กลม 'u' โดยไม่เพี้ยนไปเป็น 'e' หรือ 'o'"
        },
        "IQ3-09": {
            "q": "คำทับศัพท์อักษรโรมันใดรักษาพยางค์สั้นและ 2 จังหวะของ يُجَادِلُونَ ได้แม่นยำ?",
            "exp": "Yu (1 จังหวะ), jā (2), di (1), lū (2), na (1)"
        },
        "IQ3-10": {
            "q": "คำใดที่มีการลากเสียง มัด ยา 2 จังหวะ?",
            "exp": "'Azhīmin มี Ya นิ่งหลังกัสเราะฮ์บน Zha"
        },
        "IQ4-01": {
            "q": "ลำดับเสียง ตันวีน ที่ถูกต้องในทั้งสามรูปนี้คืออะไร?",
            "exp": "ฟัตฮะตัยนฺ (-an), กัสเราะตัยนฺ (-in), ฎ็อมมะตัยนฺ (-un)"
        },
        "IQ4-02": {
            "q": "กลุ่มใดประกอบด้วยอักษร กอลกอละฮ์ (เสียงสะท้อน) ทั้ง 5 ตัวเท่านั้นเมื่อมีสุกูน?",
            "exp": "อักษรกอลกอละฮ์ 5 ตัวรวมอยู่ใน กุฏบุ ญัดดิน (ق ط ب ج د)"
        },
        "IQ4-03": {
            "q": "อักษรที่มีสุกูน Lam, Mim และ Nun ใน الْحَمْدُ และ أَنْعَمْتَ ควรออกเสียงอย่างไร?",
            "opts": [
                "มีเสียงสะท้อน กอลกอละฮ์",
                "หน่วงไว้เต็ม 2 จังหวะ",
                "หยุดนิ่งอย่างสะอาดโดยไม่มีเสียงสะท้อน",
                "ตัดทิ้งไม่ออกเสียง"
            ],
            "exp": "อย่าให้เสียงสะท้อนเกิดกับพยัญชนะที่ไม่ใช่ กอลกอละฮ์ เช่น Lam, Mim หรือ Nun เมื่อมีสุกูน"
        },
        "IQ4-04": {
            "q": "เหตุใด خَوْفٌ และ بَيْتٌ จึงเกิดเสียงเลื่อนอ่อนนุ่ม (ฮัรฟุล ลีน)?",
            "opts": [
                "Wawu หรือ Ya สุกูนหลังฎ็อมมะฮ์",
                "Wawu หรือ Ya ซ้ำที่ท้ายคำ",
                "Wawu หรือ Ya สุกูนหลังกัสเราะฮ์",
                "Wawu หรือ Ya สุกูนหลังฟัตฮะฮ์"
            ],
            "exp": "ฟัตฮะฮ์ตามด้วย Wawu นิ่งหรือ Ya นิ่งจะเลื่อนเสียงอย่างนุ่มนวล (ลีน)"
        },
        "IQ4-05": {
            "q": "ใน يَقْطَعُونَ และ يَدْخُلُونَ กฎใดใช้กับ Qaf และ Dal สุกูนกลางคำ?",
            "opts": [
                "กอลกอละฮ์ ศุฆรอ (สะท้อนเบาๆ กลางคำ)",
                "อิซฮาร ฮัลกี",
                "อิดฆอม บิฆุนนะฮ์",
                "มัด ฏอบีอี"
            ],
            "exp": "อักษรกอลกอละฮ์ที่มีสุกูนกลางคำคือ กอลกอละฮ์ ศุฆรอ"
        },
        "IQ4-06": {
            "q": "เหตุใด นูน สุกูน ที่นี่จึงอ่านชัดเจนโดยไม่ขึ้นจมูก (อิซฮาร ฮัลกี)?",
            "opts": [
                "อยู่หน้าอักษรกอลกอละฮ์",
                "พบกับอักษรลำคอ (ء / ع)",
                "อยู่ที่ท้ายอายะฮ์",
                "มีเครื่องหมายตัชดีด"
            ],
            "exp": "อักษรลำคอ 6 ตัวของ อิซฮาร ฮัลกี คือ ء هـ ع ح غ خ"
        },
        "IQ4-07": {
            "q": "คู่วลีใดที่ใช้กฎ อิซฮาร ฮัลกี อย่างชัดเจนทั้งคู่?",
            "exp": "ตันวีนที่พบอักษรลำคอ 'Ain (ع) และ Ha (ح) ให้อ่านออกเสียงชัดเจน"
        },
        "IQ4-08": {
            "q": "คำอ่านอักษรโรมันที่ถูกต้องสำหรับวลีนี้คือข้อใด?",
            "exp": "นูน สุกูน พบ Ghain (อักษรลำคอ) ดังนั้น 'min' จึงอ่านชัดเจนโดยไม่ขึ้นจมูก"
        },
        "IQ4-09": {
            "q": "อักษรใดมีสุกูนใน مَسْجِدٌ และต้องไหลเสียงสะอาดโดยไม่สะท้อน?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: ปล่อยให้ Sin ไหลเบาๆ ด้วยเสียงเสียดแทรกที่สะอาดโดยไม่สะท้อน"
        },
        "IQ4-10": {
            "q": "หลังสะท้อน Ba สุกูนเบาๆ ใน يَبْتَغُونَ อักษรมี 1 จุดด้านบนตัวใดตามหลัง Ta?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na ใช้ Ghain (غ) ซึ่งมี 1 จุดด้านบน"
        },
        "IQ5-01": {
            "q": "ท้ายอายะฮ์ حَكِيمًا ออกเสียงอย่างไรเมื่อหยุดอ่าน (วะกัฟ)?",
            "opts": [
                "'alīman hakīmā (มัด อิวัฎ 2 จังหวะ)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "การหยุดบนฟัตฮะตัยนฺเปลี่ยน '-an' เป็นเสียง '-ā' 2 จังหวะ (มัด อิวัฎ)"
        },
        "IQ5-02": {
            "q": "เมื่อหยุดอ่าน (วะกัฟ) ที่ท้ายคำ رَحْمَةً และ جَنَّةً จะออกเสียงอย่างไร?",
            "opts": [
                "rahmatā และ jannatā",
                "rahmah และ jannah (เสียง h พ่นลม)",
                "rahmat และ jannat",
                "rahmatan และ jannatan"
            ],
            "exp": "Ta Marbuthah (ة) จะเปลี่ยนเป็น Ha นิ่ง (ـهْ) ทุกครั้งที่คุณหยุดบนคำนั้น"
        },
        "IQ5-03": {
            "q": "อักษรซ้ำสองตัวใดที่ต้องหน่วงเสียงขึ้นจมูก ฆุนนะฮ์ เต็ม 2 จังหวะ (ฆุนนะฮ์ มุชัชดะดะฮ์)?",
            "opts": [
                "بّ และ دّ",
                "لّ และ رّ",
                "نّ และ مّ",
                "سّ และ شّ"
            ],
            "exp": "Nun ซ้ำ (نّ) และ Mim ซ้ำ (مّ) จะต้องหน่วงเสียงขึ้นจมูก 2 จังหวะเสมอ (เช่น إِنَّ, ثُمَّ)"
        },
        "IQ5-04": {
            "q": "คู่คำใดแสดง Alif Lam Qamariyah เทียบกับ Alif Lam Syamsiyah ได้ชัดเจน?",
            "opts": [
                "الشَّمْسُ และ الرَّحْمٰنُ",
                "الْقَمَرُ และ الْكِتَابُ",
                "النَّاسُ และ الضَّالِّينَ",
                "الْقَمَرُ และ الشَّمْسُ"
            ],
            "exp": "Al-qamaru ออกเสียง Lam ชัดเจน (กอมะรียะฮ์) ส่วน Asy-syamsu กลืน Lam เข้ากับ Syin (ชัมซียะฮ์)"
        },
        "IQ5-05": {
            "q": "ในตัวอย่างเหล่านี้ นูน สุกูน กลืนเสียงพร้อมฮัมขึ้นจมูก 2 จังหวะเพราะกฎใด?",
            "opts": [
                "อิดฆอม บิฆุนนะฮ์",
                "อิดฆอม บิลาฆุนนะฮ์",
                "อิซฮาร ฮัลกี",
                "กอลกอละฮ์ กุบรอ"
            ],
            "exp": "นูน สุกูน/ตันวีน เมื่อพบ ي ن م و จะผสานพร้อมเสียงขึ้นจมูก 2 จังหวะ (อิดฆอม บิฆุนนะฮ์)"
        },
        "IQ5-06": {
            "q": "คำอ่านที่ถูกต้องสำหรับวลี อิดฆอม บิลาฆุนนะฮ์ เหล่านี้คือข้อใด?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (ไม่ขึ้นจมูก)",
                "Mir-rabbihim พร้อมเสียงขึ้นจมูก 2 จังหวะ",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "เมื่อ นูน สุกูน/ตันวีน พบ ل หรือ ر ให้กลืนเสียงทั้งหมดโดยไม่ขึ้นจมูก"
        },
        "IQ5-07": {
            "q": "อักษร Lam ในคำว่า อัลลอฮ์ อ่านเสียงบาง (ตัรฺกีก) ที่นี่เพราะสระก่อนหน้าคือ ...",
            "opts": [
                "ฟัตฮะฮ์",
                "ฎ็อมมะฮ์",
                "กัสเราะฮ์",
                "สุกูน"
            ],
            "exp": "กัสเราะฮ์ที่นำหน้าทำให้ Lam ในคำว่า อัลลอฮ์ อ่านเสียงเบา/บาง (ตัรฺกีก)"
        },
        "IQ5-08": {
            "q": "ในทางกลับกัน คำว่า อัลลอฮ์ อ่านเสียงหนา (ตัฟคีม) ในตัวอย่างเหล่านี้เพราะตามหลัง ...",
            "opts": [
                "กัสเราะฮ์ หรือ สุกูน",
                "กัสเราะตัยนฺ",
                "ตันวีน เท่านั้น",
                "ฟัตฮะฮ์ หรือ ฎ็อมมะฮ์"
            ],
            "exp": "ฟัตฮะฮ์หรือฎ็อมมะฮ์ที่นำหน้าทำให้ Lam ในคำว่า อัลลอฮ์ เต็มและหนา (ตัฟคีม)"
        },
        "IQ5-09": {
            "q": "สระจะถูกลากยาวกี่จังหวะก่อนกดเสียงพยัญชนะที่มี ตัชดีด ใน มัด ลาซิม?",
            "opts": [
                "เต็ม 6 จังหวะ (มัด ลาซิม)",
                "2 จังหวะ",
                "3 จังหวะ",
                "1 จังหวะสั้น"
            ],
            "exp": "อักษร มัด ที่ตามด้วย ตัชดีด ทันทีภายในคำเดียวกันต้องค้างเสียง 6 จังหวะ"
        },
        "IQ5-10": {
            "q": "คำใดบ้างเป็นข้อยกเว้นภายใต้ อิซฮาร มุฏลัก (นูน สุกูน + Ya/Wawu ในคำเดียวกันที่อ่านชัดเจน)?",
            "exp": "คำ อิซฮาร มุฏลัก ทั้งสี่คือ Ad-dunyā, Bun-yān, Qin-wān และ Shin-wān"
        },
        "IQ6-01": {
            "q": "การเปลี่ยน นูน สุกูน หรือ ตันวีน ก่อน Ba เป็นเสียง 'm' ขึ้นจมูก 2 จังหวะเรียกว่า ...",
            "opts": [
                "อิกลาบ",
                "อิซฮาร ฮัลกี",
                "อิดฆอม บิลาฆุนนะฮ์",
                "กอลกอละฮ์"
            ],
            "exp": "อิกลาบ เปลี่ยน Nun/Tanwin ก่อน Ba เป็นเสียง Mim เบาๆ พร้อม ฆุนนะฮ์ 2 จังหวะ"
        },
        "IQ6-02": {
            "q": "มีม สุกูน ออกเสียงอย่างไรเมื่อตามด้วย Wawu หรือ Fa?",
            "opts": [
                "อิคฟาอ์ ชะฟะวี (ขึ้นจมูก)",
                "อิซฮาร ชะฟะวี (ชัดเจนที่ริมฝีปาก)",
                "อิดฆอม มีมี",
                "อิกลาบ"
            ],
            "exp": "มีม สุกูน เมื่อพบ Wawu หรือ Fa ต้องออกเสียงชัดเจนเป็นพิเศษที่ริมฝีปากโดยไม่หน่วงขึ้นจมูก"
        },
        "IQ6-03": {
            "q": "เมื่อหยุดที่ท้ายคำ qadīr อักษร Ra ตัวสุดท้ายออกเสียงอย่างไร?",
            "opts": [
                "เสียงหนา (ตัฟคีม)",
                "สะท้อน (กอลกอละฮ์)",
                "เสียงบาง (ตัรฺกีก) เพราะตามหลัง Ya นิ่ง",
                "ค้างไว้พร้อมเสียงขึ้นจมูก 2 จังหวะ"
            ],
            "exp": "การหยุดบน Ra ที่ตามหลัง Ya นิ่งโดยตรงทำให้ Ra อ่านเสียงบาง (ตัรฺกีก)"
        },
        "IQ6-04": {
            "q": "อักษรเปิดซูเราะฮ์ طه และ يس อ่านด้วยความยาวกี่จังหวะ?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "อักษรใน حي طهر ใช้ 2 จังหวะ (Thā, Hā, Yā = ตัวละ 2 จังหวะ); Sīn (س) ใช้ 6 จังหวะ"
        },
        "IQ6-05": {
            "q": "เครื่องหมายหยุดในมุศฮัฟ قلى (อัล-วะกัฟ เอาลา) และ صلى (อัล-วัศลุ เอาลา) หมายความว่าอย่างไร?",
            "opts": [
                "قلى = หยุดดีกว่า; صلى = อ่านต่อดีกว่า",
                "قلى = ห้ามหยุด; صلى = ต้องหยุด",
                "ทั้งสองเครื่องหมายบังคับให้หยุด",
                "ทั้งสองเครื่องหมายห้ามหยุด"
            ],
            "exp": "กิฟ / อัล-วะกัฟ เอาลา นิยมหยุด; ศิล / อัล-วัศลุ เอาลา นิยมอ่านต่อโดยไม่หยุด"
        },
        "IQ6-06": {
            "q": "เมื่อเริ่มอ่าน (อิบติดาอ์) จากคำกริยา ادْعُ และ اهْدِنَا สระเริ่มต้นใดใช้กับ ฮัมซะฮ์ วะศัล?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "ดูอักษรตัวที่ 3 ของกริยา: ฎ็อมมะฮ์ขึ้นต้นด้วย 'U' ส่วน กัสเราะฮ์/ฟัตฮะฮ์ ขึ้นต้นด้วย 'I'"
        },
        "IQ6-07": {
            "q": "เครื่องหมาย ซักตะฮ์ (سكته) อ่านอย่างไรในอัลกุรอาน?",
            "opts": [
                "หยุดสนิทแล้วสูดลมหายใจลึก",
                "กลืน Lam เข้ากับ Ra พร้อมเสียงขึ้นจมูก",
                "หยุดเงียบ ~2 จังหวะ โดยไม่สูดลมหายใจ",
                "ลากสระก่อนหน้า 6 จังหวะ"
            ],
            "exp": "ซักตะฮ์คือการหยุดเงียบสั้นๆ ที่ชัดเจน (~2 จังหวะ) โดยไม่ขาดลมหายใจก่อนอ่านต่อ"
        },
        "IQ6-08": {
            "q": "ในสายรายงานฮัฟศฺ ‘อัน ‘อาศิม คำใดแสดง อิมาละฮ์ กุบรอ (เอียงเสียง rā เป็น rē)?",
            "exp": "ใน ซูเราะฮ์ ฮูด: 41 คำว่า مَجْرٰىهَا อ่านแบบอิมาละฮ์เป็น 'majrēhā'"
        },
        "IQ6-09": {
            "q": "เมื่อมีวงรี ศิฟรุ มุสตะฏีล เหนือ Alif ของ أَنَا จะอ่านอย่างไรเมื่อเชื่อมต่อ (วะศัล)?",
            "opts": [
                "walā ana 'ābidun (ana สั้น 1 จังหวะ)",
                "walā anā 'ābidun (anā ยาว 2 จังหวะ)",
                "walā anā 'ābidun (anā ยาว 4 จังหวะ)",
                "walā an 'ābidun (nun นิ่ง)"
            ],
            "exp": "ศิฟรุ มุสตะฏีล ตัดความยาวของ Alif เมื่ออ่านต่อเนื่อง (วะศัล) โดยคง ana ไว้ 1 จังหวะ"
        },
        "IQ6-10": {
            "q": "ในซูเราะฮ์ อัล-อิคลาศ กฎใดใช้กับอักษร Dal ตัวสุดท้ายเมื่อหยุดที่ท้ายทั้งสองอายะฮ์?",
            "opts": [
                "อิดฆอม บิลาฆุนนะฮ์",
                "กอลกอละฮ์ กุบรอ (เสียงสะท้อนท้ายคำที่หนักแน่น)",
                "อิคฟาอ์ ฮะกีกี",
                "มัด อิวัฎ"
            ],
            "exp": "เมื่ออักษร กอลกอละฮ์ ถูกหยุดที่ท้ายอายะฮ์ (กลายเป็นสุกูนเพราะวะกัฟ) จะเกิด กอลกอละฮ์ กุบรอ"
        }
    },
    "tr": {
        "IQ1-01": {
            "q": "Aşağıdaki ayrı harf dizisini harf adlarını hecelemeden doğrudan nasıl okursunuz?",
            "exp": "Altta 1 nokta = Ba, üstte 2 nokta = Ta, üstte 3 nokta = Tsa."
        },
        "IQ1-02": {
            "q": "Fethalı hangi Hecaiye harfinin noktası yoktur ve boğazın ortasından berrak biçimde (ha) okunur?",
            "exp": "Ha (حَ) harfi noktasızdır ve boğazın ortasından berrak çıkar."
        },
        "IQ1-03": {
            "q": "Bu harf grubu hangi kesin sırayla telaffuz edilir?",
            "exp": "Dal (noktasız), Dzal (1 nokta), Ra (noktasız), Za (1 nokta)."
        },
        "IQ1-04": {
            "q": "Aşağıdaki hangi harf kalın (İsti‘la) grubuna aittir ve Fetha seslisi derin ve dolgun çıkar?",
            "exp": "Shad (صَ) yükselen kalın bir harftir ve güçlü telaffuz edilir (sha/sho)."
        },
        "IQ1-05": {
            "q": "Bu üç harfin sırasıyla doğru Latin harfli okunuşu nedir?",
            "exp": "Sağdan sola: Dhad (ضَ), Tha (طَ) ve Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "İkro 1. Cilt'te 'Ain (عَ) ile Alif (اَ) telaffuzu arasındaki temel fark nedir?",
            "opts": [
                "'Ain 2 vuruş tutulur",
                "'Ain boğazın ortasında net biçimde bastırılarak çıkarılır",
                "'Ain burundan genizli okunur",
                "İkisinin mahreci tamamen aynıdır"
            ],
            "exp": "Alif'in aksine 'Ain'in mahreci boğazın ortasından açıkça boğumlanır."
        },
        "IQ1-07": {
            "q": "Hangi çift aynı temel şekli paylaşır ve üstte 1 nokta (fa) ile üstte 2 nokta (qa) ile ayırt edilir?",
            "exp": "Fa (فَ) üstünde 1 nokta, Qaf (قَ) ise üstünde 2 nokta taşır."
        },
        "IQ1-08": {
            "q": "Bu üç harfin doğru ses sırası nedir?",
            "exp": "Syin (3 nokta), Shad (kalın, noktasız), Dhad (kalın, 1 nokta)."
        },
        "IQ1-09": {
            "q": "Ha (هَـ) harfinin mahreci nereden çıkar?",
            "opts": [
                "Boğazın dibi (derin göğüs tınısı)",
                "Dil ucunun üst dişlere değmesi",
                "Her iki dudağın sıkıca kapanması",
                "Uğultulu geniz boşluğu"
            ],
            "exp": "Büyük Ha (هَـ) boğazın en derin noktasından/dibinden çıkar."
        },
        "IQ1-10": {
            "q": "İkro 1. Cilt'in tüm sayfalarında her tekli Fetha harfi kaç vuruş uzunluğunda okunmalıdır?",
            "opts": [
                "2 uzun vuruş",
                "1 kısa ve net vuruş",
                "4 salınımlı vuruş",
                "Tam 6 vuruş"
            ],
            "exp": "İkro 1'deki tüm kısa Fetha harfleri 1 vuruşta özlü okunmalıdır."
        },
        "IQ2-01": {
            "q": "Bu üç harfli bitişik kelimenin doğru okunuşu nedir?",
            "exp": "Nun (üstte 1 nokta), Ba (altta 1 nokta), Ta (üstte 2 nokta) -> nabata."
        },
        "IQ2-02": {
            "q": "Hangi grup kendisinden sonra gelen harfe SOLA doğru bitişemeyen 6 Hecaiye harfini listeler?",
            "exp": "Alif, Dal, Dzal, Ra, Za ve Wawu yalnızca sağdan bitişir ve asla sola bitişmez."
        },
        "IQ2-03": {
            "q": "Bitişik كَتَبَ kelimesini hangi üç ayrı harf oluşturur?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Başlangıç şekli كـ Kaf'tır, ardından Ta (ـتـ) ve Ba (ـب) gelir."
        },
        "IQ2-04": {
            "q": "قَالَ kelimesinde hangi hece 2 vuruş uzatılır (Medd-i Tabii)?",
            "opts": [
                "Sadece son hece (la)",
                "Her iki hece kısa okunur",
                "Her iki hece uzun okunur",
                "Başlangıç hecesi (qā)"
            ],
            "exp": "Fethalı Qaf'tan sonraki sakin Alif qā'yı 2 vuruş uzatırken la 1 vuruş kalır."
        },
        "IQ2-05": {
            "q": "هٰذَا ve ذٰلِكَ gibi kelimelerdeki dik Fetha işareti kaç vuruş okunur?",
            "opts": [
                "2 vuruş (Med Alif'e eşit)",
                "1 kısa vuruş",
                "Tam 5 vuruş",
                "Tam 6 vuruş"
            ],
            "exp": "Dik Fetha 2 vuruşluk Medd-i Tabii uzatmasına eşittir."
        },
        "IQ2-06": {
            "q": "Hangi telaffuz جَاهَدَ kelimesindeki 2 vuruşluk uzatmayı doğru yere koyar?",
            "opts": [
                "jahadā (sonda uzun)",
                "jāhada (başta uzun)",
                "jahāda (ortada uzun)",
                "jāhādā (başta ve sonda uzun)"
            ],
            "exp": "Jā (Alif ile 2 vuruş), ha (1 vuruş), da (1 vuruş)."
        },
        "IQ2-07": {
            "q": "Bitişik جَعَلَ kelimesinin ortasındaki harf nedir?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Ortada bitiştiğinde 'Ain kapalı üçgen bir halka (ـعـ) olur."
        },
        "IQ2-08": {
            "q": "رَزَقَ içindeki harfler neden bitişik yerine ayrı yazılır?",
            "opts": [
                "Med uzatma harfleri",
                "Kalkale sıçrama harfleri",
                "İdgam birleştirme harfleri",
                "Sola bitişmeyen harfler"
            ],
            "exp": "Hem Ra hem Za solundaki sonraki harfe bitişemez."
        },
        "IQ2-09": {
            "q": "Hangi seçenek bu harflerin doğru bitişik yazımını gösterir?",
            "exp": "Shad Alif'e bitişir, Alif Ha'dan önce ayrılır ve Ha Ba'ya bitişir -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "كَانَ telaffuz edilirken kaçınılması gereken yaygın okuma hatası nedir?",
            "opts": [
                "kā'yı 2 vuruş tutmak",
                "Sondaki na'yı yanlışlıkla uzatmak",
                "na'yı 1 vuruşta net okumak",
                "kā'yı ince telaffuz etmek"
            ],
            "exp": "Yalnızca kā'da Alif Med vardır (2 vuruş); sondaki na kısa Fethalıdır ve 1 vuruş kalır."
        },
        "IQ3-01": {
            "q": "Bu kelimenin doğru telaffuzu nedir?",
            "exp": "Üç hecenin tamamı kısadır (her biri 1 vuruş): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "قِيلَ kelimesinde Kesre'den sonraki sakin Ya (يْ) ne rol oynar?",
            "opts": [
                "Zorunlu durak işareti (Vakıf)",
                "'i' seslisini 2 vuruş uzatır (Med)",
                "Kalkale sıçramasını tetikler",
                "Sonraki ünsüzü şeddeler"
            ],
            "exp": "Kesre ardından gelen sakin Ya 2 vuruşluk Medd-i Tabii ('ī') oluşturur."
        },
        "IQ3-03": {
            "q": "Hangi okunuş رُزِقَ kelimesindeki Damme, Kesre ve Fetha sırasıyla uyumludur?",
            "exp": "Damme (ru) - Kesre (zi) - Fetha (qa)."
        },
        "IQ3-04": {
            "q": "يَقُولُ kelimesinde hangi hece 2 vuruş tutulur?",
            "opts": [
                "ya",
                "lu",
                "Tüm heceler",
                "qū"
            ],
            "exp": "Damme ile sakin Wawu, qū hecesini 2 vuruş uzatır."
        },
        "IQ3-05": {
            "q": "Ters Damme (ـٗ) ve dik Kesre (ـٖ) kaç vuruş uzatılır?",
            "opts": [
                "2 vuruş (Medd-i Sıla)",
                "1 kısa vuruş",
                "4 vuruş",
                "6 vuruş"
            ],
            "exp": "Ters Damme ve dik Kesre 2 vuruşluk uzatmayı gösterir."
        },
        "IQ3-06": {
            "q": "كَفَرُوا ve عَمِلُوا gibi çoğul fiillerde Wawu'dan sonraki okunmayan Alif'in işlevi nedir?",
            "opts": [
                "Sesliyi 4 vuruş uzatır",
                "Çoğul yazım işareti (Elif-i Farika, okunmaz)",
                "Sonda kısa 'a' olarak telaffuz edilir",
                "Geniz uğultusunu işaretler"
            ],
            "exp": "Elif-i Farika okunmaz; rū ve lū 2 vuruş kalır."
        },
        "IQ3-07": {
            "q": "نُوحِيهَا kelimesinde sırayla ardışık gelen üç 2 vuruşluk Med harfi nedir?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Kesre ( ـِ ) ve Damme ( ـُ ) ünlüleri nasıl telaffuz edilmelidir?",
            "opts": [
                "Kesre 'e'ye, Damme 'o'ya eğilimli",
                "İkisi de genizde yumuşatılmış",
                "Kesre daima 2 vuruş tutulur",
                "Kesre için saf net 'i', Damme için yuvarlak 'u'"
            ],
            "exp": "'e' veya 'o'ya kaymadan Kesre'yi net 'i', Damme'yi yuvarlak 'u' olarak koruyun."
        },
        "IQ3-09": {
            "q": "Hangi Latin harfli aktarım يُجَادِلُونَ kelimesinin kısa ve 2 vuruşluk hecelerini doğru korur?",
            "exp": "Yu (1 vuruş), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Hangi kelimede 2 vuruşluk Med Ya uzatması vardır?",
            "exp": "'Azhīmin kelimesinde Zha üzerindeki Kesre'den sonra sakin Ya vardır."
        },
        "IQ4-01": {
            "q": "Bu üç biçimdeki Tenvin seslerinin kesin sırası nedir?",
            "exp": "Fethateyn (-an), Kesreteyn (-in), Dammeteyn (-un)."
        },
        "IQ4-02": {
            "q": "Hangi grup yalnızca Sükun aldığında sıçrayan beş Kalkale harfinden oluşur?",
            "exp": "Beş Kalkale harfi Kutbu Cedd (ق ط ب ج د) içinde toplanmıştır."
        },
        "IQ4-03": {
            "q": "الْحَمْدُ ve أَنْعَمْتَ kelimelerindeki Sükunlu Lam, Mim ve Nun nasıl telaffuz edilmelidir?",
            "opts": [
                "Kalkale sıçramasıyla",
                "Tam 2 vuruş tutularak",
                "Hiç sıçratmadan net biçimde durdurularak",
                "Okunmadan düşürülerek"
            ],
            "exp": "Sakin haldeki Lam, Mim veya Nun gibi Kalkale dışı ünsüzleri asla sıçratmayın."
        },
        "IQ4-04": {
            "q": "خَوْفٌ ve بَيْتٌ neden yumuşak kayan bir ses (Harf-i Lin) üretir?",
            "opts": [
                "Damme'den sonra Wawu veya Ya Sükun",
                "Sonda şeddeli Wawu veya Ya",
                "Kesre'den sonra Wawu veya Ya Sükun",
                "Fetha'dan sonra Wawu veya Ya Sükun"
            ],
            "exp": "Fetha ardından sakin Wawu veya sakin Ya yumuşakça kayar (Lin)."
        },
        "IQ4-05": {
            "q": "يَقْطَعُونَ ve يَدْخُلُونَ kelimelerinde kelime ortasındaki Qaf ve Dal Sükun için hangi kural geçerlidir?",
            "opts": [
                "Kalkale-i Suğra (kelime ortasında hafif sıçrama)",
                "İzhar Halki",
                "İdgam Bighunnah",
                "Medd-i Tabii"
            ],
            "exp": "Kelime ortasında Sükun taşıyan Kalkale harfi Kalkale-i Suğra'dır."
        },
        "IQ4-06": {
            "q": "Burada Nun Sükun neden geniz uğultusu olmadan açıkça okunur (İzhar Halki)?",
            "opts": [
                "Bir Kalkale harfinden önce gelir",
                "Boğaz harfleriyle (ء / ع) karşılaşır",
                "Ayet sonunda yer alır",
                "Şedde taşır"
            ],
            "exp": "İzhar Halki'nin 6 boğaz harfi ء هـ ع ح غ خ harfleridir."
        },
        "IQ4-07": {
            "q": "Hangi ifade çiftinin HER İKİSİ DE açık İzhar Halki kuralını uygular?",
            "exp": "Boğaz harfleri 'Ain (ع) ve Ha (ح) ile karşılaşan Tenvin açıkça okunur."
        },
        "IQ4-08": {
            "q": "Bu ifadenin doğru Latin harfli okunuşu nedir?",
            "exp": "Nun Sükun Ghain (boğaz harfi) ile karşılaşır; bu yüzden 'min' genizsiz açık okunur."
        },
        "IQ4-09": {
            "q": "مَسْجِدٌ kelimesinde hangi harf Sükun taşır ve sıçramadan temiz akmalıdır?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: Sin'i sıçratmadan temiz ıslık sesiyle yumuşakça akıtın."
        },
        "IQ4-10": {
            "q": "يَبْتَغُونَ kelimesinde Ba Sükun'u hafifçe sıçrattıktan sonra Ta'yı takip eden üstte tek noktalı harf hangisidir?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na üstünde 1 nokta bulunan Ghain (غ) harfini kullanır."
        },
        "IQ5-01": {
            "q": "Ayet sonu حَكِيمًا durulduğunda (Vakıf) nasıl telaffuz edilir?",
            "opts": [
                "'alīman hakīmā (Medd-i İvaz 2 vuruş)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Fethateyn üzerinde durmak '-an' sesini 2 vuruşluk '-ā' sesine (Medd-i İvaz) çevirir."
        },
        "IQ5-02": {
            "q": "Sonda durulduğunda (Vakıf) رَحْمَةً ve جَنَّةً nasıl duyulur?",
            "opts": [
                "rahmatā ve jannatā",
                "rahmah ve jannah (nefesli h)",
                "rahmat ve jannat",
                "rahmatan ve jannatan"
            ],
            "exp": "Ta Marbuta (ة) üzerinde her durduğunuzda sessiz Ha'ya (ـهْ) dönüşür."
        },
        "IQ5-03": {
            "q": "Hangi iki şeddeli harf geniz Gunnesi'ni tam 2 vuruş tutmayı gerektirir (Gunne-i Müşeddede)?",
            "opts": [
                "بّ ve دّ",
                "لّ ve رّ",
                "نّ ve مّ",
                "سّ ve شّ"
            ],
            "exp": "Şeddeli Nun (نّ) ve şeddeli Mim (مّ) her zaman 2 vuruş geniz tutuşu taşır (ör. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Hangi kelime çifti Elif Lam Kameriyye ile Elif Lam Şemsiyye'yi açıkça gösterir?",
            "opts": [
                "الشَّمْسُ ve الرَّحْمٰنُ",
                "الْقَمَرُ ve الْكِتَابُ",
                "النَّاسُ ve الضَّالِّينَ",
                "الْقَمَرُ ve الشَّمْسُ"
            ],
            "exp": "Al-qamaru Lam'ı açık okur (Kameriyye), Asy-syamsu ise Lam'ı Syin'e katar (Şemsiyye)."
        },
        "IQ5-05": {
            "q": "Bu örneklerde Nun Sükun hangi kural nedeniyle 2 vuruş geniz uğultusuyla birleşir?",
            "opts": [
                "İdgam Bighunnah",
                "İdgam Bilaghunnah",
                "İzhar Halki",
                "Kalkale-i Kübra"
            ],
            "exp": "ي ن م و ile karşılaşan Nun Sükun/Tenvin 2 vuruş genizle birleşir (İdgam Bighunnah)."
        },
        "IQ5-06": {
            "q": "Bu İdgam Bilaghunnah ifadelerinin doğru okunuşu nedir?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (genizsiz)",
                "2 vuruş genizle Mir-rabbihim",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Nun Sükun/Tenvin ل veya ر ile karşılaştığında genizsiz tamamen birleşir."
        },
        "IQ5-07": {
            "q": "Burada Lafzatullah'taki Lam ince (Tarkik) okunur çünkü önceki hareke ...",
            "opts": [
                "Fetha",
                "Damme",
                "Kesre",
                "Sükun"
            ],
            "exp": "Önceki Kesre, Allah kelimesindeki Lam'ı ince/hafif (Tarkik) yapar."
        },
        "IQ5-08": {
            "q": "Tersine, bu örneklerde Lafzatullah kalın (Tefhim) okunur çünkü ... ardından gelir.",
            "opts": [
                "Kesre veya Sükun",
                "Kesreteyn",
                "Yalnızca Tenvin",
                "Fetha veya Damme"
            ],
            "exp": "Önceki Fetha veya Damme, Allah kelimesindeki Lam'ı dolgun ve kalın (Tefhim) yapar."
        },
        "IQ5-09": {
            "q": "Medd-i Lazım'da Şeddeli ünsüze basmadan önce ünlü kaç vuruş uzatılır?",
            "opts": [
                "Tam 6 vuruş (Medd-i Lazım)",
                "2 vuruş",
                "3 vuruş",
                "1 kısa vuruş"
            ],
            "exp": "Tek kelime içinde hemen ardından Şedde gelen Med harfi 6 vuruş tutulur."
        },
        "IQ5-10": {
            "q": "Hangi kelimeler İzhar-ı Mutlak (tek kelimede Nun Sükun + Ya/Wawu'nun açık okunması) istisnasıdır?",
            "exp": "Dört İzhar-ı Mutlak kelimesi Ad-dunyā, Bun-yān, Qin-wān ve Shin-wān'dır."
        },
        "IQ6-01": {
            "q": "Ba'dan önce gelen Nun Sükun veya Tenvin'i 2 vuruşluk genizli 'm' sesine çevirmeye ne denir?",
            "opts": [
                "İklab",
                "İzhar Halki",
                "İdgam Bilaghunnah",
                "Kalkale"
            ],
            "exp": "İklab, Ba öncesi Nun/Tenvin'i 2 vuruş Gunne'li hafif Mim sesine çevirir."
        },
        "IQ6-02": {
            "q": "Mim Sükun kendisinden sonra Wawu veya Fa geldiğinde nasıl telaffuz edilir?",
            "opts": [
                "İhfa Şefevi (genizli)",
                "İzhar Şefevi (dudaklarda açıkça)",
                "İdgam Mimi",
                "İklab"
            ],
            "exp": "Wawu veya Fa ile karşılaşan Mim Sükun geniz gecikmesi olmadan dudaklarda ekstra net çıkarılmalıdır."
        },
        "IQ6-03": {
            "q": "qadīr sonunda durulduğunda son Ra harfi nasıl telaffuz edilir?",
            "opts": [
                "Kalın (Tefhim)",
                "Sıçramalı (Kalkale)",
                "Sakin Ya'dan sonra geldiği için ince (Tarkik)",
                "2 vuruş geniz uğultusuyla tutulur"
            ],
            "exp": "Sakin Ya'nın hemen ardından gelen Ra üzerinde durmak Ra'yı ince (Tarkik) yapar."
        },
        "IQ6-04": {
            "q": "Sure başlangıç harfleri طه ve يس hangi vuruş süreleriyle tilavet edilir?",
            "opts": [
                "Thā (6), Hā (6) ve Yā (6), Sīn (2)",
                "Thā (1), Hā (1) ve Yā (1), Sīn (1)",
                "Thā (4), Hā (2) ve Yā (4), Sīn (6)",
                "Thā (2), Hā (2) ve Yā (2), Sīn (6)"
            ],
            "exp": "حي طهر harfleri 2 vuruş alır (Thā, Hā, Yā = her biri 2 vuruş); Sīn (س) 6 vuruş alır."
        },
        "IQ6-05": {
            "q": "Mushaf durak işaretleri قلى (El-Vakfu Evla) ve صلى (El-Vaslu Evla) ne anlama gelir?",
            "opts": [
                "قلى = durmak tercih edilir; صلى = geçmek tercih edilir",
                "قلى = durmak yasaktır; صلى = durmak zorunludur",
                "Her iki işaret zorunlu durak gerektirir",
                "Her iki işaret durmayı yasaklar"
            ],
            "exp": "Kıf / El-Vakfu Evla durmayı tercih eder; Sıl / El-Vaslu Evla durmadan geçmeyi tercih eder."
        },
        "IQ6-06": {
            "q": "ادْعُ ve اهْدِنَا fiillerinden tilavete başlarken (İbtida), Hemze-i Vasl'a hangi başlangıç ünlüleri uygulanır?",
            "opts": [
                "Id'u ve Uhdinā",
                "Ud'u ve Ihdinā",
                "Ad'u ve Ahdinā",
                "Ud'u ve Uhdinā"
            ],
            "exp": "Fiilin 3. harfine bakın: Damme 'U' ile başlarken Kesre/Fetha 'I' ile başlar."
        },
        "IQ6-07": {
            "q": "Kur’an'da Sekte işareti (سكته) nasıl okunur?",
            "opts": [
                "Tamamen durup derin nefes almak",
                "Geniz sesiyle Lam'ı Ra'ya katmak",
                "Nefes ALMADAN ~2 vuruş sessiz duraklamak",
                "Önceki ünlüyü 6 vuruş uzatmak"
            ],
            "exp": "Sekte devam etmeden önce nefesi kesmeden yaklaşık 2 vuruşluk temiz sessiz duraklamadır."
        },
        "IQ6-08": {
            "q": "Hafs ‘an ‘Asım rivayetinde hangi kelime İmale-i Kübra (rā sesini rē'ye eğme) gösterir?",
            "exp": "Hud Suresi 41. ayette مَجْرٰىهَا İmale ile 'majrēhā' olarak okunur."
        },
        "IQ6-09": {
            "q": "أَنَا kelimesindeki Alif üzerinde oval Sıfr-ı Müstatil varken bağlayarak okunduğunda (Vasıl) nasıl okunur?",
            "opts": [
                "walā ana 'ābidun (kısa ana, 1 vuruş)",
                "walā anā 'ābidun (uzun anā, 2 vuruş)",
                "walā anā 'ābidun (uzun anā, 4 vuruş)",
                "walā an 'ābidun (sessiz nun)"
            ],
            "exp": "Sıfr-ı Müstatil sürekli okumada (vasıl) Alif uzatmasını düşürerek ana'yı 1 vuruş tutar."
        },
        "IQ6-10": {
            "q": "İhlas Suresi'nde her iki ayetin sonunda durulduğunda son Dal harfine hangi kural uygulanır?",
            "opts": [
                "İdgam Bilaghunnah",
                "Kalkale-i Kübra (güçlü son sıçrama)",
                "İhfa Hakiki",
                "Medd-i İvaz"
            ],
            "exp": "Ayet sonunda üzerinde durulan (Vakıf ile Sükun olan) Kalkale harfi Kalkale-i Kübra olur."
        }
    },
    "ur": {
        "IQ1-01": {
            "q": "درج ذیل علیحدہ حروف کے سلسلے کو حروف کے نام ہجے کیے بغیر براہِ راست کیسے پڑھتے ہیں؟",
            "exp": "نیچے ۱ نقطہ = با، اوپر ۲ نقطے = تا، اوپر ۳ نقطے = ثا۔"
        },
        "IQ1-02": {
            "q": "زبر (فتحہ) والا کون سا حروفِ تہجی نقطے سے خالی ہے اور حلق کے درمیانی حصے سے صاف ادا ہوتا ہے (حَ)؟",
            "exp": "حرف حا (حَ) بغیر نقطے کا ہے اور حلق کے درمیانی حصے سے صاف نکلتا ہے۔"
        },
        "IQ1-03": {
            "q": "حروف کا یہ مجموعہ کس درست ترتیب سے ادا کیا جاتا ہے؟",
            "exp": "دال (بغیر نقطہ)، ذال (۱ نقطہ)، را (بغیر نقطہ)، زا (۱ نقطہ)۔"
        },
        "IQ1-04": {
            "q": "ذیل میں کون سا حرف پُر (استعلاء) گروہ سے تعلق رکھتا ہے جس سے اس کے زبر کی آواز گہری اور گول ہوتی ہے؟",
            "exp": "صاد (صَ) استعلاء کا موٹا حرف ہے جسے بھرپور انداز سے پڑھا جاتا ہے۔"
        },
        "IQ1-05": {
            "q": "ان تینوں حروف کی ترتیب وار درست رومن ادائیگی کیا ہے؟",
            "exp": "دائیں سے بائیں: ضاد (ضَ)، طا (طَ)، اور ظا (ظَ)۔"
        },
        "IQ1-06": {
            "q": "اقرا جلد ۱ میں عین (عَ) اور الف (اَ) کے تلفظ میں بنیادی فرق کیا ہے؟",
            "opts": [
                "عین کو ۲ حرکات تک کھینچا جاتا ہے",
                "عین حلق کے وسط میں واضح دباؤ سے نکالی جاتی ہے",
                "عین ناک سے غنہ کے ساتھ پڑھی جاتی ہے",
                "دونوں کا مخرج بالکل ایک جیسا ہے"
            ],
            "exp": "الف کے برعکس عین کا مخرج حلق کے درمیانی حصے سے واضح ادا ہوتا ہے۔"
        },
        "IQ1-07": {
            "q": "کس جوڑے کی بنیادی شکل یکساں ہے اور اوپر ۱ نقطے (فَ) بمقابلہ ۲ نقطوں (قَ) سے پہچانا جاتا ہے؟",
            "exp": "فا (فَ) پر اوپر ۱ نقطہ ہے جبکہ قاف (قَ) پر اوپر ۲ نقطے ہیں۔"
        },
        "IQ1-08": {
            "q": "ان تین حروف کی آوازوں کی درست ترتیب کیا ہے؟",
            "exp": "شین (۳ نقطے)، صاد (موٹا، بے نقطہ)، ضاد (موٹا، ۱ نقطہ)۔"
        },
        "IQ1-09": {
            "q": "حرف ہا (هَـ) کا مخرج کہاں سے نکلتا ہے؟",
            "opts": [
                "حلق کی جڑ (سینے سے گہری گونج)",
                "زبان کی نوک اوپری دانتوں سے لگ کر",
                "دونوں ہونٹ مضبوطی سے بند کر کے",
                "ناک کے بانسے میں غنہ کے ساتھ"
            ],
            "exp": "بڑی ہا (هَـ) حلق کے سب سے گہرے حصے یعنی جڑ سے نکلتی ہے۔"
        },
        "IQ1-10": {
            "q": "اقرا جلد ۱ کے تمام صفحات پر زبر والے ہر مفرد حرف کو کتنی حرکات تک پڑھنا چاہیے؟",
            "opts": [
                "۲ لمبی حرکات",
                "۱ مختصر اور واضح حرکت",
                "۴ جھولتی حرکات",
                "مکمل ۶ حرکات"
            ],
            "exp": "اقرا ۱ کے تمام مختصر فتحہ حروف ۱ حرکت میں دوٹوک پڑھے جائیں۔"
        },
        "IQ2-01": {
            "q": "اس تین حرفی جُڑے ہوئے لفظ کی درست قراءت کیا ہے؟",
            "exp": "نون (اوپر ۱ نقطہ)، با (نیچے ۱ نقطہ)، تا (اوپر ۲ نقطے) -> nabata۔"
        },
        "IQ2-02": {
            "q": "کس گروہ میں وہ ۶ حروفِ ہجا درج ہیں جو بائیں جانب اگلے حرف سے نہیں جُڑ سکتے؟",
            "exp": "الف، دال، ذال، را، زا اور واؤ صرف دائیں طرف سے جُڑتے ہیں اور کبھی بائیں طرف نہیں جُڑتے۔"
        },
        "IQ2-03": {
            "q": "کون سے تین علیحدہ حروف مل کر جُڑا ہوا لفظ كَتَبَ بناتے ہیں؟",
            "opts": [
                "لام - تا - با",
                "کاف - نون - تا",
                "کاف - تا - با",
                "قاف - تا - با"
            ],
            "exp": "ابتدائی شکل كـ کاف ہے، اس کے بعد تا (ـتـ) اور با (ـب) آتے ہیں۔"
        },
        "IQ2-04": {
            "q": "لفظ قَالَ میں کس ہجے کو ۲ حرکات تک لمبا کیا جاتا ہے (مد طبیعی)؟",
            "opts": [
                "صرف آخری ہجا (لَ)",
                "دونوں ہجے مختصر پڑھے جاتے ہیں",
                "دونوں ہجے لمبے پڑھے جاتے ہیں",
                "ابتدائی ہجا (قَا)"
            ],
            "exp": "زبر والے قاف کے بعد ساکن الف قَا کو ۲ حرکات تک لمبا کرتا ہے جبکہ لَ ۱ حرکت رہتا ہے۔"
        },
        "IQ2-05": {
            "q": "هٰذَا اور ذٰلِكَ جیسے الفاظ پر کھڑے زبر کی علامت کتنی حرکات تک لمبی پڑھی جاتی ہے؟",
            "opts": [
                "۲ حرکات (مدِ الف کے برابر)",
                "۱ مختصر حرکت",
                "مکمل ۵ حرکات",
                "مکمل ۶ حرکات"
            ],
            "exp": "کھڑا زبر ۲ حرکات کی مد طبیعی کے برابر ہے۔"
        },
        "IQ2-06": {
            "q": "کون سا تلفظ جَاهَدَ میں ۲ حرکات کے کھینچاؤ کو درست مقام پر رکھتا ہے؟",
            "opts": [
                "jahadā (آخر میں لمبا)",
                "jāhada (شروع میں لمبا)",
                "jahāda (درمیان میں لمبا)",
                "jāhādā (شروع اور آخر میں لمبا)"
            ],
            "exp": "جَا (الف کے ساتھ ۲ حرکات)، ہَـ (۱ حرکت)، دَ (۱ حرکت)۔"
        },
        "IQ2-07": {
            "q": "جُڑے ہوئے لفظ جَعَلَ کے درمیان میں کون سا حرف ہے؟",
            "opts": [
                "حا (ح)",
                "میم (م)",
                "عین (ع)",
                "غین (غ)"
            ],
            "exp": "درمیان میں جُڑنے پر عین بند ہو کر مثلث نما حلقہ (ـعـ) بن جاتی ہے۔"
        },
        "IQ2-08": {
            "q": "رَزَقَ کے حروف جُڑے ہوئے کی بجائے الگ الگ کیوں لکھے گئے ہیں؟",
            "opts": [
                "لمبا کرنے والے مد حروف",
                "پلٹنے والے قلقلہ حروف",
                "مدغم ہونے والے ادغام حروف",
                "بائیں طرف نہ جُڑنے والے حروف"
            ],
            "exp": "را اور زا دونوں اپنے بائیں جانب آنے والے اگلے حرف سے نہیں جُڑ سکتے۔"
        },
        "IQ2-09": {
            "q": "کون سا انتخاب ان حروف کی درست جُڑی ہوئی تحریر دکھاتا ہے؟",
            "exp": "صاد الف سے جُڑتا ہے، الف حا سے پہلے ٹوٹتا ہے، اور حا با سے جُڑتا ہے -> صَاحَبَ۔"
        },
        "IQ2-10": {
            "q": "كَانَ ادا کرتے وقت کس عام غلطی سے بچنا ضروری ہے؟",
            "opts": [
                "كَا کو ۲ حرکات تک برقرار رکھنا",
                "آخری نَ کو غلطی سے لمبا کر دینا",
                "نَ کو ۱ حرکت میں صاف پڑھنا",
                "كَا کو ہلکے لہجے میں ادا کرنا"
            ],
            "exp": "صرف كَا میں الف مد (۲ حرکات) ہے؛ آخری نَ پر مختصر فتحہ ہے اور ۱ حرکت رہے گا۔"
        },
        "IQ3-01": {
            "q": "اس لفظ کا درست تلفظ کیا ہے؟",
            "exp": "تینوں ہجے مختصر ہیں (ہر ایک ۱ حرکت): سَ-مِ-عَ۔"
        },
        "IQ3-02": {
            "q": "قِيلَ میں زیر (کسرہ) کے بعد ساکن یا (يْ) کیا کردار ادا کرتی ہے؟",
            "opts": [
                "لازمی وقف کی علامت",
                "'i' کی آواز کو ۲ حرکات تک لمبا کرتی ہے (مد)",
                "قلقلہ کی گونج پیدا کرتی ہے",
                "اگلے ساکن حرف کو دوہرا کرتی ہے"
            ],
            "exp": "زیر کے بعد ساکن یا ۲ حرکات کی مد طبیعی ('ī') بناتی ہے۔"
        },
        "IQ3-03": {
            "q": "کون سی قراءت رُزِقَ میں پیش، زیر اور زبر کی ترتیب سے میل کھاتی ہے؟",
            "exp": "پیش (رُ) - زیر (زِ) - زبر (قَ)۔"
        },
        "IQ3-04": {
            "q": "يَقُولُ میں کس ہجے کو ۲ حرکات تک روکا جاتا ہے؟",
            "opts": [
                "يَ",
                "لُ",
                "تمام ہجے",
                "قُو"
            ],
            "exp": "پیش کے ساتھ ساکن واؤ ہجے قُو کو ۲ حرکات تک لمبا کرتا ہے۔"
        },
        "IQ3-05": {
            "q": "الٹا پیش (ـٗ) اور کھڑی زیر (ـٖ) کتنی حرکات تک لمبے کیے جاتے ہیں؟",
            "opts": [
                "۲ حرکات (مدِ صلہ)",
                "۱ مختصر حرکت",
                "۴ حرکات",
                "۶ حرکات"
            ],
            "exp": "الٹا پیش اور کھڑی زیر ۲ حرکات کے کھینچاؤ کو ظاہر کرتے ہیں۔"
        },
        "IQ3-06": {
            "q": "كَفَرُوا اور عَمِلُوا جیسے جمع کے افعال میں واؤ کے بعد آنے والے خاموش الف کا کیا کام ہے؟",
            "opts": [
                "حرفِ علت کو ۴ حرکات تک بڑھاتا ہے",
                "جمع کی املا کی علامت (الفِ فارقہ، پڑھا نہیں جاتا)",
                "آخر میں مختصر 'اَ' کی طرح پڑھا جاتا ہے",
                "ناک کے غنہ کی نشاندہی کرتا ہے"
            ],
            "exp": "الفِ فارقہ خاموش رہتا ہے؛ رُو اور لُو ۲ حرکات ہی رہتے ہیں۔"
        },
        "IQ3-07": {
            "q": "نُوحِيهَا میں ترتیب سے لگاتار آنے والے تین ۲ حرکات والے مد حروف کون سے ہیں؟",
            "opts": [
                "الف - واؤ - یا",
                "یا - الف - واؤ",
                "واؤ - یا - الف",
                "واؤ - الف - یا"
            ],
            "exp": "نُو (واؤ) - حِی (یا) - ہَا (الف)۔"
        },
        "IQ3-08": {
            "q": "زیر ( ـِ ) اور پیش ( ـُ ) کی آوازیں کیسے ادا ہونی چاہئیں؟",
            "opts": [
                "زیر 'e' کی طرف اور پیش 'o' کی طرف جھکی ہو",
                "دونوں ناک کے اندر نرم ہوں",
                "زیر ہمیشہ ۲ حرکات کھینچی جائے",
                "زیر کے لیے خالص صاف 'i' اور پیش کے لیے گول 'u'"
            ],
            "exp": "زیر کو واضح 'i' اور پیش کو گول 'u' رکھیں، 'e' یا 'o' کی طرف نہ جھکائیں۔"
        },
        "IQ3-09": {
            "q": "کون سی رومن تحریر يُجَادِلُونَ کے مختصر اور ۲ حرکات والے ہجوں کو درست محفوظ رکھتی ہے؟",
            "exp": "يُ (۱ حرکت)، جَا (۲)، دِ (۱)، لُو (۲)، نَ (۱)۔"
        },
        "IQ3-10": {
            "q": "کس لفظ میں ۲ حرکات کا مدِ یا موجود ہے؟",
            "exp": "عَظِيمٍ میں ظا کے زیر کے بعد ساکن یا موجود ہے۔"
        },
        "IQ4-01": {
            "q": "ان تینوں شکلوں میں تنوین کی آوازوں کی درست ترتیب کیا ہے؟",
            "exp": "دو زبر (-an)، دو زیر (-in)، دو پیش (-un)۔"
        },
        "IQ4-02": {
            "q": "کون سا گروہ خالصتاً سکون کے وقت پلٹنے والے پانچ قلقلہ حروف پر مشتمل ہے؟",
            "exp": "پانچوں قلقلہ حروف قُطْبُ جَدٍّ (ق ط ب ج د) میں جمع ہیں۔"
        },
        "IQ4-03": {
            "q": "الْحَمْدُ اور أَنْعَمْتَ میں ساکن لام، میم اور نون کیسے ادا ہونے چاہئیں؟",
            "opts": [
                "قلقلہ کے جھٹکے کے ساتھ",
                "مکمل ۲ حرکات تک روک کر",
                "بغیر کسی پلٹاؤ کے صاف روک کر",
                "بالکل حذف کر کے"
            ],
            "exp": "لام، میم یا نون جیسے غیر قلقلہ حروف کو ساکن حالت میں ہرگز نہ ہلائیں۔"
        },
        "IQ4-04": {
            "q": "خَوْفٌ اور بَيْتٌ نرم پھسلتی ہوئی آواز (حرفِ لین) کیوں پیدا کرتے ہیں؟",
            "opts": [
                "پیش کے بعد واؤ یا یا ساکن",
                "آخر میں مشدد واؤ یا یا",
                "زیر کے بعد واؤ یا یا ساکن",
                "زبر کے بعد واؤ یا یا ساکن"
            ],
            "exp": "زبر کے بعد ساکن واؤ یا ساکن یا نرمی سے پھسلتی ہے (لین)۔"
        },
        "IQ4-05": {
            "q": "يَقْطَعُونَ اور يَدْخُلُونَ میں لفظ کے درمیان قاف اور دال ساکن پر کون سا قاعدہ لاگو ہوتا ہے؟",
            "opts": [
                "قلقلہ صغریٰ (لفظ کے بیچ ہلکا جھٹکا)",
                "اظہارِ حلقی",
                "ادغام بغنہ",
                "مد طبیعی"
            ],
            "exp": "لفظ کے درمیان سکون والا قلقلہ حرف قلقلہ صغریٰ ہوتا ہے۔"
        },
        "IQ4-06": {
            "q": "یہاں نون ساکن بغیر ناک کے غنہ کے واضح کیوں پڑھا جاتا ہے (اظہارِ حلقی)؟",
            "opts": [
                "یہ قلقلہ حرف سے پہلے ہے",
                "یہ حلقی حروف (ء / ع) سے ملتا ہے",
                "یہ آیت کے آخر میں آتا ہے",
                "اس پر تشدید ہے"
            ],
            "exp": "اظہارِ حلقی کے ۶ حلقی حروف ء هـ ع ح غ خ ہیں۔"
        },
        "IQ4-07": {
            "q": "عبارات کے کس جوڑے میں دونوں واضح اظہارِ حلقی کا قاعدہ لاگو کرتے ہیں؟",
            "exp": "حلقی حروف عین (ع) اور حا (ح) سے ملنے والی تنوین واضح ادا ہوتی ہے۔"
        },
        "IQ4-08": {
            "q": "اس عبارت کی درست رومن قراءت کیا ہے؟",
            "exp": "نون ساکن غین (حلقی حرف) سے ملتا ہے، اس لیے 'min' بغیر غنہ کے واضح ادا ہوتا ہے۔"
        },
        "IQ4-09": {
            "q": "مَسْجِدٌ میں کون سا حرف ساکن ہے اور بغیر پلٹے صاف بہنا چاہیے؟",
            "opts": [
                "سین (سْ)",
                "جیم (ج)",
                "میم (م)",
                "دال (دٌ)"
            ],
            "exp": "مَسْجِدٌ: سین کو بغیر جھٹکے کے اپنی صاف سنسناہٹ کے ساتھ نرمی سے بہنے دیں۔"
        },
        "IQ4-10": {
            "q": "يَبْتَغُونَ میں با ساکن کو ہلکا پلٹنے کے بعد، تا کے پیچھے اوپر ایک نقطے والا کون سا حرف آتا ہے؟",
            "opts": [
                "عین (ع)",
                "غین (غ)",
                "فا (ف)",
                "خا (خ)"
            ],
            "exp": "يَبْتَغُونَ میں غین (غ) استعمال ہوتا ہے جس کے اوپر ۱ نقطہ ہے۔"
        },
        "IQ5-01": {
            "q": "آیت کے اختتام حَكِيمًا پر رکتے وقت (وقف) کیسے تلفظ کیا جاتا ہے؟",
            "opts": [
                "عَلِيمًا حَكِيمَا (مدِ عوض ۲ حرکات)",
                "عَلِيمًا حَكِيمَنْ",
                "عَلِيمًا حَكِيمَهْ",
                "عَلِيمًا حَكِيمْ"
            ],
            "exp": "دو زبر پر رکنے سے '-an' آواز ۲ حرکات کی '-ā' آواز (مدِ عوض) میں بدل جاتی ہے۔"
        },
        "IQ5-02": {
            "q": "آخر میں رکتے وقت (وقف) رَحْمَةً اور جَنَّةً کیسی آواز دیتے ہیں؟",
            "opts": [
                "رحمتَا اور جنّتَا",
                "رحمَہ اور جنّـہ (ہلکی ہ ساکن)",
                "رحمَت اور جنّت",
                "رحمتن اور جنّتن"
            ],
            "exp": "گول تا (ة) جب بھی اس پر وقف کیا جائے خاموش ہا (ـهْ) بن جاتی ہے۔"
        },
        "IQ5-03": {
            "q": "کون سے دو مشدد حروف ناک کی غنہ کو پورے ۲ حرکات تک روکنے کا تقاضا کرتے ہیں (غنہ مشددہ)؟",
            "opts": [
                "بّ اور دّ",
                "لّ اور رّ",
                "نّ اور مّ",
                "سّ اور شّ"
            ],
            "exp": "مشدد نون (نّ) اور مشدد میم (مّ) پر ہمیشہ ۲ حرکات کا غنہ ہوتا ہے (جیسے إِنَّ، ثُمَّ)۔"
        },
        "IQ5-04": {
            "q": "کون سا لفظی جوڑا الف لام قمریہ بمقابلہ الف لام شمسیہ کو واضح طور پر دکھاتا ہے؟",
            "opts": [
                "الشَّمْسُ اور الرَّحْمٰنُ",
                "الْقَمَرُ اور الْكِتَابُ",
                "النَّاسُ اور الضَّالِّينَ",
                "الْقَمَرُ اور الشَّمْسُ"
            ],
            "exp": "الْقَمَرُ میں لام واضح پڑھا جاتا ہے (قمریہ)، جبکہ الشَّمْسُ میں لام شین میں مدغم ہو جاتا ہے (شمسیہ)۔"
        },
        "IQ5-05": {
            "q": "ان مثالوں میں نون ساکن کس قاعدے کے تحت ۲ حرکات کے ناک کے غنہ کے ساتھ ملتا ہے؟",
            "opts": [
                "ادغام بغنہ",
                "ادغام بلاغنہ",
                "اظہارِ حلقی",
                "قلقلہ کبریٰ"
            ],
            "exp": "ي ن م و سے ملنے پر نون ساکن/تنوین ۲ حرکات غنہ کے ساتھ مل جاتے ہیں (ادغام بغنہ)۔"
        },
        "IQ5-06": {
            "q": "ان ادغام بلاغنہ عبارات کی درست قراءت کیا ہے؟",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (بغیر غنہ)",
                "۲ حرکات غنہ کے ساتھ Mir-rabbihim",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "جب نون ساکن/تنوین ل یا ر سے ملے تو بغیر غنہ کے مکمل مدغم ہو جاتا ہے۔"
        },
        "IQ5-07": {
            "q": "یہاں لفظِ اللہ کا لام باریک (ترقیق) پڑھا جاتا ہے کیونکہ اس سے پہلے کی حرکت ... ہے؟",
            "opts": [
                "زبر (فتحہ)",
                "پیش (ضمد)",
                "زیر (کسرہ)",
                "سکون"
            ],
            "exp": "پہلے آنے والا زیر لفظِ اللہ کے لام کو باریک/ہلکا (ترقیق) کر دیتا ہے۔"
        },
        "IQ5-08": {
            "q": "اس کے برعکس، ان مثالوں میں لفظِ اللہ موٹا (تفخیم) پڑھا جاتا ہے کیونکہ یہ ... کے بعد آتا ہے۔",
            "opts": [
                "زیر یا سکون",
                "دو زیر",
                "صرف تنوین",
                "زبر یا پیش"
            ],
            "exp": "پہلے آنے والا زبر یا پیش لفظِ اللہ کے لام کو بھرپور اور موٹا (تفخیم) کر دیتا ہے۔"
        },
        "IQ5-09": {
            "q": "مدِ لازم میں تشدید والے حرف کو دبانے سے پہلے حرکت کو کتنی حرکات تک لمبا کیا جاتا ہے؟",
            "opts": [
                "مکمل ۶ حرکات (مدِ لازم)",
                "۲ حرکات",
                "۳ حرکات",
                "۱ مختصر حرکت"
            ],
            "exp": "ایک ہی لفظ میں مد حرف کے فوراً بعد تشدید آئے تو ۶ حرکات تک کھینچا جاتا ہے۔"
        },
        "IQ5-10": {
            "q": "کون سے الفاظ اظہارِ مطلق کے تحت مستثنیٰ ہیں (ایک لفظ میں نون ساکن + یا/واؤ واضح پڑھے جاتے ہیں)؟",
            "exp": "اظہارِ مطلق کے چار الفاظ الدُّنْيَا، بُنْيَانٌ، قِنْوَانٌ، اور صِنْوَانٌ ہیں۔"
        },
        "IQ6-01": {
            "q": "با سے پہلے نون ساکن یا تنوین کو ۲ حرکات کے غنہ دار 'م' میں بدلنے کو کیا کہتے ہیں؟",
            "opts": [
                "اقلاب",
                "اظہارِ حلقی",
                "ادغام بلاغنہ",
                "قلقلہ"
            ],
            "exp": "اقلاب با سے پہلے نون/تنوین کو ۲ حرکات غنہ کے ساتھ ہلکی میم کی آواز میں بدل دیتا ہے۔"
        },
        "IQ6-02": {
            "q": "میم ساکن کے بعد واؤ یا فا آئے تو اسے کیسے ادا کیا جاتا ہے؟",
            "opts": [
                "اخفاء شفوی (غنہ کے ساتھ)",
                "اظہارِ شفوی (ہونٹوں پر واضح)",
                "ادغامِ میمی",
                "اقلاب"
            ],
            "exp": "واؤ یا فا سے ملنے والے میم ساکن کو بغیر غنہ کے تاخیر کے ہونٹوں سے نہایت واضح ادا کرنا چاہیے۔"
        },
        "IQ6-03": {
            "q": "قدیر کے آخر میں رکتے وقت آخری حرف را کیسے ادا ہوتا ہے؟",
            "opts": [
                "موٹا (تفخیم)",
                "پلٹ کر (قلقلہ)",
                "باریک (ترقیق) کیونکہ یہ ساکن یا کے بعد ہے",
                "۲ حرکات ناک کے غنہ کے ساتھ"
            ],
            "exp": "ساکن یا کے فوراً بعد آنے والی را پر وقف کرنے سے را باریک (ترقیق) ہو جاتی ہے۔"
        },
        "IQ6-04": {
            "q": "سورت کے ابتدائی حروف طه اور يس کتنی حرکات کی مقدار سے تلاوت کیے جاتے ہیں؟",
            "opts": [
                "طَا (۶)، ہَا (۶) اور یَا (۶)، سِين (۲)",
                "طَا (۱)، ہَا (۱) اور یَا (۱)، سِين (۱)",
                "طَا (۴)، ہَا (۲) اور یَا (۴)، سِين (۶)",
                "طَا (۲)، ہَا (۲) اور یَا (۲)، سِين (۶)"
            ],
            "exp": "حي طهر کے حروف ۲ حرکات (طا، ہا، یا = ہر ایک ۲ حرکات) لیتے ہیں؛ سین (س) ۶ حرکات لیتی ہے۔"
        },
        "IQ6-05": {
            "q": "مصحف کی وقف علامات قلى (الوقف اولیٰ) اور صلى (الوصل اولیٰ) کا کیا مطلب ہے؟",
            "opts": [
                "قلى = رکنا بہتر ہے؛ صلى = ملا کر پڑھنا بہتر ہے",
                "قلى = رکنا منع ہے؛ صلى = رکنا لازمی ہے",
                "دونوں علامات لازمی وقف چاہتی ہیں",
                "دونوں علامات رکنے سے منع کرتی ہیں"
            ],
            "exp": "قف/الوقف اولیٰ رکنے کو ترجیح دیتا ہے؛ صل/الوصل اولیٰ رکے بغیر جاری رکھنے کو ترجیح دیتا ہے۔"
        },
        "IQ6-06": {
            "q": "ادْعُ اور اهْدِنَا افعال سے تلاوت شروع کرتے وقت (ابتدا) ہمزہ وصل پر کون سی ابتدائی حرکت لگتی ہے؟",
            "opts": [
                "اِدْعُ اور اُہْدِنَا",
                "اُدْعُ اور اِہْدِنَا",
                "اَدْعُ اور اَہْدِنَا",
                "اُدْعُ اور اُہْدِنَا"
            ],
            "exp": "فعل کا تیسرا حرف دیکھیں: پیش ہو تو 'U' سے شروع کریں جبکہ زیر/زبر ہو تو 'I' سے۔"
        },
        "IQ6-07": {
            "q": "قرآنِ مجید میں سکتہ کی علامت (سكته) کیسے پڑھی جاتی ہے؟",
            "opts": [
                "پوری طرح رک کر گہرا سانس لینا",
                "غنہ کے ساتھ لام کو را میں ملانا",
                "سانس لیے بغیر ~۲ حرکات خاموش توقف",
                "پچھلی حرکت کو ۶ حرکات تک کھینچنا"
            ],
            "exp": "سکتہ سانس توڑے بغیر آگے بڑھنے سے پہلے تقریباً ۲ حرکات کا واضح خاموش توقف ہے۔"
        },
        "IQ6-08": {
            "q": "حفص عن عاصم کی روایت میں کس لفظ میں امالہ کبریٰ (را کو رے کی طرف مائل کرنا) پایا جاتا ہے؟",
            "exp": "سورہ ہود آیت ۴۱ میں مَجْرٰىهَا امالہ کے ساتھ 'مجرےہا' پڑھا جاتا ہے۔"
        },
        "IQ6-09": {
            "q": "أَنَا کے الف کے اوپر بیضوی صفرِ مستطیل کی موجودگی میں ملا کر پڑھتے وقت (وصل) اسے کیسے پڑھا جاتا ہے؟",
            "opts": [
                "وَلَا أَنَ عَابِدٌ (مختصر انا، ۱ حرکت)",
                "وَلَا أَنَا عَابِدٌ (طویل انا، ۲ حرکات)",
                "وَلَا أَنَا عَابِدٌ (طویل انا، ۴ حرکات)",
                "وَلَا أَنْ عَابِدٌ (ساکن نون)"
            ],
            "exp": "صفرِ مستطیل ملا کر پڑھتے وقت (وصل) الف کا مد گرا دیتا ہے اور ana ۱ حرکت رہتا ہے۔"
        },
        "IQ6-10": {
            "q": "سورہ اخلاص میں دونوں آیات کے آخر میں رکتے وقت آخری حرف دال پر کون سا قاعدہ لاگو ہوتا ہے؟",
            "opts": [
                "ادغام بلاغنہ",
                "قلقلہ کبریٰ (اختتام پر مضبوط جھٹکا)",
                "اخفاء حقیقی",
                "مدِ عوض"
            ],
            "exp": "آیت کے آخر میں جب کسی قلقلہ حرف پر وقف کیا جائے (وقف سے ساکن ہو) تو وہ قلقلہ کبریٰ ہوتا ہے۔"
        }
    },
    "uz": {
        "IQ1-01": {
            "q": "Quyidagi alohida harflar ketma-ketligini hijjalab o‘tirmasdan to‘g‘ridan-to‘g‘ri qanday o‘qiysiz?",
            "exp": "Pastda 1 nuqta = Ba, tepada 2 nuqta = Ta, tepada 3 nuqta = Tsa."
        },
        "IQ1-02": {
            "q": "Fathali qaysi Hijoiya harfi nuqtasiz bo‘lib, tomoq o‘rtasidan tiniq (ha) tarzda talaffuz qilinadi?",
            "exp": "Ha (حَ) harfi nuqtasiz bo‘lib, tomoq o‘rtasidan tiniq chiqadi."
        },
        "IQ1-03": {
            "q": "Ushbu harflar guruhi qaysi aniq ketma-ketlikda talaffuz etiladi?",
            "exp": "Dal (nuqtasiz), Dzal (1 nuqta), Ra (nuqtasiz), Za (1 nuqta)."
        },
        "IQ1-04": {
            "q": "Quyidagi qaysi harf yo‘g‘on (Isti‘lo) guruhiga kirib, Fatha unlisi chuqur va dumaloq eshitiladi?",
            "exp": "Shad (صَ) yo‘g‘on aytiladigan baland harfdir (sha/sho)."
        },
        "IQ1-05": {
            "q": "Ushbu uchta harfning ketma-ket to‘g‘ri lotincha o‘qilishi qaysi?",
            "exp": "O‘ngdan chapga: Dhad (ضَ), Tha (طَ) va Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Iqro 1-jildda 'Ain (عَ) va Alif (اَ) talaffuzi o‘rtasidagi asosiy farq nima?",
            "opts": [
                "'Ain 2 zarb cho‘zib o‘qiladi",
                "'Ain tomoq o‘rtasidan aniq bosib talaffuz qilinadi",
                "'Ain burun orqali g‘unna qilinadi",
                "Ikkalasining maxraji bir xil"
            ],
            "exp": "'Ain maxraji Alifdan farqli o‘laroq tomoq o‘rtasidan aniq chiqariladi."
        },
        "IQ1-07": {
            "q": "Qaysi juftlik bir xil asosiy shaklga ega bo‘lib, tepada 1 nuqta (fa) va 2 nuqta (qa) bilan farqlanadi?",
            "exp": "Fa (فَ) tepasida 1 nuqta, Qaf (قَ) tepasida 2 nuqta bor."
        },
        "IQ1-08": {
            "q": "Ushbu uchta harfning to‘g‘ri tovush ketma-ketligi qaysi?",
            "exp": "Syin (3 nuqta), Shad (yo‘g‘on, nuqtasiz), Dhad (yo‘g‘on, 1 nuqta)."
        },
        "IQ1-09": {
            "q": "Ha (هَـ) harfining maxraji qayerdan chiqadi?",
            "opts": [
                "Tomoq tubidan (ko‘krakdan chuqur sado)",
                "Til uchi yuqori tishlarga tekkanda",
                "Ikki labni mahkam yopganda",
                "Burun bo‘shlig‘idan g‘unna bilan"
            ],
            "exp": "Katta Ha (هَـ) tomoqning eng chuqur tubidan chiqadi."
        },
        "IQ1-10": {
            "q": "Iqro 1-jildning barcha sahifalarida har bir yakka Fatha harfi necha zarb uzunlikda o‘qilishi kerak?",
            "opts": [
                "2 uzun zarb",
                "1 qisqa va tiniq zarb",
                "4 tebranma zarb",
                "To‘liq 6 zarb"
            ],
            "exp": "Iqro 1 dagi barcha qisqa Fatha harflari 1 zarbda lo‘nda o‘qiladi."
        },
        "IQ2-01": {
            "q": "Ushbu uch harfli bog‘langan so‘zning to‘g‘ri o‘qilishi qaysi?",
            "exp": "Nun (tepada 1 nuqta), Ba (pastda 1 nuqta), Ta (tepada 2 nuqta) -> nabata."
        },
        "IQ2-02": {
            "q": "Qaysi guruh keyingi harfga CHAP tomondan ulana olmaydigan 6 ta Hijoiya harfini sanab beradi?",
            "exp": "Alif, Dal, Dzal, Ra, Za va Wawu faqat o‘ngdan ulanadi va hech qachon chapga ulanmaydi."
        },
        "IQ2-03": {
            "q": "Bog‘langan كَتَبَ so‘zini qaysi uchta alohida harf tashkil qiladi?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Boshlang‘ich كـ shakli Kaf bo‘lib, undan keyin Ta (ـتـ) va Ba (ـب) keladi."
        },
        "IQ2-04": {
            "q": "قَالَ so‘zida qaysi bo‘g‘in 2 zarb cho‘ziladi (Mad Thabi‘i)?",
            "opts": [
                "Faqat oxirgi bo‘g‘in (la)",
                "Ikkala bo‘g‘in qisqa o‘qiladi",
                "Ikkala bo‘g‘in uzun o‘qiladi",
                "Boshlang‘ich bo‘g‘in (qā)"
            ],
            "exp": "Fathali Qafdan keyingi sukunli Alif qā ni 2 zarbga cho‘zadi, la esa 1 zarb qoladi."
        },
        "IQ2-05": {
            "q": "هٰذَا va ذٰلِكَ kabi so‘zlardagi tik Fatha belgisi necha zarb cho‘zib o‘qiladi?",
            "opts": [
                "2 zarb (Mad Alifga teng)",
                "1 qisqa zarb",
                "To‘liq 5 zarb",
                "To‘liq 6 zarb"
            ],
            "exp": "Tik Fatha 2 zarbli Mad Thabi'i cho‘zilishiga teng."
        },
        "IQ2-06": {
            "q": "Qaysi talaffuz جَاهَدَ so‘zidagi 2 zarbli cho‘zishni to‘g‘ri joyiga qo‘yadi?",
            "opts": [
                "jahadā (oxirida uzun)",
                "jāhada (boshida uzun)",
                "jahāda (o‘rtasida uzun)",
                "jāhādā (boshi va oxirida uzun)"
            ],
            "exp": "Jā (Alif bilan 2 zarb), ha (1 zarb), da (1 zarb)."
        },
        "IQ2-07": {
            "q": "Bog‘langan جَعَلَ so‘zining o‘rtadagi harfi qaysi?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "O‘rtada ulanganda 'Ain yopiq uchburchak halqaga (ـعـ) aylanadi."
        },
        "IQ2-08": {
            "q": "Nima uchun رَزَقَ dagi harflar ulanmasdan alohida yozilgan?",
            "opts": [
                "Mad cho‘zuvchi harflar",
                "Qalqalah sakratuvchi harflar",
                "Idgham qo‘shuvchi harflar",
                "Chapga ulanmaydigan harflar"
            ],
            "exp": "Ra ham, Za ham chap tomonda keyingi harfga ulana olmaydi."
        },
        "IQ2-09": {
            "q": "Qaysi variant ushbu harflarning to‘g‘ri bog‘langan yozilishini ko‘rsatadi?",
            "exp": "Shad Alifga ulanadi, Alif Hadan oldin uziladi, Ha Baga ulanadi -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "كَانَ ni talaffuz qilishda qaysi keng tarqalgan xatodan saqlanish kerak?",
            "opts": [
                "kā ni 2 zarb ushlash",
                "Oxirgi na ni bexosdan cho‘zib yuborish",
                "na ni 1 zarbda tiniq o‘qish",
                "kā ni yengil talaffuz qilish"
            ],
            "exp": "Faqat kā da Alif Mad (2 zarb) bor; oxirgi na qisqa Fathali bo‘lib 1 zarb qoladi."
        },
        "IQ3-01": {
            "q": "Ushbu so‘zning to‘g‘ri talaffuzi qaysi?",
            "exp": "Uchala bo‘g‘in ham qisqa (har biri 1 zarb): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "قِيلَ da Kasradan keyingi sokin Ya (يْ) qanday vazifa bajaradi?",
            "opts": [
                "Majburiy to‘xtash belgisi (Vaqf)",
                "'i' unlisini 2 zarbga cho‘zadi (Mad)",
                "Qalqalah tebranishini beradi",
                "Keyingi undoshni ikkilantiradi"
            ],
            "exp": "Kasradan keyin sokin Ya kelishi 2 zarbli Mad Thabi'i ('ī') hosil qiladi."
        },
        "IQ3-03": {
            "q": "Qaysi o‘qish رُزِقَ dagi Damma, Kasra va Fatha ketma-ketligiga mos keladi?",
            "exp": "Damma (ru) - Kasra (zi) - Fatha (qa)."
        },
        "IQ3-04": {
            "q": "يَقُولُ da qaysi bo‘g‘in 2 zarb ushlab turiladi?",
            "opts": [
                "ya",
                "lu",
                "Barcha bo‘g‘inlar",
                "qū"
            ],
            "exp": "Damma va sokin Wawu qū bo‘g‘inini 2 zarbga cho‘zadi."
        },
        "IQ3-05": {
            "q": "Teskari Damma (ـٗ) va tik Kasra (ـٖ) necha zarb cho‘ziladi?",
            "opts": [
                "2 zarb (Mad Shilah)",
                "1 qisqa zarb",
                "4 zarb",
                "6 zarb"
            ],
            "exp": "Teskari Damma va tik Kasra 2 zarbli cho‘zishni bildiradi."
        },
        "IQ3-06": {
            "q": "كَفَرُوا va عَمِلُوا kabi ko‘plik fe'llari oxirida Wawudan keyin keluvchi o‘qilmaydigan Alifning vazifasi nima?",
            "opts": [
                "Unlini 4 zarbga cho‘zadi",
                "Ko‘plik imlo belgisi (Alif Far'iyah, o‘qilmaydi)",
                "Oxirida qisqa 'a' bo‘lib o‘qiladi",
                "Burun g‘unnasini bildiradi"
            ],
            "exp": "Alif Far'iyah talaffuz qilinmaydi; rū va lū 2 zarb qoladi."
        },
        "IQ3-07": {
            "q": "نُوحِيهَا da ketma-ket kelgan uchta 2 zarbli Mad harflari tartibi qaysi?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Kasra ( ـِ ) va Damma ( ـُ ) unlilari qanday talaffuz qilinishi shart?",
            "opts": [
                "Kasra 'e' ga, Damma 'o' ga moyil",
                "Ikkalasi burunda yumshatiladi",
                "Kasra doim 2 zarb cho‘ziladi",
                "Kasra uchun sof tiniq 'i' va Damma uchun dumaloq 'u'"
            ],
            "exp": "Kasrani sof 'i' va Dammani dumaloq 'u' holida saqlang, 'e' yoki 'o' ga burmang."
        },
        "IQ3-09": {
            "q": "Qaysi lotin transkripsiyasi يُجَادِلُونَ dagi qisqa va 2 zarbli bo‘g‘inlarni to‘g‘ri saqlaydi?",
            "exp": "Yu (1 zarb), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Qaysi so‘zda 2 zarbli Mad Ya cho‘zilishi bor?",
            "exp": "'Azhīmin so‘zida Zha kasrasidan keyin sokin Ya bor."
        },
        "IQ4-01": {
            "q": "Ushbu uch shaklda Tanvin tovushlarining aniq ketma-ketligi qanday?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Qaysi guruh Sukun olganda sakrab chiquvchi faqat beshta Qalqalah harflaridan iborat?",
            "exp": "Beshta Qalqalah harfi Quthbu Jadin (ق ط ب ج د) da jamlangan."
        },
        "IQ4-03": {
            "q": "الْحَمْدُ va أَنْعَمْتَ da Sukunli Lam, Mim va Nun qanday talaffuz qilinishi kerak?",
            "opts": [
                "Qalqalah sakrashi bilan",
                "To‘liq 2 zarb ushlab",
                "Hech qanday sakrashsiz aniq to‘xtatib",
                "Tovushsiz tushirib qoldirib"
            ],
            "exp": "Lam, Mim yoki Nun kabi Qalqalah bo‘lmagan undoshlarni sukun holida aslo sakratmang."
        },
        "IQ4-04": {
            "q": "Nima uchun خَوْفٌ va بَيْتٌ yumshoq sirg‘aluvchi tovush (Harf Lin) chiqaradi?",
            "opts": [
                "Dammadan keyingi Wawu yoki Ya Sukun",
                "Oxirida qo‘shilgan Wawu yoki Ya",
                "Kasradan keyingi Wawu yoki Ya Sukun",
                "Fathadan keyingi Wawu yoki Ya Sukun"
            ],
            "exp": "Fathadan keyin sokin Wawu yoki sokin Ya kelsa yumshoq sirg‘aladi (Lin)."
        },
        "IQ4-05": {
            "q": "يَقْطَعُونَ va يَدْخُلُونَ da so‘z o‘rtasidagi Qaf va Dal Sukunga qaysi qoida qo‘llanadi?",
            "opts": [
                "Qalqalah Sughra (so‘z o‘rtasida yengil sakrash)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "So‘z o‘rtasida Sukunli Qalqalah harfi kelsa Qalqalah Sughra bo‘ladi."
        },
        "IQ4-06": {
            "q": "Nima uchun bu yerda Nun Sukun burun g‘unnasiz aniq o‘qiladi (Izhar Halqi)?",
            "opts": [
                "Qalqalah harfidan oldin kelgan",
                "Bo‘g‘iz harflariga (ء / ع) duch kelgan",
                "Oyat oxirida turgan",
                "Tasydid belgisi bor"
            ],
            "exp": "Izhar Halqining 6 bo‘g‘iz harfi ء هـ ع ح غ خ dir."
        },
        "IQ4-07": {
            "q": "Qaysi iboralar juftligining IKKALASI HAM aniq Izhar Halqi qoidasini qo‘llaydi?",
            "exp": "Bo‘g‘iz harflari 'Ain (ع) va Ha (ح) ga uchragan Tanwin aniq talaffuz qilinadi."
        },
        "IQ4-08": {
            "q": "Ushbu iboraning to‘g‘ri lotincha o‘qilishi qaysi?",
            "exp": "Nun Sukun Ghain (bo‘g‘iz harfi) bilan uchrashadi, shuning uchun 'min' g‘unnasiz aniq o‘qiladi."
        },
        "IQ4-09": {
            "q": "مَسْجِدٌ da qaysi harf Sukunli bo‘lib, sakramasdan toza oqishi kerak?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: Sin sakramasdan tiniq sirg‘aluvchi tovush bilan oqsin."
        },
        "IQ4-10": {
            "q": "يَبْتَغُونَ da Ba Sukunni yengil sakratgandan so‘ng Ta dan keyin tepasida bir nuqtali qaysi harf keladi?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na da tepasida 1 nuqtasi bor Ghain (غ) ishlatiladi."
        },
        "IQ5-01": {
            "q": "Oyat oxiri حَكِيمًا to‘xtaganda (Vaqf) qanday talaffuz qilinadi?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 zarb)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Fathatainda to‘xtash '-an' ni 2 zarbli '-ā' tovushiga (Mad 'Iwadh) aylantiradi."
        },
        "IQ5-02": {
            "q": "Oxirida to‘xtaganda (Vaqf) رَحْمَةً va جَنَّةً qanday eshitiladi?",
            "opts": [
                "rahmatā va jannatā",
                "rahmah va jannah (nafasli h)",
                "rahmat va jannat",
                "rahmatan va jannatan"
            ],
            "exp": "Ta Marbuthah (ة) har safar ustida to‘xtaganingizda sokin Ha (ـهْ) ga aylanadi."
        },
        "IQ5-03": {
            "q": "Qaysi ikki tashdidli harf burun Ghunnasini to‘liq 2 zarb ushlashni talab qiladi (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ va دّ",
                "لّ va رّ",
                "نّ va مّ",
                "سّ va شّ"
            ],
            "exp": "Tashdidli Nun (نّ) va tashdidli Mim (مّ) doimo 2 zarb g‘unna bilan o‘qiladi (masalan, إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Qaysi so‘z juftligi Alif Lam Qamariyah va Alif Lam Syamsiyah o‘rtasidagi farqni aniq ko‘rsatadi?",
            "opts": [
                "الشَّمْسُ va الرَّحْمٰنُ",
                "الْقَمَرُ va الْكِتَابُ",
                "النَّاسُ va الضَّالِّينَ",
                "الْقَمَرُ va الشَّمْسُ"
            ],
            "exp": "Al-qamaru Lamni aniq o‘qiydi (Qamariyah), Asy-syamsu esa Lamni Syin ga singdiradi (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Ushbu misollarda Nun Sukun qaysi qoida sababli 2 zarb g‘unna bilan qo‘shiladi?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "ي ن م و ga uchragan Nun Sukun/Tanwin 2 zarb g‘unna bilan qo‘shiladi (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Ushbu Idgham Bilaghunnah iboralarining to‘g‘ri o‘qilishi qaysi?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (g‘unnasiz)",
                "2 zarb g‘unna bilan Mir-rabbihim",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Nun Sukun/Tanwin ل yoki ر ga uchraganda g‘unnasiz to‘liq qo‘shiladi."
        },
        "IQ5-07": {
            "q": "Bu yerda Lafzi Jaloladagi Lam ingichka (Tarqiq) o‘qiladi, chunki oldingi harakat ...",
            "opts": [
                "Fatha",
                "Damma",
                "Kasra",
                "Sukun"
            ],
            "exp": "Oldingi Kasra Alloh lafzidagi Lamni ingichka/yengil (Tarqiq) qiladi."
        },
        "IQ5-08": {
            "q": "Aksincha, ushbu misollarda Lafzi Jalola yo‘g‘on (Tafkhim) o‘qiladi, chunki u ... dan keyin kelgan.",
            "opts": [
                "Kasra yoki Sukun",
                "Kasratain",
                "Faqat Tanwin",
                "Fatha yoki Damma"
            ],
            "exp": "Oldingi Fatha yoki Damma Alloh lafzidagi Lamni to‘liq va yo‘g‘on (Tafkhim) qiladi."
        },
        "IQ5-09": {
            "q": "Mad Lazimda Tasydidli undoshni bosishdan oldin unli necha zarb cho‘ziladi?",
            "opts": [
                "To‘liq 6 zarb (Mad Lazim)",
                "2 zarb",
                "3 zarb",
                "1 qisqa zarb"
            ],
            "exp": "Bir so‘z ichida Mad harfidan keyin darhol Tasydid kelsa, 6 zarb ushlanadi."
        },
        "IQ5-10": {
            "q": "Qaysi so‘zlar Izhar Mutlaq istisnosiga kiradi (bir so‘z ichida Nun Sukun + Ya/Wawu aniq o‘qiladi)?",
            "exp": "Izhar Mutlaqning to‘rtta so‘zi: Ad-dunyā, Bun-yān, Qin-wān va Shin-wān."
        },
        "IQ6-01": {
            "q": "Ba dan oldingi Nun Sukun yoki Tanwinni 2 zarbli g‘unnali 'm' tovushiga aylantirish qoidasi ... deb ataladi.",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab Ba dan oldingi Nun/Tanwinni 2 zarb g‘unnali yengil Mim tovushiga o‘zgartiradi."
        },
        "IQ6-02": {
            "q": "Mim Sukundan keyin Wawu yoki Fa kelsa qanday talaffuz qilinadi?",
            "opts": [
                "Ikhfa Syafawi (g‘unnali)",
                "Izhar Syafawi (lablarda aniq)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Wawu yoki Fa ga uchragan Mim Sukun g‘unnasiz lablarda juda aniq talaffuz qilinishi shart."
        },
        "IQ6-03": {
            "q": "qadīr oxirida to‘xtaganda oxirgi Ra harfi qanday talaffuz qilinadi?",
            "opts": [
                "Yo‘g‘on (Tafkhim)",
                "Sakrashli (Qalqalah)",
                "Sokin Ya dan keyin kelgani uchun ingichka (Tarqiq)",
                "2 zarb burun g‘unnasi bilan"
            ],
            "exp": "Bevosita sokin Ya dan keyingi Ra da to‘xtash Ra ni ingichka (Tarqiq) qiladi."
        },
        "IQ6-04": {
            "q": "Sura boshidagi طه va يس harflari necha zarb uzunlikda o‘qiladi?",
            "opts": [
                "Thā (6), Hā (6) va Yā (6), Sīn (2)",
                "Thā (1), Hā (1) va Yā (1), Sīn (1)",
                "Thā (4), Hā (2) va Yā (4), Sīn (6)",
                "Thā (2), Hā (2) va Yā (2), Sīn (6)"
            ],
            "exp": "حي طهر harflari 2 zarb (Thā, Hā, Yā = har biri 2 zarb); Sīn (س) esa 6 zarb oladi."
        },
        "IQ6-05": {
            "q": "Mushaf to‘xtash belgilari قلى (Al-Waqfu Aula) va صلى (Al-Washlu Aula) nimani anglatadi?",
            "opts": [
                "قلى = to‘xtash afzal; صلى = davom etish afzal",
                "قلى = to‘xtash taqiqlangan; صلى = to‘xtash shart",
                "Ikkala belgi ham majburiy to‘xtashni talab qiladi",
                "Ikkala belgi ham to‘xtashni taqiqlaydi"
            ],
            "exp": "Qif / Al-Waqfu Aula to‘xtashni afzal ko‘radi; Shil / Al-Washlu Aula to‘xtamay davom etishni afzal ko‘radi."
        },
        "IQ6-06": {
            "q": "ادْعُ va اهْدِنَا fe'llaridan qiroat boshlaganda (Ibtida’) Hamzah Washalga qaysi boshlang‘ich unlilar beriladi?",
            "opts": [
                "Id'u va Uhdinā",
                "Ud'u va Ihdinā",
                "Ad'u va Ahdinā",
                "Ud'u va Uhdinā"
            ],
            "exp": "Fe'lning 3-harfiga qarang: Damma 'U' bilan, Kasra/Fatha esa 'I' bilan boshlanadi."
        },
        "IQ6-07": {
            "q": "Qur’onda Saktah belgisi (سكته) qanday o‘qiladi?",
            "opts": [
                "To‘liq to‘xtab chuqur nafas olish",
                "Lamni Raga g‘unna bilan qo‘shish",
                "Nafas OLMAY ~2 zarb jim to‘xtash",
                "Oldingi unlini 6 zarb cho‘zish"
            ],
            "exp": "Saktah davom etishdan oldin nafasni uzmay ~2 zarb aniq jim to‘xtashdir."
        },
        "IQ6-08": {
            "q": "Hafs ‘an ‘Ashim rivoyatida qaysi so‘zda Imalah Kubra (rā ni rē ga moyil qilish) uchraydi?",
            "exp": "Hud surasi 41-oyatda مَجْرٰىهَا Imalah bilan 'majrēhā' deb o‘qiladi."
        },
        "IQ6-09": {
            "q": "أَنَا Alifi ustida oval Shifr Mustathil belgisi bo‘lsa, ulab o‘qiganda (Washal) qanday o‘qiladi?",
            "opts": [
                "walā ana 'ābidun (ana qisqa, 1 zarb)",
                "walā anā 'ābidun (anā uzun, 2 zarb)",
                "walā anā 'ābidun (anā uzun, 4 zarb)",
                "walā an 'ābidun (sokin nun)"
            ],
            "exp": "Shifr Mustathil ulab o‘qishda (washal) Alif cho‘zilishini tushirib, ana ni 1 zarb saqlaydi."
        },
        "IQ6-10": {
            "q": "Al-Ikhlas surasida har ikki oyat oxirida to‘xtaganda oxirgi Dal harfiga qaysi qoida qo‘llanadi?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (oxirida kuchli sakrash)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Oyat oxirida to‘xtab (Waqaf bilan Sukun qilingan) Qalqalah harfi Qalqalah Kubra bo‘ladi."
        }
    },
    "vi": {
        "IQ1-01": {
            "q": "Bạn đọc trực tiếp chuỗi chữ cái rời sau đây như thế nào mà không cần đánh vần tên chữ?",
            "exp": "1 chấm dưới = Ba, 2 chấm trên = Ta, 3 chấm trên = Tsa."
        },
        "IQ1-02": {
            "q": "Chữ cái Hijaiyah nào mang dấu Fathah, không có dấu chấm và phát âm trong trẻo từ giữa cổ họng (ha)?",
            "exp": "Chữ Ha (حَ) không có dấu chấm và phát âm thanh thoát từ giữa cổ họng."
        },
        "IQ1-03": {
            "q": "Nhóm chữ này được phát âm theo đúng thứ tự nào?",
            "exp": "Dal (không chấm), Dzal (1 chấm), Ra (không chấm), Za (1 chấm)."
        },
        "IQ1-04": {
            "q": "Chữ nào dưới đây thuộc nhóm âm dày (Isti‘la) khiến nguyên âm Fathah nghe tròn và nặng?",
            "exp": "Shad (صَ) là chữ nâng lưỡi âm dày được đọc mạnh mẽ (sha/sho)."
        },
        "IQ1-05": {
            "q": "Cách đọc chữ Latinh đúng theo thứ tự cho ba chữ này là gì?",
            "exp": "Từ phải sang trái: Dhad (ضَ), Tha (طَ), và Zha (ظَ)."
        },
        "IQ1-06": {
            "q": "Sự khác biệt chính giữa cách phát âm 'Ain (عَ) và Alif (اَ) trong Iqro Tập 1 là gì?",
            "opts": [
                "'Ain được giữ 2 phách",
                "'Ain được nhấn rõ ở giữa cổ họng",
                "'Ain ngân mũi qua đường mũi",
                "Cả hai có cùng điểm phát âm hệt nhau"
            ],
            "exp": "Makhraj của 'Ain phát âm rõ từ giữa cổ họng, khác với Alif."
        },
        "IQ1-07": {
            "q": "Cặp chữ nào có cùng hình dáng cơ bản và phân biệt bằng 1 chấm trên (fa) với 2 chấm trên (qa)?",
            "exp": "Fa (فَ) có 1 chấm trên, còn Qaf (قَ) có 2 chấm trên."
        },
        "IQ1-08": {
            "q": "Thứ tự âm thanh chính xác của ba chữ này là gì?",
            "exp": "Syin (3 chấm), Shad (âm dày, không chấm), Dhad (âm dày, 1 chấm)."
        },
        "IQ1-09": {
            "q": "Makhraj của chữ Ha (هَـ) phát xuất từ đâu?",
            "opts": [
                "Đáy cổ họng (âm vang ngực sâu)",
                "Đầu lưỡi chạm hàm răng trên",
                "Khép chặt hai môi",
                "Khoang mũi với tiếng ngân"
            ],
            "exp": "Chữ Ha lớn (هَـ) phát xuất từ phần sâu nhất ở đáy cổ họng."
        },
        "IQ1-10": {
            "q": "Ở tất cả các trang Iqro Tập 1, mỗi chữ Fathah đơn phải được đọc dài bao nhiêu phách?",
            "opts": [
                "2 phách dài",
                "1 phách ngắn và dứt khoát",
                "4 phách ngân",
                "Đủ 6 phách"
            ],
            "exp": "Tất cả chữ Fathah ngắn trong Iqro 1 phải đọc gọn trong 1 phách."
        },
        "IQ2-01": {
            "q": "Cách đọc đúng cho từ nối ba chữ cái này là gì?",
            "exp": "Nun (1 chấm trên), Ba (1 chấm dưới), Ta (2 chấm trên) -> nabata."
        },
        "IQ2-02": {
            "q": "Nhóm nào liệt kê 6 chữ Hijaiyah KHÔNG THỂ nối sang trái với chữ đứng sau?",
            "exp": "Alif, Dal, Dzal, Ra, Za và Wawu chỉ nối từ bên phải và không bao giờ nối sang trái."
        },
        "IQ2-03": {
            "q": "Ba chữ cái rời nào ghép thành từ nối كَتَبَ?",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "Dạng đầu từ كـ là Kaf, tiếp theo là Ta (ـتـ) và Ba (ـب)."
        },
        "IQ2-04": {
            "q": "Trong từ قَالَ, âm tiết nào được kéo dài 2 phách (Mad Thabi‘i)?",
            "opts": [
                "Chỉ âm tiết cuối (la)",
                "Cả hai âm tiết đều đọc ngắn",
                "Cả hai âm tiết đều đọc dài",
                "Âm tiết mở đầu (qā)"
            ],
            "exp": "Alif câm sau Qaf mang Fathah kéo dài qā thành 2 phách còn la giữ 1 phách."
        },
        "IQ2-05": {
            "q": "Dấu Fathah đứng thẳng trên các từ như هٰذَا và ذٰلِكَ được đọc kéo dài bao nhiêu phách?",
            "opts": [
                "2 phách (tương đương Mad Alif)",
                "1 phách ngắn",
                "Đủ 5 phách",
                "Đủ 6 phách"
            ],
            "exp": "Fathah đứng thẳng tương đương kéo dài 2 phách Mad Thabi'i."
        },
        "IQ2-06": {
            "q": "Cách phát âm nào đặt đúng độ kéo dài 2 phách trong جَاهَدَ?",
            "opts": [
                "jahadā (dài ở cuối)",
                "jāhada (dài ở đầu)",
                "jahāda (dài ở giữa)",
                "jāhādā (dài ở đầu và cuối)"
            ],
            "exp": "Jā (2 phách với Alif), ha (1 phách), da (1 phách)."
        },
        "IQ2-07": {
            "q": "Chữ ở giữa trong từ nối جَعَلَ là chữ gì?",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "Khi nối ở giữa từ, 'Ain khép lại thành vòng tam giác (ـعـ)."
        },
        "IQ2-08": {
            "q": "Tại sao các chữ trong رَزَقَ viết tách rời thay vì nối liền?",
            "opts": [
                "Các chữ kéo dài Mad",
                "Các chữ bật âm Qalqalah",
                "Các chữ hòa âm Idgham",
                "Các chữ không nối sang trái"
            ],
            "exp": "Cả Ra và Za đều không thể nối vào chữ đứng sau chúng ở bên trái."
        },
        "IQ2-09": {
            "q": "Lựa chọn nào cho thấy cách viết nối đúng của các chữ này?",
            "exp": "Shad nối Alif, Alif ngắt trước Ha, và Ha nối Ba -> صَاحَبَ."
        },
        "IQ2-10": {
            "q": "Lỗi đọc phổ biến nào cần tránh khi phát âm كَانَ?",
            "opts": [
                "Giữ kā trong 2 phách",
                "Vô tình kéo dài âm na cuối từ",
                "Đọc na dứt khoát trong 1 phách",
                "Phát âm kā nhẹ nhàng"
            ],
            "exp": "Chỉ có kā mang Alif Mad (2 phách); na cuối có Fathah ngắn nên giữ 1 phách."
        },
        "IQ3-01": {
            "q": "Cách phát âm đúng của từ này là gì?",
            "exp": "Cả ba âm tiết đều ngắn (mỗi âm 1 phách): sa-mi-‘a."
        },
        "IQ3-02": {
            "q": "Trong قِيلَ, chữ Ya câm (يْ) sau Kasrah đóng vai trò gì?",
            "opts": [
                "Dấu dừng bắt buộc (Waqaf)",
                "Kéo dài nguyên âm 'i' thành 2 phách (Mad)",
                "Tạo độ bật Qalqalah",
                "Nhấn đôi phụ âm tiếp theo"
            ],
            "exp": "Kasrah đi cùng Ya câm tạo thành Mad Thabi'i 2 phách ('ī')."
        },
        "IQ3-03": {
            "q": "Cách đọc nào khớp với thứ tự Dhammah, Kasrah và Fathah trong رُزِقَ?",
            "exp": "Dhammah (ru) - Kasrah (zi) - Fathah (qa)."
        },
        "IQ3-04": {
            "q": "Trong يَقُولُ, âm tiết nào được giữ 2 phách?",
            "opts": [
                "ya",
                "lu",
                "Tất cả âm tiết",
                "qū"
            ],
            "exp": "Dhammah cùng Wawu câm kéo dài âm tiết qū thành 2 phách."
        },
        "IQ3-05": {
            "q": "Dhammah lộn ngược (ـٗ) và Kasrah đứng (ـٖ) được kéo dài bao nhiêu phách?",
            "opts": [
                "2 phách (Mad Shilah)",
                "1 phách ngắn",
                "4 phách",
                "6 phách"
            ],
            "exp": "Dhammah lộn ngược và Kasrah đứng biểu thị kéo dài 2 phách."
        },
        "IQ3-06": {
            "q": "Chữ Alif câm ở cuối sau Wawu trong các động từ số nhiều như كَفَرُوا và عَمِلُوا có chức năng gì?",
            "opts": [
                "Kéo dài nguyên âm lên 4 phách",
                "Dấu chính tả số nhiều (Alif Far'iyah, không đọc)",
                "Phát âm như chữ 'a' ngắn ở cuối",
                "Đánh dấu ngân mũi"
            ],
            "exp": "Alif Far'iyah không đọc; rū và lū vẫn giữ 2 phách."
        },
        "IQ3-07": {
            "q": "Trong نُوحِيهَا, ba chữ Mad 2 phách liên tiếp theo đúng thứ tự là gì?",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū (Wawu) - hī (Ya) - hā (Alif)."
        },
        "IQ3-08": {
            "q": "Nguyên âm Kasrah ( ـِ ) và Dhammah ( ـُ ) phải được phát âm như thế nào?",
            "opts": [
                "Kasrah nghiêng sang 'e', Dhammah nghiêng sang 'o'",
                "Cả hai đọc nhẹ trong mũi",
                "Kasrah luôn giữ 2 phách",
                "Âm 'i' thuần rõ cho Kasrah và âm 'u' tròn cho Dhammah"
            ],
            "exp": "Giữ Kasrah sắc nét âm 'i' và Dhammah tròn âm 'u', không trượt sang 'e' hay 'o'."
        },
        "IQ3-09": {
            "q": "Phiên âm Latinh nào giữ đúng các âm tiết ngắn và 2 phách của يُجَادِلُونَ?",
            "exp": "Yu (1 phách), jā (2), di (1), lū (2), na (1)."
        },
        "IQ3-10": {
            "q": "Từ nào chứa kéo dài Mad Ya 2 phách?",
            "exp": "'Azhīmin có Ya câm đứng sau Kasrah trên Zha."
        },
        "IQ4-01": {
            "q": "Thứ tự chính xác của âm Tanwin trong ba dạng này là gì?",
            "exp": "Fathatain (-an), Kasratain (-in), Dhammatain (-un)."
        },
        "IQ4-02": {
            "q": "Nhóm nào chỉ gồm đúng năm chữ Qalqalah (bật âm) khi mang Sukun?",
            "exp": "Năm chữ Qalqalah được gom trong Quthbu Jadin (ق ط ب ج د)."
        },
        "IQ4-03": {
            "q": "Chữ mang Sukun Lam, Mim và Nun phải được phát âm như thế nào trong الْحَمْدُ và أَنْعَمْتَ?",
            "opts": [
                "Kèm bật âm Qalqalah",
                "Giữ đủ 2 phách",
                "Ngắt gọn rõ ràng không bật âm",
                "Lược bỏ không đọc"
            ],
            "exp": "Không bao giờ làm bật âm các phụ âm không phải Qalqalah như Lam, Mim hoặc Nun khi đứng yên."
        },
        "IQ4-04": {
            "q": "Tại sao خَوْفٌ và بَيْتٌ tạo ra âm lướt mềm mại (Harf Lin)?",
            "opts": [
                "Wawu hoặc Ya Sukun sau Dhammah",
                "Wawu hoặc Ya nhân đôi ở cuối",
                "Wawu hoặc Ya Sukun sau Kasrah",
                "Wawu hoặc Ya Sukun sau Fathah"
            ],
            "exp": "Fathah theo sau bởi Wawu câm hoặc Ya câm lướt êm nhẹ (Lin)."
        },
        "IQ4-05": {
            "q": "Trong يَقْطَعُونَ và يَدْخُلُونَ, quy tắc nào áp dụng cho Qaf và Dal Sukun ở giữa từ?",
            "opts": [
                "Qalqalah Sughra (bật nhẹ giữa từ)",
                "Izhar Halqi",
                "Idgham Bighunnah",
                "Mad Thabi'i"
            ],
            "exp": "Chữ Qalqalah mang Sukun ở giữa từ là Qalqalah Sughra."
        },
        "IQ4-06": {
            "q": "Tại sao Nun Sukun ở đây được đọc rõ không ngân mũi (Izhar Halqi)?",
            "opts": [
                "Nó đứng trước chữ Qalqalah",
                "Nó gặp chữ cổ họng (ء / ع)",
                "Nó đứng ở cuối câu kinh",
                "Nó mang dấu Tasydid"
            ],
            "exp": "6 chữ cổ họng của Izhar Halqi là ء هـ ع ح غ خ."
        },
        "IQ4-07": {
            "q": "Cặp cụm từ nào CẢ HAI đều áp dụng quy tắc đọc rõ Izhar Halqi?",
            "exp": "Tanwin gặp chữ cổ họng 'Ain (ع) và Ha (ح) được phát âm rõ ràng."
        },
        "IQ4-08": {
            "q": "Cách đọc Latinh chính xác cho cụm từ này là gì?",
            "exp": "Nun Sukun gặp Ghain (chữ cổ họng), nên 'min' phát âm rõ không ngân mũi."
        },
        "IQ4-09": {
            "q": "Chữ nào mang Sukun trong مَسْجِدٌ và phải trôi êm mà không bật?",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun: để Sin tuôn nhẹ nhàng với âm xì trong sạch mà không bật."
        },
        "IQ4-10": {
            "q": "Sau khi bật nhẹ Ba Sukun trong يَبْتَغُونَ, chữ có một chấm trên theo sau Ta là chữ nào?",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na dùng Ghain (غ) có 1 chấm ở trên."
        },
        "IQ5-01": {
            "q": "Cuối câu حَكِيمًا được phát âm thế nào khi dừng (Waqaf)?",
            "opts": [
                "'alīman hakīmā (Mad 'Iwadh 2 phách)",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "Dừng ở Fathatain đổi '-an' thành âm '-ā' 2 phách (Mad 'Iwadh)."
        },
        "IQ5-02": {
            "q": "Khi dừng (Waqaf) ở cuối, رَحْمَةً và جَنَّةً phát âm ra sao?",
            "opts": [
                "rahmatā và jannatā",
                "rahmah và jannah (âm gió h)",
                "rahmat và jannat",
                "rahmatan và jannatan"
            ],
            "exp": "Ta Marbuthah (ة) biến thành Ha câm (ـهْ) mỗi khi bạn dừng ở đó."
        },
        "IQ5-03": {
            "q": "Hai chữ nhân đôi nào đòi hỏi giữ ngân mũi Ghunnah đủ 2 phách (Ghunnah Musyaddadah)?",
            "opts": [
                "بّ và دّ",
                "لّ và رّ",
                "نّ và مّ",
                "سّ và شّ"
            ],
            "exp": "Nun nhân đôi (نّ) và Mim nhân đôi (مّ) luôn giữ ngân mũi 2 phách (vd. إِنَّ, ثُمَّ)."
        },
        "IQ5-04": {
            "q": "Cặp từ nào thể hiện rõ Alif Lam Qamariyah đối chiếu với Alif Lam Syamsiyah?",
            "opts": [
                "الشَّمْسُ và الرَّحْمٰنُ",
                "الْقَمَرُ và الْكِتَابُ",
                "النَّاسُ và الضَّالِّينَ",
                "الْقَمَرُ và الشَّمْسُ"
            ],
            "exp": "Al-qamaru đọc rõ Lam (Qamariyah), trong khi Asy-syamsu hòa Lam vào Syin (Syamsiyah)."
        },
        "IQ5-05": {
            "q": "Trong các ví dụ này, Nun Sukun hòa quyện kèm tiếng ngân mũi 2 phách nhờ quy tắc nào?",
            "opts": [
                "Idgham Bighunnah",
                "Idgham Bilaghunnah",
                "Izhar Halqi",
                "Qalqalah Kubra"
            ],
            "exp": "Nun Sukun/Tanwin gặp ي ن م و hòa vào nhau kèm ngân mũi 2 phách (Idgham Bighunnah)."
        },
        "IQ5-06": {
            "q": "Cách đọc chuẩn cho các cụm Idgham Bilaghunnah này là gì?",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn (không ngân mũi)",
                "Mir-rabbihim kèm ngân mũi 2 phách",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Khi Nun Sukun/Tanwin gặp ل hoặc ر, hòa trọn hoàn toàn không ngân mũi."
        },
        "IQ5-07": {
            "q": "Chữ Lam trong Lafaz Allah được đọc nhẹ (Tarqiq) ở đây vì nguyên âm đứng trước là ...",
            "opts": [
                "Fathah",
                "Dhammah",
                "Kasrah",
                "Sukun"
            ],
            "exp": "Kasrah đứng trước làm chữ Lam trong Allah đọc nhẹ/mỏng (Tarqiq)."
        },
        "IQ5-08": {
            "q": "Ngược lại, Lafaz Allah đọc dày nặng (Tafkhim) trong các ví dụ này vì nó theo sau ...",
            "opts": [
                "Kasrah hoặc Sukun",
                "Kasratain",
                "Chỉ Tanwin",
                "Fathah hoặc Dhammah"
            ],
            "exp": "Fathah hoặc Dhammah đứng trước làm chữ Lam trong Allah đầy và nặng (Tafkhim)."
        },
        "IQ5-09": {
            "q": "Nguyên âm được kéo dài bao nhiêu phách trước khi nhấn phụ âm Tasydid trong Mad Lazim?",
            "opts": [
                "Đủ 6 phách (Mad Lazim)",
                "2 phách",
                "3 phách",
                "1 phách ngắn"
            ],
            "exp": "Chữ Mad đi thẳng trước Tasydid trong một từ được giữ đủ 6 phách."
        },
        "IQ5-10": {
            "q": "Những từ nào là ngoại lệ thuộc Izhar Mutlaq (Nun Sukun + Ya/Wawu trong một từ đọc rõ)?",
            "exp": "Bốn từ Izhar Mutlaq là Ad-dunyā, Bun-yān, Qin-wān và Shin-wān."
        },
        "IQ6-01": {
            "q": "Đổi Nun Sukun hoặc Tanwin trước Ba thành âm 'm' ngân mũi 2 phách được gọi là ...",
            "opts": [
                "Iqlab",
                "Izhar Halqi",
                "Idgham Bilaghunnah",
                "Qalqalah"
            ],
            "exp": "Iqlab chuyển Nun/Tanwin trước Ba thành âm Mim nhẹ kèm 2 phách Ghunnah."
        },
        "IQ6-02": {
            "q": "Mim Sukun phát âm ra sao khi theo sau bởi Wawu hoặc Fa?",
            "opts": [
                "Ikhfa Syafawi (ngân mũi)",
                "Izhar Syafawi (rõ ràng trên môi)",
                "Idgham Mimi",
                "Iqlab"
            ],
            "exp": "Mim Sukun gặp Wawu hoặc Fa phải phát âm thật rõ trên môi không trì hoãn ngân mũi."
        },
        "IQ6-03": {
            "q": "Khi dừng ở cuối qadīr, chữ cái Ra cuối cùng được đọc như thế nào?",
            "opts": [
                "Dày (Tafkhim)",
                "Bật (Qalqalah)",
                "Mỏng (Tarqiq) vì đứng sau Ya câm",
                "Giữ kèm 2 phách ngân mũi"
            ],
            "exp": "Dừng ở Ra ngay sau Ya câm làm âm Ra mỏng nhẹ (Tarqiq)."
        },
        "IQ6-04": {
            "q": "Các chữ mở đầu Surah طه và يس được đọc với độ dài phách nào?",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "Các chữ trong حي طهر đọc 2 phách (Thā, Hā, Yā = mỗi chữ 2 phách); Sīn (س) đọc 6 phách."
        },
        "IQ6-05": {
            "q": "Ký hiệu dừng trong Mushaf قلى (Al-Waqfu Aula) và صلى (Al-Washlu Aula) nghĩa là gì?",
            "opts": [
                "قلى = nên dừng; صلى = nên đọc tiếp",
                "قلى = cấm dừng; صلى = bắt buộc dừng",
                "Cả hai ký hiệu đòi hỏi dừng bắt buộc",
                "Cả hai ký hiệu đều cấm dừng"
            ],
            "exp": "Qif / Al-Waqfu Aula ưu tiên dừng; Shil / Al-Washlu Aula ưu tiên đọc nối tiếp không dừng."
        },
        "IQ6-06": {
            "q": "Khi bắt đầu đọc (Ibtida’) từ động từ ادْعُ và اهْدِنَا, nguyên âm mở đầu nào áp dụng cho Hamzah Washal?",
            "opts": [
                "Id'u & Uhdinā",
                "Ud'u & Ihdinā",
                "Ad'u & Ahdinā",
                "Ud'u & Uhdinā"
            ],
            "exp": "Xem chữ thứ 3 của động từ: Dhammah bắt đầu bằng 'U', còn Kasrah/Fathah bắt đầu bằng 'I'."
        },
        "IQ6-07": {
            "q": "Dấu Saktah (سكته) được đọc như thế nào trong Kinh Qur’an?",
            "opts": [
                "Dừng hẳn và hít thở sâu",
                "Hòa Lam vào Ra kèm ngân mũi",
                "Ngưng im lặng ~2 phách KHÔNG lấy hơi",
                "Kéo dài nguyên âm trước 6 phách"
            ],
            "exp": "Saktah là khoảng ngưng lặng gọn (~2 phách) không ngắt hơi trước khi đọc tiếp."
        },
        "IQ6-08": {
            "q": "Trong truyền bản Hafs ‘an ‘Ashim, từ nào thể hiện Imalah Kubra (nghiêng rā sang rē)?",
            "exp": "Trong QS. Hud: 41, مَجْرٰىهَا đọc theo Imalah là 'majrēhā'."
        },
        "IQ6-09": {
            "q": "Với dấu bầu dục Shifr Mustathil trên Alif của أَنَا, từ này đọc thế nào khi nối tiếp (Washal)?",
            "opts": [
                "walā ana 'ābidun (ana ngắn, 1 phách)",
                "walā anā 'ābidun (anā dài, 2 phách)",
                "walā anā 'ābidun (anā dài, 4 phách)",
                "walā an 'ābidun (nun câm)"
            ],
            "exp": "Shifr Mustathil bỏ độ dài Alif khi đọc nối (washal), giữ ana 1 phách."
        },
        "IQ6-10": {
            "q": "Trong Surah Al-Ikhlas, quy tắc nào áp dụng cho chữ Dal cuối khi dừng ở cuối cả hai câu kinh?",
            "opts": [
                "Idgham Bilaghunnah",
                "Qalqalah Kubra (bật mạnh ở cuối)",
                "Ikhfa Haqiqi",
                "Mad 'Iwadh"
            ],
            "exp": "Khi một chữ Qalqalah bị dừng ở cuối câu (thành Sukun do Waqaf), nó tạo Qalqalah Kubra."
        }
    },
    "zh": {
        "IQ1-01": {
            "q": "下列独立字母组合如何在不拼读字母名的情况下直接连读？",
            "exp": "下1点 = Ba，上2点 = Ta，上3点 = Tsa。"
        },
        "IQ1-02": {
            "q": "哪一个带开口符 Fathah 的字母没有点，且从喉部中段清亮发出（ha）？",
            "exp": "字母 Ha（حَ）没有点，发音部位在喉部中段且音色清亮。"
        },
        "IQ1-03": {
            "q": "这组字母的准确读音顺序是什么？",
            "exp": "Dal（无点）、Dzal（1点）、Ra（无点）、Za（1点）。"
        },
        "IQ1-04": {
            "q": "以下哪个字母属于厚音（Isti‘la）组，使其开口符发浑厚圆润的音？",
            "exp": "Shad（صَ）是高腭厚音字母，发音浑厚饱满（sha/sho）。"
        },
        "IQ1-05": {
            "q": "这三个字母按顺序对应的正确拉丁注音是什么？",
            "exp": "从右向左依次为：Dhad（ضَ）、Tha（طَ）、Zha（ظَ）。"
        },
        "IQ1-06": {
            "q": "在《Iqro》第一册中，发 'Ain（عَ）与 Alif（اَ）的主要区别是什么？",
            "opts": [
                "'Ain 需拖长 2 拍",
                "'Ain 在喉部中段清晰用力发出",
                "'Ain 通过鼻腔发鼻音",
                "两者的发音部位完全相同"
            ],
            "exp": "与 Alif 不同，'Ain 的发音部位在喉部中段，发音清晰有力。"
        },
        "IQ1-07": {
            "q": "哪一对字母基本字形相同，仅靠上方 1 点（fa）与上方 2 点（qa）区分？",
            "exp": "Fa（فَ）上方有 1 点，Qaf（قَ）上方有 2 点。"
        },
        "IQ1-08": {
            "q": "这三个字母的准确发音顺序是什么？",
            "exp": "Syin（3点）、Shad（厚音无点）、Dhad（厚音1点）。"
        },
        "IQ1-09": {
            "q": "字母 Ha（هَـ）的发音部位出自哪里？",
            "opts": [
                "喉部最深处（胸腔共鸣）",
                "舌尖抵住上齿",
                "双唇紧闭",
                "鼻腔共鸣带哼音"
            ],
            "exp": "大 Ha（هَـ）出自喉部最深处（喉根）。"
        },
        "IQ1-10": {
            "q": "在《Iqro》第一册所有页面中，每个带开口符的单字母应读几拍？",
            "opts": [
                "长音 2 拍",
                "短促干脆的 1 拍",
                "摆动 4 拍",
                "完整 6 拍"
            ],
            "exp": "《Iqro》第一册所有短音 Fathah 字母都必须简短清晰地读作 1 拍。"
        },
        "IQ2-01": {
            "q": "这个三字母连写词的准确读音是什么？",
            "exp": "Nun（上1点）、Ba（下1点）、Ta（上2点）-> nabata。"
        },
        "IQ2-02": {
            "q": "哪一组列出了 6 个不能向左与后续字母相连的阿拉伯字母？",
            "exp": "Alif、Dal、Dzal、Ra、Za 与 Wawu 只能从右侧连接，绝不向左连接。"
        },
        "IQ2-03": {
            "q": "连写词 كَتَبَ 由哪三个独立字母组成？",
            "opts": [
                "Lam - Ta - Ba",
                "Kaf - Nun - Ta",
                "Kaf - Ta - Ba",
                "Qaf - Ta - Ba"
            ],
            "exp": "词首形式 كـ 是 Kaf，接着是 Ta（ـتـ）和 Ba（ـب）。"
        },
        "IQ2-04": {
            "q": "在单词 قَالَ 中，哪个音节需要延长读 2 拍（自然长音 Mad Thabi‘i）？",
            "opts": [
                "仅结尾音节（la）",
                "两个音节都读短音",
                "两个音节都读长音",
                "开头音节（qā）"
            ],
            "exp": "带 Fathah 的 Qaf 后的静符 Alif 将 qā 延长至 2 拍，而 la 保持 1 拍。"
        },
        "IQ2-05": {
            "q": "在 هٰذَا 和 ذٰلِكَ 等词中，竖立的开口符需要拖长读几拍？",
            "opts": [
                "2 拍（等同于 Mad Alif）",
                "短 1 拍",
                "完整 5 拍",
                "完整 6 拍"
            ],
            "exp": "竖立开口符等同于 2 拍自然长音 Mad Thabi'i。"
        },
        "IQ2-06": {
            "q": "哪种读法正确标出了 جَاهَدَ 中的 2 拍长音位置？",
            "opts": [
                "jahadā（词尾拖长）",
                "jāhada（词首拖长）",
                "jahāda（词中拖长）",
                "jāhādā（词首与词尾都拖长）"
            ],
            "exp": "Jā（带 Alif 读 2 拍）、ha（1 拍）、da（1 拍）。"
        },
        "IQ2-07": {
            "q": "连写词 جَعَلَ 中间的字母是什么？",
            "opts": [
                "Ha (ح)",
                "Mim (م)",
                "'Ain (ع)",
                "Ghain (غ)"
            ],
            "exp": "'Ain 在词中连接时闭合为三角环状（ـعـ）。"
        },
        "IQ2-08": {
            "q": "为什么 رَزَقَ 中的字母分开书写而不连写？",
            "opts": [
                "属于长音 Mad 字母",
                "属于弹音 Qalqalah 字母",
                "属于叠音 Idgham 字母",
                "属于不可向左连接的字母"
            ],
            "exp": "Ra 与 Za 都不能向左侧与后续字母相连。"
        },
        "IQ2-09": {
            "q": "哪一项展示了这些字母的正确连写形式？",
            "exp": "Shad 连接 Alif，Alif 在 Ha 前断开，Ha 连接 Ba -> صَاحَبَ。"
        },
        "IQ2-10": {
            "q": "读 كَانَ 时必须避免哪项常见错误？",
            "opts": [
                "把 kā 拖长 2 拍",
                "误将词尾的 na 也读成拖长音",
                "干脆地用 1 拍读 na",
                "轻读 kā"
            ],
            "exp": "只有 kā 带有 Alif 长音（2 拍）；词尾 na 是短开口符，保持 1 拍。"
        },
        "IQ3-01": {
            "q": "这个单词的正确读音是什么？",
            "exp": "三个音节都是短音（各 1 拍）：sa-mi-‘a。"
        },
        "IQ3-02": {
            "q": "在 قِيلَ 中，齐齿符后的静符 Ya（يْ）起什么作用？",
            "opts": [
                "强制停顿记号（Waqaf）",
                "将 'i' 元音延长至 2 拍（Mad）",
                "触发 Qalqalah 弹音",
                "使后续辅音重读"
            ],
            "exp": "齐齿符后接静符 Ya 构成 2 拍自然长音 Mad Thabi'i（'ī'）。"
        },
        "IQ3-03": {
            "q": "哪一项读音符合 رُزِقَ 中合口符、齐齿符与开口符的顺序？",
            "exp": "合口符（ru）- 齐齿符（zi）- 开口符（qa）。"
        },
        "IQ3-04": {
            "q": "在 يَقُولُ 中，哪个音节需要保持 2 拍？",
            "opts": [
                "ya",
                "lu",
                "全部音节",
                "qū"
            ],
            "exp": "合口符加静符 Wawu 将音节 qū 延长至 2 拍。"
        },
        "IQ3-05": {
            "q": "倒立合口符（ـٗ）与竖立齐齿符（ـٖ）要延长读几拍？",
            "opts": [
                "2 拍（Mad Shilah）",
                "短 1 拍",
                "4 拍",
                "6 拍"
            ],
            "exp": "倒立合口符和竖立齐齿符均表示 2 拍长音。"
        },
        "IQ3-06": {
            "q": "在复数动词如 كَفَرُوا 和 عَمِلُوا 中，Wawu 末尾不发音的 Alif 有什么作用？",
            "opts": [
                "将元音延长至 4 拍",
                "复数拼写标记（Alif Far'iyah，不发音）",
                "在词尾读作短音 'a'",
                "标示鼻腔哼音"
            ],
            "exp": "Alif Far'iyah 不发音；rū 和 lū 仍为 2 拍。"
        },
        "IQ3-07": {
            "q": "在 نُوحِيهَا 中，按顺序连续出现的三个 2 拍长音字母是什么？",
            "opts": [
                "Alif - Wawu - Ya",
                "Ya - Alif - Wawu",
                "Wawu - Ya - Alif",
                "Wawu - Alif - Ya"
            ],
            "exp": "Nū（Wawu）- hī（Ya）- hā（Alif）。"
        },
        "IQ3-08": {
            "q": "齐齿符（ ـِ ）和合口符（ ـُ ）的元音必须如何发音？",
            "opts": [
                "齐齿符偏向 'e'，合口符偏向 'o'",
                "两者都在鼻腔内弱化",
                "齐齿符一律保持 2 拍",
                "齐齿符发纯正清晰的 'i'，合口符发圆润的 'u'"
            ],
            "exp": "保持齐齿符清晰的 'i' 与合口符圆润的 'u'，不要滑向 'e' 或 'o'。"
        },
        "IQ3-09": {
            "q": "哪项拉丁音译准确保留了 يُجَادِلُونَ 中的短音节与 2 拍长音节？",
            "exp": "Yu（1 拍）、jā（2）、di（1）、lū（2）、na（1）。"
        },
        "IQ3-10": {
            "q": "哪个单词包含 2 拍 Mad Ya 长音？",
            "exp": "'Azhīmin 中 Zha 的齐齿符后带有静符 Ya。"
        },
        "IQ4-01": {
            "q": "这三种形式中鼻音双符（Tanwin）的准确读音顺序是什么？",
            "exp": "双开口符（-an）、双齐齿符（-in）、双合口符（-un）。"
        },
        "IQ4-02": {
            "q": "哪一组严格由带静符时产生弹音（Qalqalah）的五个字母组成？",
            "exp": "五个弹音字母汇集在口诀 Quthbu Jadin（ق ط ب ج د）中。"
        },
        "IQ4-03": {
            "q": "在 الْحَمْدُ 和 أَنْعَمْتَ 中，带静符的 Lam、Mim 和 Nun 应如何发音？",
            "opts": [
                "带 Qalqalah 弹音",
                "完整拖长 2 拍",
                "干脆收音停止，不带任何弹音",
                "完全省略不读"
            ],
            "exp": "切勿让非弹音辅音（如带静符的 Lam、Mim 或 Nun）产生弹音。"
        },
        "IQ4-04": {
            "q": "为什么 خَوْفٌ 和 بَيْتٌ 会产生柔和滑音（柔音 Harf Lin）？",
            "opts": [
                "合口符后的 Wawu 或 Ya 静符",
                "词尾重叠的 Wawu 或 Ya",
                "齐齿符后的 Wawu 或 Ya 静符",
                "开口符后的 Wawu 或 Ya 静符"
            ],
            "exp": "开口符后接静符 Wawu 或静符 Ya 时柔和滑动（Lin）。"
        },
        "IQ4-05": {
            "q": "在 يَقْطَعُونَ 和 يَدْخُلُونَ 中，词中的 Qaf 静符与 Dal 静符适用哪条规则？",
            "opts": [
                "小弹音 Qalqalah Sughra（词中轻弹）",
                "显音 Izhar Halqi",
                "带鼻音叠音 Idgham Bighunnah",
                "自然长音 Mad Thabi'i"
            ],
            "exp": "位于词中且带静符的弹音字母读作小弹音 Qalqalah Sughra。"
        },
        "IQ4-06": {
            "q": "为什么此处的 Nun 静符要清晰读出而不带鼻音（Izhar Halqi）？",
            "opts": [
                "它位于弹音字母之前",
                "它遇到喉音字母（ء / ع）",
                "它位于经文末尾",
                "它带有叠音符 Tasydid"
            ],
            "exp": "Izhar Halqi 的 6 个喉音字母为 ء هـ ع ح غ خ。"
        },
        "IQ4-07": {
            "q": "哪一组短语全部应用了清晰显音 Izhar Halqi 规则？",
            "exp": "双符 Tanwin 遇到喉音字母 'Ain（ع）和 Ha（ح）时清晰读出。"
        },
        "IQ4-08": {
            "q": "该短语的准确拉丁读音是什么？",
            "exp": "Nun 静符遇到喉音字母 Ghain，因此 'min' 清晰读出而不带鼻音。"
        },
        "IQ4-09": {
            "q": "在 مَسْجِدٌ 中哪个字母带静符且必须顺畅发出清音而不弹音？",
            "opts": [
                "Sin (سْ)",
                "Jim (ج)",
                "Mim (م)",
                "Dal (دٌ)"
            ],
            "exp": "Mas-jidun：让 Sin 带出清晰柔和的嘶声流出，不要弹音。"
        },
        "IQ4-10": {
            "q": "在 يَبْتَغُونَ 中轻弹 Ba 静符后，Ta 后面跟着哪个上方有一点的字母？",
            "opts": [
                "'Ain (ع)",
                "Ghain (غ)",
                "Fa (ف)",
                "Kha (خ)"
            ],
            "exp": "Yab-ta-ghū-na 使用上方有 1 点的 Ghain（غ）。"
        },
        "IQ5-01": {
            "q": "经文结尾 حَكِيمًا 在停顿（Waqaf）时应如何发音？",
            "opts": [
                "'alīman hakīmā（代偿长音 Mad 'Iwadh 2 拍）",
                "'alīman hakīman",
                "'alīman hakīmah",
                "'alīman hakīm"
            ],
            "exp": "在双开口符处停顿时，'-an' 变为 2 拍的 '-ā' 音（Mad 'Iwadh）。"
        },
        "IQ5-02": {
            "q": "在末尾停顿（Waqaf）时，رَحْمَةً 和 جَنَّةً 的读音如何？",
            "opts": [
                "rahmatā 与 jannatā",
                "rahmah 与 jannah（气音 h）",
                "rahmat 与 jannat",
                "rahmatan 与 jannatan"
            ],
            "exp": "圆体 Ta（ة）在停顿时一律变为轻静的 Ha 静符（ـهْ）。"
        },
        "IQ5-03": {
            "q": "哪两个带叠音符的字母必须保持完整 2 拍鼻音（Ghunnah Musyaddadah）？",
            "opts": [
                "بّ 与 دّ",
                "لّ 与 رّ",
                "نّ 与 مّ",
                "سّ 与 شّ"
            ],
            "exp": "重叠 Nun（نّ）与重叠 Mim（مّ）始终保持 2 拍鼻音（如 إِنَّ、ثُمَّ）。"
        },
        "IQ5-04": {
            "q": "哪一组词对清楚展示了太阴字母（Alif Lam Qamariyah）与太阳字母（Alif Lam Syamsiyah）的区别？",
            "opts": [
                "الشَّمْسُ 与 الرَّحْمٰنُ",
                "الْقَمَرُ 与 الْكِتَابُ",
                "النَّاسُ 与 الضَّالِّينَ",
                "الْقَمَرُ 与 الشَّمْسُ"
            ],
            "exp": "Al-qamaru 清晰读出 Lam（太阴），而 Asy-syamsu 将 Lam 融入 Syin（太阳）。"
        },
        "IQ5-05": {
            "q": "在这些例子中，Nun 静符因哪条规则而带 2 拍鼻音同化？",
            "opts": [
                "带鼻音叠音 Idgham Bighunnah",
                "无鼻音叠音 Idgham Bilaghunnah",
                "喉音显音 Izhar Halqi",
                "大弹音 Qalqalah Kubra"
            ],
            "exp": "Nun 静符／Tanwin 遇 ي ن م و 时合并并保持 2 拍鼻音（Idgham Bighunnah）。"
        },
        "IQ5-06": {
            "q": "这些无鼻音叠音（Idgham Bilaghunnah）短语的准确读音是什么？",
            "opts": [
                "Min-rabbihim & hudan-lilmuttaqīn",
                "Mir-rabbihim & hudal-lilmuttaqīn（无鼻音）",
                "带 2 拍鼻音的 Mir-rabbihim",
                "Ming-rabbihim & hudam-lilmuttaqīn"
            ],
            "exp": "Nun 静符／Tanwin 遇 ل 或 ر 时完全融合，不带鼻音。"
        },
        "IQ5-07": {
            "q": "此处真主尊名中的 Lam 读轻音（Tarqiq），因为前面的元音是……",
            "opts": [
                "开口符 Fathah",
                "合口符 Dhammah",
                "齐齿符 Kasrah",
                "静符 Sukun"
            ],
            "exp": "前面的齐齿符使真主尊名中的 Lam 读得轻细（Tarqiq）。"
        },
        "IQ5-08": {
            "q": "相反，在这些例子中真主尊名读厚重音（Tafkhim），因为它紧跟在……之后。",
            "opts": [
                "齐齿符或静符",
                "双齐齿符",
                "仅双符 Tanwin",
                "开口符或合口符"
            ],
            "exp": "前面的开口符或合口符使真主尊名中的 Lam 饱满厚重（Tafkhim）。"
        },
        "IQ5-09": {
            "q": "在必延音（Mad Lazim）中，按下叠音符（Tasydid）辅音之前元音需延长几拍？",
            "opts": [
                "完整 6 拍（Mad Lazim）",
                "2 拍",
                "3 拍",
                "短 1 拍"
            ],
            "exp": "同一词内长音字母后紧接叠音符时需保持完整 6 拍。"
        },
        "IQ5-10": {
            "q": "哪些词属于绝对显音 Izhar Mutlaq 的例外（同一词内 Nun 静符 + Ya/Wawu 清晰读出）？",
            "exp": "Izhar Mutlaq 的四个词为 Ad-dunyā、Bun-yān、Qin-wān 与 Shin-wān。"
        },
        "IQ6-01": {
            "q": "将 Ba 前面的 Nun 静符或 Tanwin 变为 2 拍鼻音 'm' 的规则称为……",
            "opts": [
                "换音 Iqlab",
                "喉音显音 Izhar Halqi",
                "无鼻音叠音 Idgham Bilaghunnah",
                "弹音 Qalqalah"
            ],
            "exp": "Iqlab 将 Ba 前的 Nun/Tanwin 转换为带 2 拍鼻音 Ghunnah 的轻 Mim 音。"
        },
        "IQ6-02": {
            "q": "当 Mim 静符后接 Wawu 或 Fa 时如何发音？",
            "opts": [
                "唇音隐匿 Ikhfa Syafawi（带鼻音）",
                "唇音显音 Izhar Syafawi（双唇清晰读出）",
                "同化 Idgham Mimi",
                "换音 Iqlab"
            ],
            "exp": "Mim 静符遇 Wawu 或 Fa 必须在双唇上格外清晰发出，不拖延鼻音。"
        },
        "IQ6-03": {
            "q": "在 qadīr 末尾停顿时，最后一个字母 Ra 如何发音？",
            "opts": [
                "厚音（Tafkhim）",
                "弹音（Qalqalah）",
                "细音（Tarqiq），因位于静符 Ya 之后",
                "保持 2 拍鼻音哼鸣"
            ],
            "exp": "在紧接静符 Ya 后的 Ra 上停顿时，Ra 读作细音（Tarqiq）。"
        },
        "IQ6-04": {
            "q": "苏拉开头字母 طه 与 يس 各按什么拍数诵读？",
            "opts": [
                "Thā (6), Hā (6) & Yā (6), Sīn (2)",
                "Thā (1), Hā (1) & Yā (1), Sīn (1)",
                "Thā (4), Hā (2) & Yā (4), Sīn (6)",
                "Thā (2), Hā (2) & Yā (2), Sīn (6)"
            ],
            "exp": "حي طهر 中的字母各读 2 拍（Thā、Hā、Yā 各 2 拍）；Sīn（س）读 6 拍。"
        },
        "IQ6-05": {
            "q": "《古兰经》穆斯哈夫停顿符号 قلى（Al-Waqfu Aula）和 صلى（Al-Washlu Aula）是什么意思？",
            "opts": [
                "قلى = 宜停顿；صلى = 宜连读",
                "قلى = 禁止停顿；صلى = 必须停顿",
                "两个符号都要求强制停顿",
                "两个符号都禁止停顿"
            ],
            "exp": "Qif / Al-Waqfu Aula 建议停顿；Shil / Al-Washlu Aula 建议不停直接连读。"
        },
        "IQ6-06": {
            "q": "从动词 ادْعُ 和 اهْدِنَا 开始诵读（Ibtida’）时，连接海姆宰（Hamzah Washal）分别带什么起首元音？",
            "exp": "看动词第 3 个字母：合口符以 'U' 开头，而齐齿符／开口符以 'I' 开头。"
        },
        "IQ6-07": {
            "q": "《古兰经》中的顿音符号 Saktah（سكته）应如何诵读？",
            "opts": [
                "完全停下并深吸一口气",
                "带鼻音将 Lam 融入 Ra",
                "在不换气的情况下静默暂停约 2 拍",
                "将前一个元音拉长 6 拍"
            ],
            "exp": "Saktah 是在不断气的情况下清脆静默暂停约 2 拍，然后继续诵读。"
        },
        "IQ6-08": {
            "q": "在哈夫斯（Hafs ‘an ‘Ashim）传述中，哪个词体现大偏音 Imalah Kubra（将 rā 偏读为 rē）？",
            "exp": "在《呼德章》第 41 节中，مَجْرٰىهَا 带偏音读作 'majrēhā'。"
        },
        "IQ6-09": {
            "q": "当 أَنَا 的 Alif 上方带有椭圆形长零符号（Shifr Mustathil）时，连读（Washal）该如何发音？",
            "opts": [
                "walā ana 'ābidun（ana 读短音 1 拍）",
                "walā anā 'ābidun（anā 读长音 2 拍）",
                "walā anā 'ābidun（anā 读长音 4 拍）",
                "walā an 'ābidun（nun 不发音）"
            ],
            "exp": "Shifr Mustathil 在连续诵读（washal）时省去 Alif 长度，使 ana 保持 1 拍。"
        },
        "IQ6-10": {
            "q": "在《忠诚章》（Surah Al-Ikhlas）中，于两节末尾停顿时，最后一个字母 Dal 适用哪条规则？",
            "opts": [
                "无鼻音叠音 Idgham Bilaghunnah",
                "大弹音 Qalqalah Kubra（句末强弹）",
                "真隐音 Ikhfa Haqiqi",
                "代偿长音 Mad 'Iwadh"
            ],
            "exp": "弹音字母在节末因停顿（Waqaf）变为静符时，触发大弹音 Qalqalah Kubra。"
        }
    }
};
