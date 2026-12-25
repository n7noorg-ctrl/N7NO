import { textToDoc } from "../lib/richtext";
import type { FormField, Item, Kind, L, Participant, Registration } from "../lib/types";

// Sample content the site is delivered with. Nahnu's staff replace it through the admin panel.

const l = (ar: string, en: string): L => ({ ar, en });

/** A time `days` from today at the given Libya hour (UTC+2). Day-granular so reloads stay stable. */
function at(days: number, hour = 10, minute = 0) {
  const now = new Date();
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return new Date(base + days * 86400000 + (hour - 2) * 3600000 + minute * 60000).toISOString();
}

function item(
  kind: Kind,
  id: string,
  slug: string,
  { body, ...data }: Partial<Omit<Item, "body">> & Pick<Item, "title" | "summary"> & { body: L },
): Item {
  return {
    id,
    kind,
    slug,
    category: l("", ""),
    image: "",
    status: "published",
    featured: false,
    publishAt: "",
    createdAt: at(-30),
    updatedAt: at(-2),
    body: { ar: textToDoc(body.ar), en: textToDoc(body.en) },
    ...data,
  };
}

const para = (...p: string[]) => p.join("\n\n");

const cityField: FormField = {
  id: "f_city",
  label: l("المدينة", "City"),
  type: "select",
  required: true,
  options: [l("طرابلس", "Tripoli"), l("بنغازي", "Benghazi"), l("مصراتة", "Misrata"), l("سبها", "Sabha"), l("أخرى", "Other")],
};

const programs: Item[] = [
  item("programs", "prg_civic", "civic-education", {
    category: l("المشاركة المدنية", "Civic participation"),
    title: l("التربية المدنية", "Civic Education"),
    summary: l(
      "ورش وجلسات حوار تعرّف المواطنين بحقوقهم ومسؤولياتهم ودورهم في الشأن العام.",
      "Workshops and dialogue sessions that introduce citizens to their rights, responsibilities and role in public life.",
    ),
    body: l(
      para(
        "يعمل البرنامج مع المدارس والجامعات ومنظمات المجتمع المحلي لتبسيط مفاهيم المواطنة والمشاركة.",
        "تُقدَّم الجلسات بأسلوب تفاعلي يعتمد على النقاش والأمثلة العملية من الحياة اليومية، مع مواد تدريبية يمكن للمشاركين استخدامها بعد انتهاء الورشة.",
        "هذا نص تجريبي لعرض شكل الصفحة، ويُستبدل بمحتوى المؤسسة من لوحة التحكم.",
      ),
      para(
        "The programme works with schools, universities and community organisations to make citizenship and participation easy to understand.",
        "Sessions are interactive, built on discussion and everyday examples, with training material participants can keep using after the workshop.",
        "This is sample text showing how the page looks. Staff replace it from the admin panel.",
      ),
    ),
  }),
  item("programs", "prg_youth", "youth-leadership", {
    category: l("الشباب", "Youth"),
    title: l("قيادات شبابية", "Youth Leadership"),
    summary: l(
      "برنامج تدريبي يبني مهارات القيادة والحوار والعمل الجماعي لدى الشباب.",
      "A training programme building leadership, dialogue and teamwork skills among young people.",
    ),
    body: l(
      para(
        "يجمع البرنامج شبابًا من مدن مختلفة في مسار تدريبي يمتد لعدة أسابيع.",
        "ينتهي المسار بمبادرات صغيرة ينفّذها المشاركون في مجتمعاتهم بدعم وإرشاد من فريق المؤسسة.",
      ),
      para(
        "The programme brings together young people from different cities for a training track lasting several weeks.",
        "It ends with small initiatives that participants carry out in their own communities, with guidance from the foundation's team.",
      ),
    ),
  }),
  item("programs", "prg_elect", "electoral-awareness", {
    category: l("التحول الديمقراطي", "Democratic transition"),
    title: l("التوعية الانتخابية", "Electoral Awareness"),
    summary: l(
      "حملات ومواد توعوية تشرح العملية الانتخابية وتشجع على المشاركة الواعية.",
      "Campaigns and awareness material that explain the electoral process and encourage informed participation.",
    ),
    body: l(
      para(
        "يقدّم البرنامج معلومات مبسطة عن مراحل العملية الانتخابية وكيفية المشاركة فيها.",
        "تتنوع الأنشطة بين اللقاءات الميدانية والمواد المطبوعة والمحتوى الرقمي.",
      ),
      para(
        "The programme offers plain-language information about each stage of the electoral process and how to take part.",
        "Activities range from field meetings to printed material and digital content.",
      ),
    ),
  }),
  item("programs", "prg_local", "local-development", {
    category: l("التنمية المستدامة", "Sustainable development"),
    title: l("تنمية محلية مستدامة", "Sustainable Local Development"),
    summary: l(
      "مبادرات مجتمعية تربط بين المشاركة المحلية وأهداف التنمية المستدامة.",
      "Community initiatives that connect local participation with the sustainable development goals.",
    ),
    body: l(
      para(
        "يدعم البرنامج مبادرات يقودها السكان لتحسين الخدمات والبيئة المحلية.",
        "يوفّر الفريق التدريب والمتابعة، ويوثّق التجارب الناجحة لمشاركتها مع مجتمعات أخرى.",
      ),
      para(
        "The programme supports resident-led initiatives that improve local services and the local environment.",
        "The team provides training and follow-up, and documents what works so other communities can use it.",
      ),
    ),
  }),
];

