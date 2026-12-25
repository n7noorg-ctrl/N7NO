import type { L, Settings } from "./types";

const l = (ar: string, en: string): L => ({ ar, en });
const para = (...p: string[]) => p.join("\n\n");

/** Starting settings and page text. Staff replace every value from the admin panel. */
export const DEFAULT_SETTINGS: Settings = {
  orgName: l("نحن", "Nahnu"),
  tagline: l("للتحول الديمقراطي والتنمية المستدامة", "For Democratic Transition and Sustainable Development"),
  heroTitle: l("مشاركةٌ اليوم، تنميةٌ تدوم", "Participation Today, Development That Lasts"),
  heroSubtitle: l(
    "نعمل مع الشباب والمجتمعات المحلية لبناء مشاركة مدنية واعية تدعم التحول الديمقراطي والتنمية المستدامة في ليبيا.",
    "We work with young people and local communities to build informed civic participation that supports democratic transition and sustainable development in Libya.",
  ),
  aboutIntro: l(
    "مؤسسة مجتمع مدني تؤمن بأن المشاركة تبدأ من المعرفة، وأن التنمية تبدأ من الناس.",
    "A civil society foundation that believes participation starts with knowledge, and development starts with people.",
  ),
  aboutBody: l(
    para(
      "تعمل المؤسسة على برامج في التربية المدنية، وبناء قدرات الشباب، والتوعية الانتخابية، ودعم المبادرات المحلية.",
      "نؤمن بأن كل صوت يُزرع اليوم ينمو غدًا، وهذا ما يعبّر عنه شعارنا: نبتة تخرج من صندوق الاقتراع.",
      "هذا نص تجريبي يُستبدل بمحتوى المؤسسة.",
    ),
    para(
      "The foundation runs programmes in civic education, youth capacity building, electoral awareness and support for local initiatives.",
      "We believe every voice planted today grows tomorrow, which is what our logo says: a sprout rising from a ballot box.",
      "This is sample text, to be replaced with the foundation's own.",
    ),
  ),
  mission: l(
    "تمكين المواطنين، وخاصة الشباب، من المشاركة الفاعلة في الشأن العام عبر المعرفة والحوار والعمل المشترك.",
    "To enable citizens, especially young people, to take an active part in public life through knowledge, dialogue and joint action.",
  ),
  vision: l(
    "مجتمع ليبي مشارك، يصنع قراره ويبني تنميته بيده.",
    "A participating Libyan society that makes its own decisions and builds its own development.",
  ),
  values: [
    { id: "v1", title: l("المشاركة", "Participation"), text: l("لكل مواطن صوت ودور.", "Every citizen has a voice and a role.") },
    { id: "v2", title: l("الشفافية", "Transparency"), text: l("نعمل بوضوح ونشارك ما نتعلمه.", "We work openly and share what we learn.") },
    { id: "v3", title: l("الشمول", "Inclusion"), text: l("برامجنا مفتوحة للجميع دون تمييز.", "Our programmes are open to everyone, without discrimination.") },
    { id: "v4", title: l("الاستدامة", "Sustainability"), text: l("نبني أثرًا يستمر بعد انتهاء النشاط.", "We build impact that outlasts the activity.") },
  ],
  stats: [
    { id: "s1", value: 48, suffix: "+", label: l("ورشة وجلسة حوار", "Workshops and dialogue sessions") },
    { id: "s2", value: 3200, suffix: "+", label: l("مشارك ومشاركة", "Participants") },
    { id: "s3", value: 12, suffix: "", label: l("مدينة ليبية", "Libyan cities") },
    { id: "s4", value: 25, suffix: "", label: l("مبادرة محلية", "Local initiatives") },
  ],
  address: l("طرابلس، ليبيا", "Tripoli, Libya"),
  hours: l("الأحد إلى الخميس، 9:00 صباحًا حتى 4:00 مساءً", "Sunday to Thursday, 9:00 to 16:00"),
  phone: "+218 21 000 0000",
  email: "info@nahnu.example",
  facebook: "https://facebook.com",
  x: "https://x.com",
  instagram: "https://instagram.com",
  footerNote: l(
    "مؤسسة مجتمع مدني تعمل من أجل مشاركة مدنية واعية وتنمية مستدامة.",
    "A civil society foundation working for informed civic participation and sustainable development.",
  ),
  defaultLocale: "ar",
  nav: [
    { id: "n1", label: l("الرئيسية", "Home"), href: "/" },
    { id: "n2", label: l("من نحن", "About"), href: "/about" },
    { id: "n3", label: l("برامجنا", "Our Work"), href: "/our-work" },
    { id: "n4", label: l("الفعاليات", "Events"), href: "/events" },
    { id: "n5", label: l("الأخبار", "News"), href: "/news" },
    { id: "n6", label: l("الإصدارات", "Publications"), href: "/publications" },
    { id: "n7", label: l("اتصل بنا", "Contact"), href: "/contact" },
  ],
};
