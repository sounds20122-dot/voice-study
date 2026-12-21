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
  consentVersion: "v2-2026-12",

  recording: {
    maxSeconds: 30,     // longest allowed recording, in seconds
    allowSkip: true,    // true = show a "Skip" button on each sentence; false = every sentence is required
  },


  // ------------------------------------------------------------------
  // B. RECORDING PROMPTS  (separate lists for Hebrew and English)
  //
  //   Each section has:
  //   id:     short code used in folder and file names (and the "section"
  //           column). Only English letters, numbers, _ or -. No spaces.
  //           Never reuse an old id for different content.
  //   type:   "sentence" = shown as one sentence.
  //           "wordlist" = words separated by commas are shown spaced apart.
  //   items:  what to read, in quotes, with a comma at the end of the line.
  //           (One item per section here; you may add more lines.)
  //   instructions (optional): your own text above this one prompt,
  //           instead of the standard one from promptInstructions below.
  //
  //   Sections are recorded in the order they appear here.
  //   Hebrew participants who choose the English part get the "en" list.
  // ------------------------------------------------------------------

  // Change this whenever you change the prompts below (e.g. "v2").
  // It is saved with every recording, so old and new recordings can be told apart.
  promptSetVersion: "v1",

  // Standard text shown above each prompt, in the language of the prompt:
  // Hebrew prompts show "he", English prompts show "en" (for everyone).
  promptInstructions: {
    sentence: { he: "קראו את המשפט בקול, בקצב רגיל", en: "Read the sentence out loud at your normal pace" },
    wordlist: { he: "קראו כל מילה בקול, עם הפסקה קצרה בין המילים", en: "Read each word out loud, with a short pause between words" },
  },

  prompts: {

    he: [
      // 1
      {
        id: "he_s",
        type: "sentence",
        items: [
          "סבא נסע אתמול באוטובוס למסיבה גדולה.",
        ],
      },
      // 2
      {
        id: "he_z",
        type: "sentence",
        items: [
          "זיו החזיק ארגז כבד מאוד.",
        ],
      },
      // 3
      {
        id: "he_sh",
        type: "sentence",
        items: [
          "אחרי הגשם, השולחן החדש עמד בשמש.",
        ],
      },
      // 4
      {
        id: "he_ts",
        type: "sentence",
        items: [
          "דנה מצאה ציפור קטנה על העץ.",
        ],
      },
      // 5
      {
        id: "he_ch",
        type: "sentence",
        items: [
          "קיבלנו צ׳ופר אחרי הפנצ׳ר באוטו.",
        ],
      },
      // 6
      {
        id: "he_j",
        type: "sentence",
        items: [
          "הילד בפיג׳מה ראה ג׳ירפה גבוהה.",
        ],
      },
      // 7
      {
        id: "he_s_cluster",
        type: "sentence",
        items: [
          "אחרי הספורט אכלנו פסטה וסלט.",
        ],
      },
      // 8
      {
        id: "he_pairs",
        type: "wordlist",
        items: [
          "סיר, שיר, סל, צל, זוג, סוג",
        ],
      },
      // 9
      {
        id: "he_mixed",
        type: "sentence",
        items: [
          "אחרי הצהריים שתינו מיץ תפוזים קר בסלון.",
        ],
      },
      // 10
      {
        id: "he_control",
        type: "sentence",
        items: [
          "אמא אפתה עוגה גדולה בבוקר.",
        ],
      },
    ],

    en: [
      // 1
      {
        id: "en_s",
        type: "sentence",
        items: [
          "Sara left a small basket on a city bus.",
        ],
      },
      // 2
      {
        id: "en_z",
        type: "sentence",
        items: [
          "Our dog was too lazy to go to a zoo.",
        ],
      },
      // 3
      {
        id: "en_sh",
        type: "sentence",
        items: [
          "My mom bought fresh fish at a little shop near an ocean.",
        ],
      },
      // 4
      {
        id: "en_ch",
        type: "sentence",
        items: [
          "Our teacher ate chicken for lunch.",
        ],
      },
      // 5
      {
        id: "en_j",
        type: "sentence",
        items: [
          "Jenny will enjoy a large orange.",
        ],
      },
      // 6
      {
        id: "en_th_unvoiced",
        type: "sentence",
        items: [
          "I think nothing happened for a whole month.",
        ],
      },
      // 7
      {
        id: "en_th_voiced",
        type: "sentence",
        items: [
          "They went out with my mother and father.",
        ],
      },
      // 8
      {
        id: "en_pairs",
        type: "wordlist",
        items: [
          "sink, think, sip, ship, sue, zoo, mouse, mouth",
        ],
      },
      // 9
      {
        id: "en_mixed",
        type: "sentence",
        items: [
          "On Sunday, my mother usually watches the sunset with three fresh peaches.",
        ],
      },
      // 10
      {
        id: "en_control",
        type: "sentence",
        items: [
          "Mom will bake a big apple pie for you.",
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
  //   showIf:  the question only appears after a certain answer to another question
  //            (answer can be one value, or a list of values: ["Yes", "Not sure"]).
  //   optionalIf: the question is not required after this answer to another question.
  //   notSameAs: hides the answer already chosen in another question ("Other" is always shown).
  //
  //   Keep the question ids (grew_up, age_range, native_language,
  //   other_languages, difficulty, difficulty_sounds) — the Google script puts them in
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
      notSameAs: "native_language",   // hides the language already chosen as native language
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
    {
      id: "difficulty_sounds",
      type: "multi",
      required: true,
      showIf: { question: "difficulty", answer: ["Yes", "Not sure"] },   // appears after "Yes" or "Not sure" above
      optionalIf: { question: "difficulty", answer: "Not sure" },        // after "Not sure" choosing letters is optional
      label: {
        he: "באילו אותיות או צלילים? (אפשר לבחור כמה)",
        en: "Which letters or sounds? (You can choose more than one)",
      },
      options: [
        { value: "S",  he: "ס (כמו סבא)",           en: "S (as in sun)" },
        { value: "Z",  he: "ז (כמו זוג)",           en: "Z (as in zoo)" },
        { value: "SH", he: "ש (כמו שמש)",           en: "SH (as in shop)" },
        { value: "TS", he: "צ (כמו ציפור)",         en: "TS (as in cats)" },
        { value: "CH", he: "צ׳ (כמו צ׳ופר)",        en: "CH (as in chair)" },
        { value: "J",  he: "ג׳ (כמו ג׳ירפה)",       en: "J (as in jump)" },
        { value: "TH", he: "הצליל TH באנגלית (think)", en: "TH (as in think)" },
        { value: "Other", he: "אחר", en: "Other",
          askText: { he: "איזו אות או איזה צליל?", en: "Which letter or sound?" } },
        { value: "Not sure which", he: "לא בטוח/ה באילו", en: "Not sure which" },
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
      doneHere: "כבר הקלטת בעברית במכשיר הזה ✓",
      allDoneHere: "כבר השתתפת בשתי השפות במכשיר הזה. תודה רבה!",
      newParticipant: "מישהו אחר משתמש במכשיר הזה? התחלה כמשתתף/ת חדש/ה",
      newParticipantConfirm: "להתחיל כמשתתף/ת חדש/ה? (ההקלטות הקודמות נשמרו)",
      crashTitle: "משהו השתבש בדף",
      crashText: "ההקלטות שכבר נשמרו בטוחות. אפשר ללחוץ על הכפתור כדי להמשיך.",
      startAgain: "התחלה מחדש",

      consentTitle: "לפני שמתחילים",
      consentParagraphs: [
        "תודה שבאתם לעזור! תקראו בקול כמה משפטים קצרים, וזה ייקח כ-5 דקות.",
        "ההקלטות והתשובות ישמשו לאימון מודל בינה מלאכותית שמזהה שיבושים בהגייה, לצורכי מחקר. בעתיד המודל עשוי להתפרסם ולשמש גם לצרכים מסחריים.",
        "ההשתתפות היא בהתנדבות, ללא תמורה כספית, ואנונימית: לא נאסף שם, אימייל, מספר טלפון או כל פרט ליצירת קשר. אפשר להפסיק בכל שלב.",
        "תקבלו מזהה אנונימי שיוצג במהלך ההקלטה ובסוף. אם בעתיד תרצו שנמחק את ההקלטות שלכם, אפשר לשלוח את המזהה אל {email}.",
      ],
      keepOpen: "נא לא לסגור את הדף עד שמופיע מסך התודה.",   // shown only on the final "saving" screen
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
      micTip: "אם אפשר, הקליטו עם המיקרופון של הטלפון או המחשב (בלי אוזניות בלוטות'). זה משפר את איכות ההקלטה.",
      micHint: "בהקלטה הראשונה הדפדפן יבקש גישה למיקרופון. לחצו \"אישור\".",
      record: "הקלטה",
      stop: "עצירה",
      play: "השמעה",
      stopPlay: "עצירת השמעה",
      rerecord: "הקלטה מחדש",
      next: "הבא",
      skip: "דילוג",
      startingMic: "רגע, מכין את המיקרופון…",
      recordingNow: "מקליט… קראו את המשפט עכשיו",
      recorded: "הוקלט ({sec} שניות). אפשר להשמיע, ואז ללחוץ \"הבא\".",
      maxReached: "ההקלטה נעצרה אחרי {max} שניות.",
      warnQuiet: "לא שמענו כלום. נא לבדוק את המיקרופון וללחוץ שוב על הקלטה.",
      warnClipping: "ההקלטה חזקה מדי ויש בה עיוות. כדאי להתרחק מעט מהמיקרופון ולהקליט שוב.",
      warnShort: "ההקלטה קצרה מאוד. נא ללחוץ שוב על הקלטה ולקרוא את כל הטקסט.",
      micDenied: "אין גישה למיקרופון. כדי לאפשר: באייפון, לחצו על \"aA\" בשורת הכתובת ← הגדרות אתר ← מיקרופון ← אפשר. בכרום, לחצו על סמל המנעול ליד הכתובת ← מיקרופון ← אפשר. ואז לחצו שוב \"הקלטה\".",
      micNotFound: "לא נמצא מיקרופון במכשיר.",
      micError: "לא ניתן להפעיל את המיקרופון ({error}). נסו לפתוח את הקישור בדפדפן Safari או Chrome.",
      connectionProblem: "יש בעיית חיבור. ההקלטות שמורות כאן וישלחו אוטומטית. אפשר להמשיך.",

      offerTitle: "סיימתם את החלק בעברית!",
      offerText: "ההקלטות בעברית נשמרות. רוצים להמשיך ולהקליט גם כמה משפטים באנגלית? זה לא חובה.",
      continueEnglish: "המשך לאנגלית",
      finish: "סיום",

      savingTitle: "שומר את ההקלטות שלך",
      savingText: "",   // empty = not shown (the blue keepOpen note below the card already says it)
      savingProgress: "נשמרו {done} מתוך {total}",

      errorTitle: "חלק מההקלטות עדיין לא נשמרו",
      errorText: "בדקו שיש חיבור לאינטרנט ולחצו \"נסו שוב\". נא לא לסגור את הדף, אחרת ההקלטות האלה יאבדו.",
      tryAgain: "נסו שוב",

      thanksTitle: "תודה רבה!",
      thanksText: "ההקלטות שלך נשמרו. העזרה שלך חשובה מאוד.",
      thanksIdLabel: "המזהה האנונימי שלך",
      copyId: "העתקת המזהה",
      copied: "הועתק ✓",
      deletionText: "כדאי לשמור את המזהה הזה: אנחנו לא שומרים שם או פרטי קשר, ולכן רק בעזרתו נוכל למצוא את ההקלטות שלכם. אם בעתיד תרצו שנמחק אותן, אפשר לשלוח אותו אל {email}.",
    },

    en: {
      welcomeTitle: "Speech recording study",
      welcomeSubtitle: "Choose a language",
      languageButton: "English",
      doneHere: "You already recorded in English on this device ✓",
      allDoneHere: "You have already taken part in both languages on this device. Thank you!",
      newParticipant: "Someone else using this device? Start as a new participant",
      newParticipantConfirm: "Start as a new participant? (The earlier recordings are saved.)",
      crashTitle: "Something went wrong on this page",
      crashText: "Recordings that were already saved are safe. Press the button to continue.",
      startAgain: "Start again",

      consentTitle: "Before we start",
      consentParagraphs: [
        "Thank you for helping! You will read a few short sentences aloud. It takes about 5 minutes.",
        "The recordings and answers will be used to train an AI model that detects pronunciation errors, for research. In the future, the model may be published and may also be used for commercial purposes.",
        "Participation is voluntary, unpaid and anonymous: no name, email, phone number or other contact details are collected. You can stop at any time.",
        "You will get an anonymous ID, shown during recording and at the end. If you ever want us to delete your recordings, send this ID to {email}.",
      ],
      keepOpen: "Please don't close this page until you see the thank-you screen.",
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
      micTip: "If possible, record with your phone's or computer's own microphone (no Bluetooth earphones). It improves the recording quality.",
      micHint: "The first time, your browser will ask to use the microphone. Tap \"Allow\".",
      record: "Record",
      stop: "Stop",
      play: "Play back",
      stopPlay: "Stop playback",
      rerecord: "Re-record",
      next: "Next",
      skip: "Skip",
      startingMic: "One moment, getting the microphone ready…",
      recordingNow: "Recording… read the sentence now",
      recorded: "Recorded ({sec} s). Play it back if you like, then press Next.",
      maxReached: "Recording stopped after {max} seconds.",
      warnQuiet: "We couldn't hear anything. Please check your microphone and press Record again.",
      warnClipping: "The recording is too loud and distorted. Please move a little away from the microphone and record again.",
      warnShort: "The recording is very short. Please press Record again and read all of the text.",
      micDenied: "Microphone access is blocked. To allow it: on iPhone, tap \"aA\" in the address bar → Website Settings → Microphone → Allow. In Chrome, tap the lock icon next to the address → Microphone → Allow. Then press Record again.",
      micNotFound: "No microphone was found on this device.",
      micError: "The microphone could not be started ({error}). Try opening the link in Safari or Chrome.",
      connectionProblem: "Connection problem. Your recordings are kept here and will be sent automatically. You can keep going.",

      // (The "continue to English?" screen is only shown to Hebrew participants,
      //  so its texts exist only in the Hebrew section above.)

      savingTitle: "Saving your recordings",
      savingText: "",   // empty = not shown (the blue keepOpen note below the card already says it)
      savingProgress: "{done} of {total} saved",

      errorTitle: "Some recordings are not saved yet",
      errorText: "Please check your internet connection and press \"Try again\". Please don't close this page, or these recordings will be lost.",
      tryAgain: "Try again",

      thanksTitle: "Thank you!",
      thanksText: "Your recordings have been saved. Your help means a lot.",
      thanksIdLabel: "Your anonymous ID",
      copyId: "Copy ID",
      copied: "Copied ✓",
      deletionText: "Please keep this ID: we don't keep your name or contact details, so it's the only way we can find your recordings. If you ever want them deleted, you can send it to {email}.",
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