const events: Item[] = [
  item("events", "evt_forum", "youth-dialogue-forum", {
    category: l("ملتقى", "Forum"),
    title: l("ملتقى الحوار الشبابي", "Youth Dialogue Forum"),
    summary: l(
      "يوم كامل من الجلسات الحوارية وورش العمل حول مشاركة الشباب في الشأن العام.",
      "A full day of dialogue sessions and workshops on youth participation in public life.",
    ),
    body: l(
      para(
        "يجمع الملتقى شبابًا وناشطين وباحثين في جلسات مفتوحة وورش عمل متوازية.",
        "يتضمن البرنامج جلسة افتتاحية، ثلاث ورش عمل، وجلسة ختامية لعرض التوصيات.",
        "التسجيل مجاني والمقاعد محدودة.",
      ),
      para(
        "The forum brings young people, activists and researchers together in open sessions and parallel workshops.",
        "The programme includes an opening session, three workshops and a closing session presenting recommendations.",
        "Registration is free and places are limited.",
      ),
    ),
    startsAt: at(18, 9, 30),
    endsAt: at(18, 16, 0),
    venue: l("قاعة المؤتمرات، طرابلس", "Conference Hall, Tripoli"),
    onlineUrl: "",
    capacity: 120,
    deadline: at(15, 23, 59),
    registrationOpen: true,
    fields: [
      cityField,
      { id: "f_age", label: l("العمر", "Age"), type: "number", required: true, options: [] },
      { id: "f_org", label: l("الجهة أو المؤسسة", "Organisation"), type: "text", required: false, options: [] },
      {
        id: "f_news",
        label: l("أرغب في تلقي أخبار المؤسسة", "I would like to receive news from the foundation"),
        type: "checkbox",
        required: false,
        options: [],
      },
    ],
  }),
  item("events", "evt_workshop", "facilitation-skills-workshop", {
    category: l("ورشة عمل", "Workshop"),
    title: l("ورشة مهارات تيسير الحوار", "Dialogue Facilitation Skills Workshop"),
    summary: l(
      "ورشة تطبيقية لمجموعة صغيرة حول إدارة جلسات الحوار المجتمعي.",
      "A hands-on workshop for a small group on running community dialogue sessions.",
    ),
    body: l(
      para(
        "ورشة عملية ليوم واحد تركّز على أدوات التيسير وإدارة النقاش.",
        "عدد المقاعد محدود لضمان مشاركة فعّالة لكل الحاضرين.",
      ),
      para(
        "A one-day practical workshop focused on facilitation tools and managing discussion.",
        "Places are limited so that everyone attending can take an active part.",
      ),
    ),
    startsAt: at(9, 10, 0),
    endsAt: at(9, 15, 0),
    venue: l("مقر المؤسسة، طرابلس", "Foundation Office, Tripoli"),
    onlineUrl: "",
    capacity: 3,
    deadline: null,
    registrationOpen: true,
    fields: [cityField],
  }),
  item("events", "evt_webinar", "sdg-webinar", {
    category: l("لقاء عبر الإنترنت", "Online session"),
    title: l("لقاء مفتوح: أهداف التنمية المستدامة محليًا", "Open Session: The SDGs at Local Level"),
    summary: l(
      "لقاء عبر الإنترنت يناقش كيف تتحول الأهداف العالمية إلى عمل محلي.",
      "An online session on how the global goals turn into local action.",
    ),
    body: l(
      para("لقاء تفاعلي عبر الإنترنت يتضمن عرضًا قصيرًا ثم نقاشًا مفتوحًا مع الحضور."),
      para("An interactive online session with a short presentation followed by open discussion."),
    ),
    startsAt: at(5, 18, 0),
    endsAt: at(5, 19, 30),
    venue: l("عبر الإنترنت", "Online"),
    onlineUrl: "https://example.org/live",
    capacity: null,
    deadline: at(-1, 23, 59),
    registrationOpen: true,
    fields: [],
  }),
  item("events", "evt_past", "civic-education-day", {
    category: l("يوم مفتوح", "Open day"),
    title: l("اليوم المفتوح للتربية المدنية", "Civic Education Open Day"),
    summary: l(
      "يوم مفتوح للطلبة والأسر تضمن أنشطة تفاعلية ومعرضًا للمبادرات.",
      "An open day for students and families with interactive activities and an initiatives fair.",
    ),
    body: l(
      para("أقيم اليوم المفتوح بمشاركة واسعة، وتضمن أركانًا تفاعلية ومعرضًا لمبادرات الشباب."),
      para("The open day drew broad participation, with interactive corners and a fair of youth initiatives."),
    ),
    startsAt: at(-20, 10, 0),
    endsAt: at(-20, 17, 0),
    venue: l("جامعة طرابلس", "University of Tripoli"),
    onlineUrl: "",
    capacity: null,
    deadline: null,
    registrationOpen: false,
    fields: [],
  }),
];

