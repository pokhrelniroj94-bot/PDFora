// Localized messages for browser-side PDF processing (English, Nepali, Hindi).
// Other locales fall back to English.

import type { WorkerJobErrorCode } from "../pdf-worker-client";

type Copy = {
  errors: Record<WorkerJobErrorCode, string>;
  reading: string;
  processingPages: (done: number, total: number) => string;
  saving: string;
  cancel: string;
  cancelled: string;
  largeFileWarning: (mb: number) => string;
  serverOfferTitle: string;
  serverOfferBody: string;
  serverOfferButton: string;
  serverOfferDismiss: string;
  serverModeNotice: string;
  detailPrefix: string;
  warningsPrefix: string;
  latinOnlyHint: string;
};

const en: Copy = {
  errors: {
    ENCRYPTED: "This PDF is password-protected. Unlock it first, then try again.",
    INVALID_PDF: "This file could not be read as a PDF in your browser. It may be damaged or use an unusual structure.",
    INVALID_IMAGE: "One of the images could not be read in your browser. Use JPG, PNG or WebP files.",
    TOO_LARGE: "This job is too large to process safely in the browser (50 MB combined limit). Try a smaller file.",
    TOO_MANY_PAGES: "Browser processing is limited to 500 pages per job.",
    TOO_MANY_FILES: "Choose no more than 20 files at once.",
    UNSUPPORTED_TEXT: "This text uses characters the browser PDF fonts cannot draw. Use Latin letters, numbers and common symbols.",
    NO_BOOKMARKS: "This PDF does not contain bookmarks.",
    INPUT: "Please check the values you entered.",
    UNKNOWN: "Browser processing failed for this file.",
    WORKER_CRASH: "Browser processing stopped unexpectedly. The file may be too large for this device's memory.",
    CANCELLED: "Processing was cancelled. Nothing was uploaded.",
  },
  reading: "Reading file in your browser…",
  processingPages: (done, total) => `Processing in your browser… ${done}/${total}`,
  saving: "Preparing your download…",
  cancel: "Cancel",
  cancelled: "Processing was cancelled. Nothing was uploaded.",
  largeFileWarning: (mb) => `Large input (${mb} MB). Processing happens on your device and may be slow or fail on phones with little memory.`,
  serverOfferTitle: "Try on Pdora's server instead?",
  serverOfferBody: "Your browser could not process this file. Nothing has been uploaded. If you choose, the file can be sent to Pdora's processing server (hosted on Render), processed there and deleted after the result is returned.",
  serverOfferButton: "Upload to Pdora's server and try again",
  serverOfferDismiss: "No, keep my file on this device",
  serverModeNotice: "This tool sends your file to Pdora's processing server.",
  detailPrefix: "Details",
  warningsPrefix: "Note",
  latinOnlyHint: "Latin letters, numbers and common symbols only. Devanagari text is not supported yet.",
};

const ne: Copy = {
  errors: {
    ENCRYPTED: "यो PDF पासवर्डले सुरक्षित छ। पहिले अनलक गरेर फेरि प्रयास गर्नुहोस्।",
    INVALID_PDF: "यो फाइल ब्राउजरमा PDF का रूपमा पढ्न सकिएन। फाइल बिग्रिएको वा असामान्य संरचनाको हुन सक्छ।",
    INVALID_IMAGE: "कुनै तस्बिर ब्राउजरमा पढ्न सकिएन। JPG, PNG वा WebP फाइल प्रयोग गर्नुहोस्।",
    TOO_LARGE: "यो काम ब्राउजरमा सुरक्षित रूपमा गर्न धेरै ठूलो छ (जम्मा ५० MB सीमा)। सानो फाइल प्रयोग गर्नुहोस्।",
    TOO_MANY_PAGES: "ब्राउजर प्रोसेसिङमा एक पटकमा अधिकतम ५०० पृष्ठ मात्र मिल्छ।",
    TOO_MANY_FILES: "एक पटकमा अधिकतम २० फाइल छान्नुहोस्।",
    UNSUPPORTED_TEXT: "यो पाठमा ब्राउजरका PDF फन्टले लेख्न नसक्ने अक्षर छन्। अंग्रेजी (Latin) अक्षर, अंक र सामान्य चिन्ह प्रयोग गर्नुहोस्।",
    NO_BOOKMARKS: "यो PDF मा बुकमार्क छैनन्।",
    INPUT: "तपाईंले राखेका विवरण जाँच गर्नुहोस्।",
    UNKNOWN: "यो फाइल ब्राउजरमा प्रोसेस हुन सकेन।",
    WORKER_CRASH: "ब्राउजर प्रोसेसिङ अचानक रोकियो। यो डिभाइसको मेमोरीका लागि फाइल धेरै ठूलो हुन सक्छ।",
    CANCELLED: "प्रोसेसिङ रद्द गरियो। कुनै फाइल अपलोड गरिएको छैन।",
  },
  reading: "ब्राउजरमै फाइल पढिँदैछ…",
  processingPages: (done, total) => `ब्राउजरमै प्रोसेस हुँदैछ… ${done}/${total}`,
  saving: "डाउनलोड तयार हुँदैछ…",
  cancel: "रद्द गर्नुहोस्",
  cancelled: "प्रोसेसिङ रद्द गरियो। कुनै फाइल अपलोड गरिएको छैन।",
  largeFileWarning: (mb) => `ठूलो फाइल (${mb} MB)। प्रोसेसिङ तपाईंकै डिभाइसमा हुन्छ; कम मेमोरी भएका फोनमा ढिलो वा असफल हुन सक्छ।`,
  serverOfferTitle: "बरु Pdora सर्भरमा प्रयास गर्ने?",
  serverOfferBody: "तपाईंको ब्राउजरले यो फाइल प्रोसेस गर्न सकेन। अहिलेसम्म केही अपलोड भएको छैन। तपाईं रोज्नुभयो भने फाइल Pdora को प्रोसेसिङ सर्भर (Render मा होस्ट गरिएको) मा पठाइन्छ, त्यहाँ प्रोसेस हुन्छ र नतिजा पठाएपछि मेटाइन्छ।",
  serverOfferButton: "Pdora सर्भरमा अपलोड गरेर फेरि प्रयास गर्नुहोस्",
  serverOfferDismiss: "होइन, फाइल यही डिभाइसमा राख्नुहोस्",
  serverModeNotice: "यो टुलले फाइल Pdora को प्रोसेसिङ सर्भरमा पठाउँछ।",
  detailPrefix: "विवरण",
  warningsPrefix: "सूचना",
  latinOnlyHint: "अंग्रेजी (Latin) अक्षर, अंक र सामान्य चिन्ह मात्र। देवनागरी पाठ अहिले समर्थित छैन।",
};

