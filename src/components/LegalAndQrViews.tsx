"use client";

import { useLanguage } from "./providers/LanguageProvider";
import { getDisplayPharmacyName } from "@/lib/utils";
import { QrPosterClient } from "./QrPosterClient";

export function PrivacyPolicyView({
  pharmacyName,
  pharmacyNameHi,
}: {
  pharmacyName: string;
  pharmacyNameHi: string;
}) {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const name = getDisplayPharmacyName(pharmacyName, locale, pharmacyNameHi);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#E2EBE6] bg-white p-6 sm:p-10 space-y-5 text-sm leading-relaxed text-[#374151]">
        <h1 className="text-3xl font-bold text-[#1F2937]">
          {hi ? "प्राइवेसी पॉलिसी (गोपनीयता नीति)" : "Privacy Policy"}
        </h1>
        <p className="text-xs text-[#64748B]">
          {hi
            ? `${name} के लिए तैयार · DPDP Act 2023 के सिद्धांतों के अनुरूप। अंतिम संचालन नीति को अपने कानूनी सलाहकार से ज़रूर जाँचवा लें।`
            : `Prepared for ${name} · Aligned with Digital Personal Data Protection Act, 2023 principles. Please have final operational policy reviewed by your legal/regulatory advisor.`}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "1. हम कौन-सी जानकारी लेते हैं" : "1. Information We Collect"}
        </h2>
        <p>
          {hi
            ? "जब आप अपनी मर्ज़ी से कोई दवाई पूछताछ, संपर्क फ़ॉर्म या डॉक्टर का पर्चा अपलोड करते हैं, तो हम केवल जवाब देने के लिए आपका नाम, मोबाइल नंबर, संदेश और अपलोड की गई फ़ाइल सुरक्षित रखते हैं।"
            : "When you voluntarily submit a medicine enquiry, contact form, or prescription upload, we collect your name, mobile number, enquiry message, and any attachment you upload solely to respond to your request."}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "2. पर्चों की सुरक्षित और निजी स्टोरेज" : "2. Private Storage of Prescriptions"}
        </h2>
        <p>
          {hi
            ? "अपलोड किए गए पर्चे (फ़ोटो/PDF) किसी पब्लिक लिंक पर उपलब्ध नहीं होते। इन्हें केवल लॉग-इन किए हुए अधिकृत फ़ार्मेसी स्टाफ ही सुरक्षित एडमिन पैनल से देख सकते हैं।"
            : "Prescription images and PDFs are stored in non-public, access-restricted storage. They are never exposed via public URLs and can only be inspected by authorised pharmacy staff signed into the protected Admin Portal."}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "3. डेटा रखने की समय-सीमा" : "3. Retention & Deletion"}
        </h2>
        <p>
          {hi
            ? "पूछताछ और पर्चे केवल उतने ही समय के लिए रखे जाते हैं जितना जवाब देने और लागू नियमों के लिए आवश्यक है। सामान्य पूछताछ अटैचमेंट 90 दिन बाद समीक्षा/हटाने के लिए चिह्नित किए जाते हैं।"
            : "Customer enquiries and uploaded prescriptions are retained only as long as reasonably required to respond and comply with applicable pharmacy recordkeeping rules. Standard enquiry attachments carry a 90-day retention review marker."}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "4. किसी को डेटा न बेचना" : "4. No Unauthorised Sharing"}
        </h2>
        <p>
          {hi
            ? "हम आपकी निजी स्वास्थ्य जानकारी किसी भी विज्ञापन कंपनी को नहीं बेचते या साझा नहीं करते। डेटा केवल कानूनन आवश्यक होने पर या आपकी सीधी अनुमति से उपयोग होता है।"
            : "We do not sell or share personal health information with third-party marketers. Data may be disclosed only where required by law or to fulfil your direct communication request (e.g., WhatsApp enquiry initiated by you)."}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "5. आपके अधिकार और संपर्क" : "5. Your Rights & Contact"}
        </h2>
        <p>
          {hi
            ? "अपनी पूछताछ जानकारी सुधारने या हटवाने के लिए संपर्क पेज पर दिए गए नंबर या ईमेल के माध्यम से हमें सूचित करें।"
            : "To request correction or deletion of enquiry records, contact the pharmacy directly using the details listed on the Contact Us page."}
        </p>
      </div>
    </div>
  );
}