const news: Item[] = [
  item("news", "nws_1", "forum-registration-opens", {
    category: l("إعلان", "Announcement"),
    title: l("فتح باب التسجيل في ملتقى الحوار الشبابي", "Registration Opens for the Youth Dialogue Forum"),
    summary: l(
      "أعلنت المؤسسة فتح باب التسجيل في الملتقى الذي يقام الشهر القادم في طرابلس.",
      "The foundation has opened registration for the forum, to be held in Tripoli next month.",
    ),
    body: l(
      para(
        "يمكن للراغبين في الحضور التسجيل عبر صفحة الفعالية على الموقع.",
        "التسجيل مجاني، ويُغلق تلقائيًا عند اكتمال العدد أو انتهاء الموعد المحدد.",
      ),
      para(
        "Anyone wishing to attend can register on the event page on this website.",
        "Registration is free and closes automatically when places run out or the deadline passes.",
      ),
    ),
    publishAt: at(-2),
    createdAt: at(-2),
  }),
  item("news", "nws_2", "training-cohort-completes", {
    category: l("برامج", "Programmes"),
    title: l("اختتام الدفعة الجديدة من برنامج القيادات الشبابية", "New Youth Leadership Cohort Completes Training"),
    summary: l(
      "اختتم المشاركون مسارهم التدريبي بعرض مبادراتهم المجتمعية.",
      "Participants closed their training track by presenting their community initiatives.",
    ),
    body: l(
      para("عرض المشاركون في اليوم الختامي مبادراتهم أمام لجنة من المختصين وتلقّوا ملاحظات لتطويرها."),
      para("On the closing day participants presented their initiatives to a panel of specialists and received feedback."),
    ),
    publishAt: at(-9),
    createdAt: at(-9),
  }),
  item("news", "nws_3", "new-awareness-guide", {
    category: l("إصدارات", "Publications"),
    title: l("إصدار دليل مبسط حول المشاركة المحلية", "A Plain-Language Guide to Local Participation"),
    summary: l(
      "دليل جديد يشرح بلغة بسيطة طرق مشاركة المواطنين في الشأن المحلي.",
      "A new guide explaining, in simple terms, how citizens can take part in local affairs.",
    ),
    body: l(
      para("الدليل متاح للتحميل من صفحة الإصدارات باللغتين العربية والإنجليزية."),
      para("The guide can be downloaded from the publications page in Arabic and English."),
    ),
    publishAt: at(-16),
    createdAt: at(-16),
  }),
  item("news", "nws_4", "partnership-with-universities", {
    category: l("شراكات", "Partnerships"),
    title: l("لقاءات تعريفية في عدد من الجامعات", "Introductory Sessions at Several Universities"),
    summary: l(
      "سلسلة لقاءات تعرّف الطلبة ببرامج المؤسسة وفرص التطوع.",
      "A series of sessions introducing students to the foundation's programmes and volunteering opportunities.",
    ),
    body: l(
      para("تستمر اللقاءات على مدى الأسابيع القادمة، ويُعلن عن مواعيدها في صفحة الفعاليات."),
      para("The sessions continue over the coming weeks, with dates announced on the events page."),
    ),
    publishAt: at(-24),
    createdAt: at(-24),
  }),
  item("news", "nws_sched", "forum-agenda-announced", {
    category: l("إعلان", "Announcement"),
    title: l("الإعلان عن برنامج ملتقى الحوار الشبابي", "Youth Dialogue Forum Agenda Announced"),
    summary: l("خبر مجدول يُنشر تلقائيًا في موعده.", "A scheduled article that goes live automatically at its set time."),
    body: l(para("هذا خبر مجدول لعرض خاصية النشر في موعد محدد."), para("A scheduled article demonstrating timed publication.")),
    status: "scheduled",
    publishAt: at(3, 9, 0),
    createdAt: at(-1),
  }),
  item("news", "nws_draft", "annual-report-preview", {
    category: l("إصدارات", "Publications"),
    title: l("قريبًا: التقرير السنوي", "Coming Soon: The Annual Report"),
    summary: l("مسودة لم تُنشر بعد.", "A draft that has not been published yet."),
    body: l(para("مسودة قيد التحرير."), para("A draft still being edited.")),
    status: "draft",
    createdAt: at(-1),
  }),
  item("news", "nws_arch", "last-year-campaign", {
    category: l("حملات", "Campaigns"),
    title: l("حملة التوعية للعام الماضي", "Last Year's Awareness Campaign"),
    summary: l("خبر قديم نُقل إلى الأرشيف.", "An older article that has been moved to the archive."),
    body: l(para("محتوى مؤرشف يمكن استعادته أو تعديله أو حذفه."), para("Archived content that can be restored, edited or deleted.")),
    status: "archived",
    createdAt: at(-380),
    updatedAt: at(-200),
  }),
];