const hi: Copy = {
  errors: {
    ENCRYPTED: "यह PDF पासवर्ड से सुरक्षित है। पहले इसे अनलॉक करें, फिर दोबारा कोशिश करें।",
    INVALID_PDF: "यह फ़ाइल ब्राउज़र में PDF के रूप में नहीं पढ़ी जा सकी। फ़ाइल खराब या असामान्य संरचना वाली हो सकती है।",
    INVALID_IMAGE: "कोई चित्र ब्राउज़र में नहीं पढ़ा जा सका। JPG, PNG या WebP फ़ाइलें इस्तेमाल करें।",
    TOO_LARGE: "यह काम ब्राउज़र में सुरक्षित रूप से करने के लिए बहुत बड़ा है (कुल 50 MB सीमा)। छोटी फ़ाइल आज़माएँ।",
    TOO_MANY_PAGES: "ब्राउज़र प्रोसेसिंग में एक बार में अधिकतम 500 पृष्ठ ही संभव हैं।",
    TOO_MANY_FILES: "एक बार में अधिकतम 20 फ़ाइलें चुनें।",
    UNSUPPORTED_TEXT: "इस टेक्स्ट में ऐसे अक्षर हैं जिन्हें ब्राउज़र के PDF फ़ॉन्ट नहीं लिख सकते। अंग्रेज़ी (Latin) अक्षर, अंक और सामान्य चिह्न इस्तेमाल करें।",
    NO_BOOKMARKS: "इस PDF में बुकमार्क नहीं हैं।",
    INPUT: "कृपया दर्ज किए गए मान जाँचें।",
    UNKNOWN: "यह फ़ाइल ब्राउज़र में प्रोसेस नहीं हो सकी।",
    WORKER_CRASH: "ब्राउज़र प्रोसेसिंग अचानक रुक गई। फ़ाइल इस डिवाइस की मेमोरी के लिए बहुत बड़ी हो सकती है।",
    CANCELLED: "प्रोसेसिंग रद्द कर दी गई। कोई फ़ाइल अपलोड नहीं हुई।",
  },
  reading: "ब्राउज़र में ही फ़ाइल पढ़ी जा रही है…",
  processingPages: (done, total) => `ब्राउज़र में ही प्रोसेसिंग… ${done}/${total}`,
  saving: "डाउनलोड तैयार हो रहा है…",
  cancel: "रद्द करें",
  cancelled: "प्रोसेसिंग रद्द कर दी गई। कोई फ़ाइल अपलोड नहीं हुई।",
  largeFileWarning: (mb) => `बड़ी फ़ाइल (${mb} MB)। प्रोसेसिंग आपके डिवाइस पर होती है; कम मेमोरी वाले फ़ोन पर धीमी या असफल हो सकती है।`,
  serverOfferTitle: "इसके बजाय Pdora सर्वर पर आज़माएँ?",
  serverOfferBody: "आपका ब्राउज़र यह फ़ाइल प्रोसेस नहीं कर सका। अभी तक कुछ भी अपलोड नहीं हुआ है। आप चाहें तो फ़ाइल Pdora के प्रोसेसिंग सर्वर (Render पर होस्ट) पर भेजी जा सकती है, वहाँ प्रोसेस होगी और नतीजा भेजने के बाद हटा दी जाएगी।",
  serverOfferButton: "Pdora सर्वर पर अपलोड करके फिर आज़माएँ",
  serverOfferDismiss: "नहीं, फ़ाइल इसी डिवाइस पर रखें",
  serverModeNotice: "यह टूल आपकी फ़ाइल Pdora के प्रोसेसिंग सर्वर पर भेजता है।",
  detailPrefix: "विवरण",
  warningsPrefix: "सूचना",
  latinOnlyHint: "केवल अंग्रेज़ी (Latin) अक्षर, अंक और सामान्य चिह्न। देवनागरी टेक्स्ट अभी समर्थित नहीं है।",
};

export function getPdfBrowserCopy(locale: string): Copy {
  return locale === "ne" ? ne : locale === "hi" ? hi : en;
}