export function TermsView({
  pharmacyName,
  pharmacyNameHi,
}: {
  pharmacyName: string;
  pharmacyNameHi: string;
}) {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const name = getDisplayPharmacyName(pharmacyName, locale, pharmacyNameHi);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#E2EBE6] bg-white p-6 sm:p-10 space-y-5 text-sm leading-relaxed text-[#374151]">
        <h1 className="text-3xl font-bold text-[#1F2937]">
          {hi ? "नियम और शर्तें" : "Terms & Conditions"}
        </h1>
        <p className="text-xs text-[#64748B]">
          {hi
            ? `${name} के लिए लागू · सार्वजनिक लॉन्च से पहले भारतीय फ़ार्मेसी नियमों के अनुसार अंतिम समीक्षा कराएँ।`
            : `Applicable to ${name}. Have final operational terms reviewed against applicable Indian pharmacy regulations before public launch.`}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "1. केवल जानकारी और उपलब्धता पोर्टल" : "1. Informational Availability Portal"}
        </h2>
        <p>
          {hi
            ? "यह वेबसाइट ग्राहकों को दवाइयों की अनुमानित उपलब्धता, MRP और संपर्क विवरण दिखाने के लिए है। यहाँ दवाइयाँ दिखने का अर्थ अनियंत्रित ऑनलाइन बिक्री या होम डिलीवरी की गारंटी नहीं है।"
            : "This website serves as an informational portal for checking indicative medicine availability, MRP, and contact details. Displaying medicines online does not constitute an unrestricted e-commerce offer, online sale, or guarantee of home delivery."}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "2. पर्चा और वितरण नियम" : "2. Prescription & Dispensing Disclaimer"}
        </h2>
        <p>
          {hi
            ? "शेड्यूल H और H1 जैसी पर्चे वाली दवाइयाँ बिना वैध डॉक्टर के पर्चे और पंजीकृत फ़ार्मासिस्ट की जाँच के नहीं दी जातीं। पर्चा अपलोड करने से दवाई की बिक्री या मंज़ूरी अपने आप तय नहीं होती।"
            : "Prescription-only medicines (including Schedule H and Schedule H1 drugs under the Drugs and Cosmetics Act and Rules) cannot be purchased or dispensed without a valid prescription from a registered medical practitioner and verification by a registered pharmacist. Submitting a prescription enquiry does not guarantee approval or dispensing."}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "3. दाम और स्टॉक अपडेट" : "3. Pricing & Stock Updates"}
        </h2>
        <p>
          {hi
            ? "दिखाए गए MRP और दाम अंतिम अपडेट की तारीख़ के अनुसार अनुमानित हैं। 7 दिन से पुरानी लिस्ट पर अलग चेतावनी दिखती है — बिल का वास्तविक दाम दुकान पर उपलब्ध बैच के MRP पर निर्भर करेगा।"
            : "MRP and indicative selling prices reflect the most recent admin-entered update and are stamped with a \"Last Updated\" date. Records older than 7 days are highlighted and must be re-confirmed at the pharmacy counter. Actual billed price depends on batch MRP at the time of dispensing."}
        </p>

        <h2 className="text-lg font-bold text-[#075B43]">
          {hi ? "4. चिकित्सीय सलाह नहीं" : "4. No Medical Advice"}
        </h2>
        <p>
          {hi
            ? "इस वेबसाइट पर दिए गए हेल्थ लेख और दवाई विवरण केवल जागरूकता के लिए हैं — ये डॉक्टर या फ़ार्मासिस्ट की व्यक्तिगत सलाह का विकल्प नहीं हैं।"
            : "Health information articles and medicine descriptions on this website are strictly educational and must never replace consultation with a qualified physician or registered pharmacist."}
        </p>
      </div>
    </div>
  );
}

export function QrAccessView({
  pharmacyName,
  pharmacyNameHi,
  targetUrl,
  address,
  phone,
}: {
  pharmacyName: string;
  pharmacyNameHi: string;
  targetUrl: string;
  address: string;
  phone: string;
}) {
  const { locale } = useLanguage();
  const hi = locale === "hi";
  const displayName = getDisplayPharmacyName(pharmacyName, locale, pharmacyNameHi);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8 space-y-6">
      <div className="no-print">
        <span className="inline-block rounded-full bg-[#DDF4EC] px-3 py-1 text-xs font-semibold text-[#075B43]">
          {hi ? "बिलिंग काउंटर QR कोड" : "Billing Counter QR Access"}
        </span>
        <h1 className="text-3xl font-bold text-[#1F2937] mt-3">
          {hi ? "प्रिंट करने योग्य काउंटर QR पोस्टर" : "Printable Counter QR Poster"}
        </h1>
        <p className="text-sm text-[#64748B] mt-2">
          {hi
            ? "इसे प्रिंट करके अपने बिलिंग काउंटर पर लगाएँ — स्कैन करते ही ग्राहक सीधे आपके लाइव दवाई स्टॉक पेज पर पहुँच जाएँगे।"
            : "Print and place this poster at your physical billing counter. Scanning opens the live medicine stock portal directly on customers' phones."}
        </p>
      </div>

      <QrPosterClient
        pharmacyName={displayName}
        targetUrl={targetUrl}
        address={address}
        phone={phone}
      />
    </div>
  );
}