const publications: Item[] = [
  item("publications", "pub_1", "local-participation-guide", {
    category: l("أدلة", "Guides"),
    title: l("دليل المشاركة المحلية", "Guide to Local Participation"),
    summary: l(
      "دليل مبسط يشرح قنوات المشاركة المتاحة للمواطنين على المستوى المحلي.",
      "A plain-language guide to the channels citizens can use to take part at local level.",
    ),
    body: l("", ""),
    publishAt: at(-16),
  }),
  item("publications", "pub_2", "youth-survey-summary", {
    category: l("دراسات", "Studies"),
    title: l("ملخص استطلاع آراء الشباب", "Youth Opinion Survey: Summary"),
    summary: l(
      "ملخص لأبرز نتائج استطلاع حول أولويات الشباب واهتماماتهم.",
      "A summary of the main findings from a survey of young people's priorities and concerns.",
    ),
    body: l("", ""),
    publishAt: at(-60),
  }),
  item("publications", "pub_3", "facilitators-handbook", {
    category: l("مواد تدريبية", "Training material"),
    title: l("كتيّب ميسّري الحوار", "Dialogue Facilitator's Handbook"),
    summary: l(
      "كتيّب عملي يتضمن أدوات وتمارين لإدارة جلسات الحوار.",
      "A practical handbook of tools and exercises for running dialogue sessions.",
    ),
    body: l("", ""),
    publishAt: at(-120),
  }),
];

const pages: Item[] = [
  item("pages", "pg_volunteer", "volunteer", {
    title: l("تطوّع معنا", "Volunteer With Us"),
    summary: l("انضم إلى فريق المتطوعين وشارك في أنشطة المؤسسة.", "Join the volunteer team and take part in the foundation's activities."),
    body: l(
      para(
        "نرحّب بالمتطوعين من مختلف التخصصات والمدن.",
        "يشارك المتطوعون في تنظيم الفعاليات، وتيسير الورش، وإعداد المواد التوعوية.",
        "هذه صفحة إضافية بسيطة أنشأها الموظفون من لوحة التحكم.",
      ),
      para(
        "We welcome volunteers from every background and city.",
        "Volunteers help organise events, facilitate workshops and prepare awareness material.",
        "This is a simple extra page created by staff from the admin panel.",
      ),
    ),
  }),
];

const people: [string, string][] = [
  ["سالم الفيتوري", "218910000001"],
  ["مريم بن عامر", "218920000002"],
  ["أحمد الشريف", "218910000003"],
  ["هدى المبروك", "218940000004"],
  ["يوسف القماطي", "218920000005"],
  ["آمنة الزوي", "218910000006"],
];

const participants: Participant[] = people.map(([name, phone], i) => ({
  id: `par_${i + 1}`,
  name,
  phone,
  createdAt: at(-6 + i),
}));

const cities = ["طرابلس", "بنغازي", "مصراتة", "طرابلس", "سبها", "طرابلس"];

const registrations: Registration[] = [
  ...participants.slice(0, 5).map((p, i): Registration => ({
    id: `reg_f${i + 1}`,
    eventId: "evt_forum",
    participantId: p.id,
    answers: { f_city: cities[i], f_age: String(21 + i * 3), f_org: i % 2 ? "" : "جامعة طرابلس", f_news: i % 2 === 0 },
    status: "confirmed",
    source: "web",
    createdAt: at(-2, 9 + i, 15),
  })),
  ...participants.slice(3, 6).map((p, i): Registration => ({
    id: `reg_w${i + 1}`,
    eventId: "evt_workshop",
    participantId: p.id,
    answers: { f_city: cities[i + 3] },
    status: "confirmed",
    source: i === 2 ? "admin" : "web",
    createdAt: at(-1, 11 + i, 40),
  })),
];

/** Content items, plus sample participants and registrations (development only). */
export const sample = {
  items: [...programs, ...events, ...news, ...publications, ...pages],
  participants,
  registrations,
};
