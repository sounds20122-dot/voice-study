/* =====================================================================
   STUDY SETTINGS  —  the only file you need to edit.

   Three rules that keep this file working:
   1. Every piece of text is inside double quotes: "like this".
      If your text itself needs a double quote, write \" instead.
   2. Keep every comma at the end of a line exactly where it is.
      (When you add a new line to a list, copy an existing line
      including its comma.)
   3. Lines starting with // are notes for you. The page ignores them.

   If you make a mistake, the page shows a message telling you
   which line to look at. See "3-EDITING-GUIDE.md" for examples.
   ===================================================================== */

window.STUDY_CONFIG = {

  // ------------------------------------------------------------------
  // A. BASIC SETTINGS
  // ------------------------------------------------------------------

  // The address of your Google script (setup guide, step 4).
  // While this still says PASTE..., the page runs in TEST MODE:
  // everything works, but nothing is sent anywhere.
  submitUrl: "https://script.google.com/macros/s/AKfycbwggLBVYyc0hbiNPG0LdWooiHY13qGthIuqT1iw4HvMpVZfFugGLRYWbUQf2vw6PFg6/exec",

  // Email shown on the consent and thank-you screens, for deletion requests.
  contactEmail: "sounds20122@gmail.com",

  // Change this whenever you change the consent text (it is saved with every recording).
  consentVersion: "v1-2026-12",

  recording: {
    maxSeconds: 30,     // longest allowed recording, in seconds
    allowSkip: true,    // true = show a "Skip" button on each sentence; false = every sentence is required
  },


  // ------------------------------------------------------------------
  // B. RECORDING PROMPTS  (separate lists for Hebrew and English)
  //
  //   Each section has:
  //   id:           short code used in folder and file names.
  //                 Only English letters, numbers, _ or -. No spaces.
  //                 Never reuse an old id for different content.
  //   instructions: shown above the sentence (optional).
  //   items:        the sentences to read, one per line, in quotes, with a comma.
  //
  //   The sentences below are PLACEHOLDERS. Replace them with your own.
  // ------------------------------------------------------------------
  prompts: {

    he: [
      {
        id: "he_s_z",
        instructions: "קראו את המשפט בקול, בקצב רגיל:",
        items: [
          "סבתא סורגת סוודר סגול בסלון.",
          "זאב זריז זינק מעל הגדר.",
          "הספר הזה מונח על הכיסא.",
        ],
      },
      {
        id: "he_sh_ts",
        instructions: "קראו את המשפט בקול, בקצב רגיל:",
        items: [
          "שושנה שרה שיר שמח בשבת.",
          "צביקה צייר ציפור צבעונית.",
        ],
      },
    ],

    en: [
      {
        id: "en_s_z",
        // For English sections, write the instructions in both languages,
        // because Hebrew participants may also do the English part.
        instructions: { en: "Read the sentence aloud at a normal pace:", he: "קראו את המשפט באנגלית בקול, בקצב רגיל:" },
        items: [
          "Sally sells seashells by the seashore.",
          "The zebra is zooming past the zoo.",
        ],
      },
      {
        id: "en_sh",
        instructions: { en: "Read the sentence aloud at a normal pace:", he: "קראו את המשפט באנגלית בקול, בקצב רגיל:" },
        items: [
          "She should shop for shoes on Sunday.",
        ],
      },
      {
        id: "en_th",
        instructions: { en: "Read the sentence aloud at a normal pace:", he: "קראו את המשפט באנגלית בקול, בקצב רגיל:" },
        items: [
          "I think these three things are worth it.",
          "My brother thanked them on Thursday.",
        ],
      },
    ],
  },


  // ------------------------------------------------------------------
  // C. QUESTIONS (screen 3)
  //
  //   value:   what is saved in the Sheet (keep it in English).
  //   he / en: what the participant sees.
  //   askText: adds a small text box when this answer is chosen ("Other").
  //   confirm: shows an extra required checkbox when this answer is chosen.
  //
  //   Keep the question ids (grew_up, age_range, native_language,
  //   other_languages, difficulty) — the Google script puts them in
  //   their own Sheet columns. Answers to any NEW question you add
  //   go into the Sheet column "extra_answers".
  // ------------------------------------------------------------------
  questions: [
    {
      id: "grew_up",
      type: "single",            // single = choose one
      required: true,
      label: { he: "איפה גדלת? (מדינה בלבד)", en: "Where did you grow up? (country only)" },
      options: [
        { value: "Israel",            he: "ישראל",            en: "Israel" },
        { value: "United States",     he: "ארצות הברית",      en: "United States" },
        { value: "United Kingdom",    he: "בריטניה",          en: "United Kingdom" },
        { value: "Other",             he: "אחר",              en: "Other",
          askText: { he: "שם המדינה בלבד", en: "Country name only" } },
        { value: "Prefer not to say", he: "מעדיף/ה לא לציין", en: "I'd rather not say" },
      ],
    },
    {
      id: "age_range",
      type: "single",
      required: true,
      label: { he: "טווח גיל", en: "Age range" },
      options: [
        { value: "Under 12",          he: "מתחת ל-12",        en: "Under 12", confirm: "guardian" },
        { value: "12-17",             he: "12–17",            en: "12–17",    confirm: "guardian" },
        { value: "18-29",             he: "18–29",            en: "18–29" },
        { value: "30-49",             he: "30–49",            en: "30–49" },
        { value: "50+",               he: "50+",              en: "50+" },
        { value: "Prefer not to say", he: "מעדיף/ה לא לציין", en: "I'd rather not say", confirm: "adult_or_guardian" },
      ],
      // The texts of the extra checkboxes used by "confirm" above:
      confirmBoxes: {
        guardian: {
          he: "הורה או אפוטרופוס מסכים/ה להקלטה הזו.",
          en: "A parent or guardian agrees to this recording.",
        },
        adult_or_guardian: {
          he: "אני בן/בת 18 ומעלה, או שהורה או אפוטרופוס מסכים/ה להקלטה הזו.",
          en: "I am 18 or older, or a parent or guardian agrees to this recording.",
        },
      },
    },
    {
      id: "native_language",
      type: "single",
      required: true,
      label: { he: "שפת אם", en: "Native language" },
      options: [
        { value: "Hebrew",  he: "עברית",  en: "Hebrew" },
        { value: "English", he: "אנגלית", en: "English" },
        { value: "Arabic",  he: "ערבית",  en: "Arabic" },
        { value: "Russian", he: "רוסית",  en: "Russian" },
        { value: "Other",   he: "אחר",    en: "Other",
          askText: { he: "איזו שפה?", en: "Which language?" } },
      ],
    },
    {
      id: "other_languages",
      type: "multi",             // multi = choose any number
      required: false,
      label: { he: "שפות נוספות שאתם מדברים", en: "Other languages you speak" },
      options: [
        { value: "Hebrew",  he: "עברית",  en: "Hebrew" },
        { value: "English", he: "אנגלית", en: "English" },
        { value: "Arabic",  he: "ערבית",  en: "Arabic" },
        { value: "Russian", he: "רוסית",  en: "Russian" },
        { value: "Other",   he: "אחר",    en: "Other",
          askText: { he: "אילו שפות?", en: "Which languages?" } },
      ],
    },
    {
      id: "difficulty",
      type: "single",
      required: true,
      label: {
        he: "האם לדעתך יש לך קושי בהגיית הצלילים ס, ז, ש, צ או TH באנגלית?",
        en: "Do you think you have difficulty pronouncing S, Z, SH or TH sounds?",
      },
      options: [
        { value: "Yes",      he: "כן",       en: "Yes" },
        { value: "No",       he: "לא",       en: "No" },
        { value: "Not sure", he: "לא בטוח/ה", en: "Not sure" },
      ],
    },
  ],


  // ------------------------------------------------------------------
  // D. ALL OTHER TEXTS ON THE PAGE
  //   Words in {curly brackets} are filled in automatically — keep them.
  //   consentParagraphs: one paragraph per line.
  // ------------------------------------------------------------------
  text: {

    he: {
      welcomeTitle: "מחקר הקלטות קול",
      welcomeSubtitle: "בחרו שפה",
      languageButton: "עברית",

      consentTitle: "לפני שמתחילים",
      consentParagraphs: [
        "תודה שבאתם לעזור! תקראו בקול כמה משפטים קצרים, וזה ייקח כ-5 דקות.",
        "ההשתתפות היא בהתנדבות ואנונימית: לא נאסף שם, אימייל, מספר טלפון או כל פרט ליצירת קשר. אפשר להפסיק בכל שלב.",
        "ההקלטות והתשובות ישמשו לאימון מודל בינה מלאכותית שמזהה שיבושים בהגייה, לצורכי מחקר, ועשויות להיות משותפות או מפורסמות בעתיד בצורה אנונימית.",
        "תקבלו מזהה אנונימי שיוצג במהלך ההקלטה ובסוף. כדי לבקש מחיקה של הנתונים שלכם, שלחו את המזהה אל {email}.",
      ],
      consentCheckbox: "אני מסכים/ה להשתתף",
      back: "חזרה",
      continue: "המשך",

      questionsTitle: "כמה שאלות קצרות",
      questionsIntro: "לא נשאל שום פרט מזהה.",
      optional: "(לא חובה)",
      pleaseAnswer: "נא לענות על השאלה",
      pleaseFillText: "נא למלא את התיבה",
      pleaseConfirm: "נא לסמן את התיבה כדי להמשיך",

      yourId: "המזהה האנונימי שלך:",
      progress: "{n} מתוך {total}",
      englishPartIntro: "החלק באנגלית: קראו את המשפטים באנגלית.",
      micHint: "בהקלטה הראשונה הדפדפן יבקש גישה למיקרופון. לחצו \"אישור\".",
      record: "הקלטה",
      stop: "עצירה",
      play: "השמעה",
      stopPlay: "עצירת השמעה",
      rerecord: "הקלטה מחדש",
      next: "הבא",
      skip: "דילוג",
      startingMic: "מפעיל מיקרופון…",
      recordingNow: "מקליט… קראו את המשפט בקול",
      recorded: "הוקלט ({sec} שניות). אפשר להשמיע, ואז ללחוץ \"הבא\".",
      maxReached: "ההקלטה נעצרה אחרי {max} שניות.",
      warnQuiet: "כמעט לא שמענו כלום. כדאי לבדוק את המיקרופון ולהקליט שוב.",
      warnClipping: "ההקלטה חזקה מדי ויש בה עיוות. כדאי להתרחק מעט מהמיקרופון ולהקליט שוב.",
      warnShort: "ההקלטה קצרה מאוד. ודאו שקראתם את כל המשפט.",
      micDenied: "אין גישה למיקרופון. כדי לאפשר: באייפון, לחצו על \"aA\" בשורת הכתובת ← הגדרות אתר ← מיקרופון ← אפשר. בכרום, לחצו על סמל המנעול ליד הכתובת ← מיקרופון ← אפשר. ואז לחצו שוב \"הקלטה\".",
      micNotFound: "לא נמצא מיקרופון במכשיר.",
      micError: "לא ניתן להפעיל את המיקרופון ({error}). נסו לפתוח את הקישור בדפדפן Safari או Chrome.",
      connectionProblem: "יש בעיית חיבור. ההקלטות שמורות כאן וישלחו אוטומטית. אפשר להמשיך.",

      offerTitle: "סיימתם את החלק בעברית!",
      offerText: "ההקלטות בעברית נשמרות. רוצים להמשיך ולהקליט גם כמה משפטים באנגלית? זה לא חובה.",
      continueEnglish: "המשך לאנגלית",
      finish: "סיום",

      savingTitle: "שומר את ההקלטות שלך",
      savingText: "נא לא לסגור את הדף.",
      savingProgress: "נשמרו {done} מתוך {total}",

      errorTitle: "חלק מההקלטות עדיין לא נשמרו",
      errorText: "בדקו שיש חיבור לאינטרנט ולחצו \"נסו שוב\". נא לא לסגור את הדף, אחרת ההקלטות האלה יאבדו.",
      tryAgain: "נסו שוב",

      thanksTitle: "תודה רבה!",
      thanksText: "ההקלטות שלך נשמרו. העזרה שלך חשובה מאוד.",
      thanksIdLabel: "המזהה האנונימי שלך",
      copyId: "העתקת המזהה",
      copied: "הועתק ✓",
      deletionText: "כדי לבקש מחיקה של הנתונים שלך, שלחו את המזהה הזה אל {email}.",
    },

    en: {
      welcomeTitle: "Speech recording study",
      welcomeSubtitle: "Choose a language",
      languageButton: "English",

      consentTitle: "Before we start",
      consentParagraphs: [
        "Thank you for helping! You will read a few short sentences aloud. It takes about 5 minutes.",
        "Participation is voluntary and anonymous: no name, email, phone number or other contact details are collected. You can stop at any time.",
        "The recordings and answers will be used to train an AI model that detects speech errors, for research, and may be shared or published in anonymous form in the future.",
        "You will get an anonymous ID, shown during recording and at the end. To ask for your data to be deleted, send this ID to {email}.",
      ],
      consentCheckbox: "I agree to take part",
      back: "Back",
      continue: "Continue",

      questionsTitle: "A few short questions",
      questionsIntro: "We never ask for anything that identifies you.",
      optional: "(optional)",
      pleaseAnswer: "Please answer this question",
      pleaseFillText: "Please fill in the box",
      pleaseConfirm: "Please tick the box to continue",

      yourId: "Your anonymous ID:",
      progress: "{n} of {total}",
      englishPartIntro: "English part: read the sentences in English.",
      micHint: "The first time, your browser will ask to use the microphone. Tap \"Allow\".",
      record: "Record",
      stop: "Stop",
      play: "Play back",
      stopPlay: "Stop playback",
      rerecord: "Re-record",
      next: "Next",
      skip: "Skip",
      startingMic: "Starting microphone…",
      recordingNow: "Recording… read the sentence aloud",
      recorded: "Recorded ({sec} s). Play it back if you like, then press Next.",
      maxReached: "Recording stopped after {max} seconds.",
      warnQuiet: "We could barely hear anything. Please check your microphone and record again.",
      warnClipping: "The recording is too loud and distorted. Please move a little away from the microphone and record again.",
      warnShort: "The recording is very short. Make sure you read the whole sentence.",
      micDenied: "Microphone access is blocked. To allow it: on iPhone, tap \"aA\" in the address bar → Website Settings → Microphone → Allow. In Chrome, tap the lock icon next to the address → Microphone → Allow. Then press Record again.",
      micNotFound: "No microphone was found on this device.",
      micError: "The microphone could not be started ({error}). Try opening the link in Safari or Chrome.",
      connectionProblem: "Connection problem. Your recordings are kept here and will be sent automatically. You can keep going.",

      // (The "continue to English?" screen is only shown to Hebrew participants,
      //  so its texts exist only in the Hebrew section above.)

      savingTitle: "Saving your recordings",
      savingText: "Please don't close this page.",
      savingProgress: "{done} of {total} saved",

      errorTitle: "Some recordings are not saved yet",
      errorText: "Please check your internet connection and press \"Try again\". Please don't close this page, or these recordings will be lost.",
      tryAgain: "Try again",

      thanksTitle: "Thank you!",
      thanksText: "Your recordings have been saved. Your help means a lot.",
      thanksIdLabel: "Your anonymous ID",
      copyId: "Copy ID",
      copied: "Copied ✓",
      deletionText: "To ask for your data to be deleted, send this ID to {email}.",
    },
  },


  // ------------------------------------------------------------------
  // E. WARNING SHOWN ON THE FIRST SCREEN when the link is opened inside
  //    an app (WhatsApp, Instagram, Facebook, Telegram, TikTok, LinkedIn…),
  //    where the microphone often does not work. Shown in both languages.
  // ------------------------------------------------------------------
  inAppWarning: {
    he: "נראה שהקישור נפתח בתוך אפליקציה ({app}). שם המיקרופון לרוב לא עובד. לחצו על התפריט (⋮ או ⋯) ובחרו \"פתיחה בדפדפן\", או העתיקו את הקישור ל-Safari או Chrome.",
    en: "It looks like this link opened inside an app ({app}), where the microphone often doesn't work. Tap the menu (⋮ or ⋯) and choose \"Open in browser\", or copy the link into Safari or Chrome.",
  },
  unsupportedWarning: {
    he: "הדפדפן הזה לא תומך בהקלטה. נא לפתוח את הקישור ב-Chrome או Safari מעודכנים.",
    en: "This browser can't record audio. Please open the link in an up-to-date Chrome or Safari.",
  },
  testModeBanner: "TEST MODE — nothing is sent anywhere (submitUrl in config.js is not set yet)",
};
