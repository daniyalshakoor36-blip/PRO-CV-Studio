import React from "react";
import {
  Mail,
  Phone,
  MapPin,
  Globe,
  Linkedin,
  Calendar,
  Flag,
  Car,
} from "lucide-react";
import type {
  CoreSectionKey,
  CVDocument,
  CustomSection,
  SkillDisplayMode,
} from "../../types/cv";
import {
  DEFAULT_SECTION_ORDER,
  FONT_PRESETS,
  SECTION_LABELS,
  getSoftBg,
} from "../../data/templates";

interface CVDocumentRendererProps {
  cv: CVDocument;
  className?: string;
}

function getLabels(cv: CVDocument) {
  const lang = cv.design.documentLang || "en";
  return SECTION_LABELS[lang] || SECTION_LABELS.en;
}

function getOrderedKeys(cv: CVDocument): CoreSectionKey[] {
  const base = cv.design.sectionOrder?.length
    ? cv.design.sectionOrder
    : DEFAULT_SECTION_ORDER;
  const set = new Set<CoreSectionKey>(base);
  DEFAULT_SECTION_ORDER.forEach((k) => {
    if (!set.has(k)) set.add(k);
  });
  return Array.from(set);
}

function useDensityMetrics(
  density: CVDocument["design"]["density"],
  fontSizeScale: CVDocument["design"]["fontSizeScale"] = "md"
) {
  const scaleBump = fontSizeScale === "sm" ? -0.6 : fontSizeScale === "lg" ? 0.7 : 0;

  if (density === "compact") {
    return {
      padX: "px-[13mm]",
      padY: "py-[11mm]",
      sectionGap: "space-y-3.5",
      itemGap: "space-y-2.5",
      bodyText: "leading-[1.42]",
      bodySize: `${9.1 + scaleBump}pt`,
      smallSize: `${8.1 + scaleBump}pt`,
      headingMargin: "mb-1.5",
    };
  }
  if (density === "spacious") {
    return {
      padX: "px-[18mm]",
      padY: "py-[16mm]",
      sectionGap: "space-y-6",
      itemGap: "space-y-4",
      bodyText: "leading-[1.56]",
      bodySize: `${9.9 + scaleBump}pt`,
      smallSize: `${8.7 + scaleBump}pt`,
      headingMargin: "mb-2.5",
    };
  }
  return {
    padX: "px-[15mm]",
    padY: "py-[13mm]",
    sectionGap: "space-y-5",
    itemGap: "space-y-3",
    bodyText: "leading-[1.48]",
    bodySize: `${9.5 + scaleBump}pt`,
    smallSize: `${8.4 + scaleBump}pt`,
    headingMargin: "mb-2",
  };
}

function formatDateRange(
  start: string,
  end: string,
  current?: boolean
): string {
  const s = start?.trim();
  const e = current ? "Present" : end?.trim();
  if (s && e) return `${s} – ${e}`;
  return s || e || "";
}

function getContactItems(cv: CVDocument) {
  const items: Array<{ key: string; icon: React.ReactNode; text: string }> = [];
  if (cv.personal.email)
    items.push({
      key: "email",
      icon: <Mail className="w-3 h-3 shrink-0" />,
      text: cv.personal.email,
    });
  if (cv.personal.phone)
    items.push({
      key: "phone",
      icon: <Phone className="w-3 h-3 shrink-0" />,
      text: cv.personal.phone,
    });
  if (cv.personal.location)
    items.push({
      key: "loc",
      icon: <MapPin className="w-3 h-3 shrink-0" />,
      text: cv.personal.location,
    });
  if (cv.personal.website)
    items.push({
      key: "web",
      icon: <Globe className="w-3 h-3 shrink-0" />,
      text: cv.personal.website,
    });
  if (cv.personal.linkedin)
    items.push({
      key: "li",
      icon: <Linkedin className="w-3 h-3 shrink-0" />,
      text: cv.personal.linkedin,
    });
  if (cv.personal.dateOfBirth)
    items.push({
      key: "dob",
      icon: <Calendar className="w-3 h-3 shrink-0" />,
      text: cv.personal.dateOfBirth,
    });
  if (cv.personal.nationality)
    items.push({
      key: "nat",
      icon: <Flag className="w-3 h-3 shrink-0" />,
      text: cv.personal.nationality,
    });
  if (cv.personal.drivingLicense)
    items.push({
      key: "dl",
      icon: <Car className="w-3 h-3 shrink-0" />,
      text: cv.personal.drivingLicense,
    });
  return items;
}

function ContactRow({
  cv,
  color = "#475569",
  showIcons = true,
  centered = false,
}: {
  cv: CVDocument;
  color?: string;
  showIcons?: boolean;
  centered?: boolean;
}) {
  const items = getContactItems(cv);
  if (items.length === 0) return null;

  return (
    <div
      className={`flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[8.2pt] ${
        centered ? "justify-center" : "justify-start"
      }`}
      style={{ color }}
    >
      {items.map((item, idx) => (
        <span key={item.key} className="inline-flex items-center gap-1.5">
          {showIcons ? (
            item.icon
          ) : idx > 0 ? (
            <span aria-hidden="true">·</span>
          ) : null}
          <span>{item.text}</span>
        </span>
      ))}
    </div>
  );
}

function SkillRatingIndicator({
  rating,
  mode,
  accent,
  inverted = false,
}: {
  rating: number;
  mode: SkillDisplayMode;
  accent: string;
  inverted?: boolean;
}) {
  const clamped = Math.max(1, Math.min(5, rating || 4));
  if (mode === "dots") {
    return (
      <span className="inline-flex items-center gap-1 shrink-0" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full print-exact-bg"
            style={{
              backgroundColor:
                i <= clamped
                  ? inverted
                    ? "#ffffff"
                    : accent
                  : inverted
                    ? "rgba(255,255,255,0.28)"
                    : "#CBD5E1",
            }}
          />
        ))}
      </span>
    );
  }
  if (mode === "bars") {
    return (
      <div
        className="w-full h-1.5 rounded-full overflow-hidden print-exact-bg mt-0.5"
        style={{
          backgroundColor: inverted ? "rgba(255,255,255,0.22)" : "#E2E8F0",
        }}
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full print-exact-bg"
          style={{
            width: `${clamped * 20}%`,
            backgroundColor: inverted ? "#ffffff" : accent,
          }}
        />
      </div>
    );
  }
  return null;
}

function SkillsBlock({
  cv,
  accent,
  smallSize,
  inverted = false,
}: {
  cv: CVDocument;
  accent: string;
  smallSize: string;
  inverted?: boolean;
}) {
  const mode: SkillDisplayMode = cv.design.skillDisplay || "text";
  const ratings = cv.skillRatings || {};

  if (mode === "text") {
    return (
      <div className="space-y-2">
        {cv.skillGroups.map(
          (group) =>
            group.items.length > 0 && (
              <div key={group.id}>
                {group.category && (
                  <p
                    className={`font-bold ${
                      inverted ? "text-white" : "text-slate-900"
                    }`}
                    style={{ fontSize: smallSize }}
                  >
                    {group.category}
                  </p>
                )}
                <p
                  className={`mt-0.5 leading-[1.45] ${
                    inverted ? "text-white/80" : "text-slate-700"
                  }`}
                  style={{ fontSize: smallSize }}
                >
                  {group.items.join(" · ")}
                </p>
              </div>
            )
        )}
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {cv.skillGroups.map(
        (group) =>
          group.items.length > 0 && (
            <div key={group.id} className="space-y-1.5">
              {group.category && (
                <p
                  className={`font-bold ${
                    inverted ? "text-white/95" : "text-slate-900"
                  }`}
                  style={{ fontSize: smallSize }}
                >
                  {group.category}
                </p>
              )}
              <div className={mode === "dots" ? "space-y-1" : "space-y-1.5"}>
                {group.items.map((skill, idx) => {
                  const rating = ratings[skill] ?? 4;
                  if (mode === "dots") {
                    return (
                      <div
                        key={`${skill}-${idx}`}
                        className="flex items-center justify-between gap-3"
                        style={{ fontSize: smallSize }}
                      >
                        <span
                          className={
                            inverted ? "text-white/85" : "text-slate-700"
                          }
                        >
                          {skill}
                        </span>
                        <SkillRatingIndicator
                          rating={rating}
                          mode="dots"
                          accent={accent}
                          inverted={inverted}
                        />
                      </div>
                    );
                  }
                  return (
                    <div
                      key={`${skill}-${idx}`}
                      style={{ fontSize: smallSize }}
                    >
                      <span
                        className={
                          inverted ? "text-white/90" : "text-slate-800"
                        }
                      >
                        {skill}
                      </span>
                      <SkillRatingIndicator
                        rating={rating}
                        mode="bars"
                        accent={accent}
                        inverted={inverted}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )
      )}
    </div>
  );
}

function CustomSectionsList({
  sections,
  headingNode,
  smallSize,
}: {
  sections: CustomSection[];
  headingNode: (title: string) => React.ReactNode;
  smallSize: string;
}) {
  const visible = sections.filter((s) => s.visible && s.entries.length > 0);
  if (visible.length === 0) return null;

  return (
    <>
      {visible.map((sec) => (
        <section key={sec.id} className="cv-section-block">
          {headingNode(sec.title)}
          <div className="space-y-2.5">
            {sec.entries.map((entry) => (
              <div key={entry.id} className="cv-avoid-break">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-[9.5pt] font-bold text-slate-900">
                    {entry.heading}
                    {entry.subheading ? (
                      <span className="font-normal text-slate-600">
                        {" "}
                        · {entry.subheading}
                      </span>
                    ) : null}
                  </h3>
                  {entry.date && (
                    <span className="text-[8pt] text-slate-500 tabular-nums shrink-0">
                      {entry.date}
                    </span>
                  )}
                </div>
                {entry.description && (
                  <p
                    className="text-slate-700 mt-0.5 leading-[1.45]"
                    style={{ fontSize: smallSize }}
                  >
                    {entry.description}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* 1. MERIDIAN — Modern Split Sidebar (Left dark accent column + White main)  */
/* -------------------------------------------------------------------------- */
function MeridianTemplate({ cv }: { cv: CVDocument }) {
  const accent = cv.design.accentHex || "#1E293B";
  const font =
    FONT_PRESETS.find((f) => f.id === cv.design.fontPreset) || FONT_PRESETS[0];
  const d = useDensityMetrics(cv.design.density, cv.design.fontSizeScale);
  const labels = getLabels(cv);
  const { sections } = cv.design;
  const order = getOrderedKeys(cv).filter(
    (k) => !["skills", "languages", "certifications", "hobbies"].includes(k)
  );

  const headingEl = (title: string) => (
    <h2
      className="cv-section-heading text-[8.5pt] font-bold tracking-[0.1em] uppercase pb-1.5 border-b border-slate-200 mb-2.5"
      style={{ color: accent, fontFamily: font.headingFamily }}
    >
      {title}
    </h2>
  );

  return (
    <div
      className="a4-sheet grid grid-cols-[68mm_1fr]"
      style={{ fontFamily: font.bodyFamily }}
    >
      <aside
        className="print-exact-bg text-white px-[9mm] py-[13mm] flex flex-col gap-6"
        style={{ backgroundColor: accent }}
      >
        <div>
          {sections.photo && cv.personal.photoDataUrl && (
            <img
              src={cv.personal.photoDataUrl}
              alt={cv.personal.fullName}
              referrerPolicy="no-referrer"
              className="w-[28mm] h-[28mm] rounded-md object-cover mb-4 border border-white/25"
            />
          )}
          <h1
            className="text-[19pt] font-bold leading-[1.12] tracking-tight text-white"
            style={{ fontFamily: font.headingFamily }}
          >
            {cv.personal.fullName || "Your Name"}
          </h1>
          {cv.personal.jobTitle && (
            <p className="text-[9.5pt] text-white/80 font-medium mt-1.5 leading-snug">
              {cv.personal.jobTitle}
            </p>
          )}
        </div>

        <div className="space-y-2 border-t border-white/15 pt-4">
          <h2 className="text-[7.8pt] font-semibold tracking-[0.12em] uppercase text-white/65">
            {labels.contact}
          </h2>
          <div className="space-y-1.5 text-[8.1pt] text-white/90 leading-snug">
            {getContactItems(cv).map((item) => (
              <div key={item.key} className="flex items-start gap-2">
                <span className="mt-0.5 text-white/70 shrink-0">{item.icon}</span>
                <span className="break-all">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {sections.skills && cv.skillGroups.some((g) => g.items.length > 0) && (
          <div className="space-y-3 border-t border-white/15 pt-4 cv-avoid-break">
            <h2 className="text-[7.8pt] font-semibold tracking-[0.12em] uppercase text-white/65">
              {labels.skills}
            </h2>
            <SkillsBlock
              cv={cv}
              accent={accent}
              smallSize={d.smallSize}
              inverted
            />
          </div>
        )}

        {sections.languages && cv.languages.length > 0 && (
          <div className="space-y-2 border-t border-white/15 pt-4 cv-avoid-break">
            <h2 className="text-[7.8pt] font-semibold tracking-[0.12em] uppercase text-white/65">
              {labels.languages}
            </h2>
            <div className="space-y-1 text-[8.2pt]">
              {cv.languages.map((lang) => (
                <div key={lang.id} className="flex justify-between gap-2">
                  <span className="text-white/95 font-medium">{lang.name}</span>
                  <span className="text-white/70">{lang.level}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {sections.certifications && cv.certifications.length > 0 && (
          <div className="space-y-2 border-t border-white/15 pt-4 cv-avoid-break">
            <h2 className="text-[7.8pt] font-semibold tracking-[0.12em] uppercase text-white/65">
              {labels.certifications}
            </h2>
            <div className="space-y-2 text-[8pt]">
              {cv.certifications.map((cert) => (
                <div key={cert.id}>
                  <p className="text-white/95 font-medium leading-snug">
                    {cert.name}
                  </p>
                  <p className="text-white/65 text-[7.6pt]">
                    {[cert.issuer, cert.year].filter(Boolean).join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {sections.hobbies && cv.hobbies && cv.hobbies.length > 0 && (
          <div className="space-y-1.5 border-t border-white/15 pt-4 cv-avoid-break">
            <h2 className="text-[7.8pt] font-semibold tracking-[0.12em] uppercase text-white/65">
              {labels.hobbies}
            </h2>
            <p className="text-[8pt] text-white/80 leading-[1.45]">
              {cv.hobbies.join(" · ")}
            </p>
          </div>
        )}
      </aside>

      <main className={`px-[12mm] py-[13mm] ${d.sectionGap} text-slate-900`}>
        {order.map((key) => {
          if (key === "summary" && sections.summary && cv.personal.summary) {
            return (
              <section key={key} className="cv-avoid-break">
                {headingEl(labels.summary)}
                <p
                  className={`${d.bodyText} text-slate-700`}
                  style={{ fontSize: d.bodySize }}
                >
                  {cv.personal.summary}
                </p>
              </section>
            );
          }
          if (
            key === "experience" &&
            sections.experience &&
            cv.experiences.length > 0
          ) {
            return (
              <section key={key} className="cv-section-block">
                {headingEl(labels.experience)}
                <div className={d.itemGap}>
                  {cv.experiences.map((exp) => (
                    <div key={exp.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[10pt] font-bold text-slate-900">
                          {exp.role}
                        </h3>
                        <span className="text-[8pt] text-slate-500 tabular-nums shrink-0 font-medium">
                          {formatDateRange(
                            exp.startDate,
                            exp.endDate,
                            exp.current
                          )}
                        </span>
                      </div>
                      <p className="text-[8.8pt] font-medium text-slate-600 mt-0.5">
                        {[exp.company, exp.location].filter(Boolean).join(" · ")}
                      </p>
                      {exp.highlights.some((h) => h.trim()) && (
                        <ul
                          className={`mt-1.5 space-y-1 list-disc pl-4 ${d.bodyText} text-slate-700`}
                          style={{ fontSize: d.bodySize }}
                        >
                          {exp.highlights
                            .filter((h) => h.trim())
                            .map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          }
          if (
            key === "projects" &&
            sections.projects &&
            cv.projects.length > 0
          ) {
            return (
              <section key={key} className="cv-section-block">
                {headingEl(labels.projects)}
                <div className="space-y-2.5">
                  {cv.projects.map((proj) => (
                    <div key={proj.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[9.5pt] font-bold text-slate-900">
                          {proj.name}
                          {proj.role && (
                            <span className="font-normal text-slate-600">
                              {" "}
                              — {proj.role}
                            </span>
                          )}
                        </h3>
                        {proj.date && (
                          <span className="text-[8pt] text-slate-500 tabular-nums shrink-0">
                            {proj.date}
                          </span>
                        )}
                      </div>
                      {proj.description && (
                        <p
                          className="text-slate-700 mt-0.5 leading-[1.42]"
                          style={{ fontSize: d.smallSize }}
                        >
                          {proj.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          }
          if (
            key === "education" &&
            sections.education &&
            cv.education.length > 0
          ) {
            return (
              <section key={key} className="cv-section-block">
                {headingEl(labels.education)}
                <div className="space-y-2.5">
                  {cv.education.map((edu) => (
                    <div key={edu.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[9.6pt] font-bold text-slate-900">
                          {edu.degree}
                        </h3>
                        <span className="text-[8pt] text-slate-500 tabular-nums shrink-0">
                          {formatDateRange(edu.startDate, edu.endDate)}
                        </span>
                      </div>
                      <p className="text-[8.6pt] text-slate-700 font-medium">
                        {[edu.school, edu.location].filter(Boolean).join(" · ")}
                      </p>
                      {edu.details && (
                        <p
                          className="text-slate-600 mt-0.5"
                          style={{ fontSize: d.smallSize }}
                        >
                          {edu.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            );
          }
          return null;
        })}

        <CustomSectionsList
          sections={cv.customSections || []}
          headingNode={headingEl}
          smallSize={d.smallSize}
        />
      </main>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. GENEVA — Classic Executive Serif Masthead                               */
/* -------------------------------------------------------------------------- */
function GenevaTemplate({ cv }: { cv: CVDocument }) {
  const accent = cv.design.accentHex || "#1E293B";
  const font =
    FONT_PRESETS.find((f) => f.id === cv.design.fontPreset) || FONT_PRESETS[1];
  const d = useDensityMetrics(cv.design.density, cv.design.fontSizeScale);
  const labels = getLabels(cv);
  const { sections } = cv.design;
  const order = getOrderedKeys(cv);

  const headingEl = (title: string) => (
    <h2
      className={`cv-section-heading text-[9pt] font-bold uppercase tracking-[0.12em] border-b border-slate-300 pb-1 ${d.headingMargin}`}
      style={{ color: accent, fontFamily: font.headingFamily }}
    >
      {title}
    </h2>
  );

  return (
    <div
      className={`a4-sheet ${d.padX} ${d.padY} ${d.sectionGap} text-slate-900`}
      style={{ fontFamily: font.bodyFamily }}
    >
      <header
        className="text-center pb-4 border-b-2"
        style={{ borderColor: accent }}
      >
        <h1
          className="text-[24pt] font-bold tracking-tight text-slate-900 leading-tight"
          style={{ fontFamily: font.headingFamily }}
        >
          {cv.personal.fullName || "Your Name"}
        </h1>
        {cv.personal.jobTitle && (
          <p
            className="text-[10.5pt] font-medium mt-1 tracking-wide"
            style={{ color: accent }}
          >
            {cv.personal.jobTitle}
          </p>
        )}
        <div className="mt-2.5">
          <ContactRow cv={cv} color="#475569" showIcons={false} centered />
        </div>
      </header>

      {order.map((key) => {
        if (key === "summary" && sections.summary && cv.personal.summary) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.summary)}
              <p
                className={`${d.bodyText} text-slate-700`}
                style={{ fontSize: d.bodySize }}
              >
                {cv.personal.summary}
              </p>
            </section>
          );
        }
        if (
          key === "experience" &&
          sections.experience &&
          cv.experiences.length > 0
        ) {
          return (
            <section key={key} className="cv-section-block">
              {headingEl(labels.experience)}
              <div className={d.itemGap}>
                {cv.experiences.map((exp) => (
                  <div key={exp.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[10.2pt] font-bold text-slate-900">
                        {exp.role}
                      </h3>
                      <span className="text-[8.5pt] text-slate-600 tabular-nums shrink-0">
                        {formatDateRange(
                          exp.startDate,
                          exp.endDate,
                          exp.current
                        )}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2 mt-0.5">
                      <span className="text-[9pt] italic font-medium text-slate-700">
                        {exp.company}
                      </span>
                      {exp.location && (
                        <span className="text-[8.3pt] text-slate-500">
                          {exp.location}
                        </span>
                      )}
                    </div>
                    {exp.highlights.some((h) => h.trim()) && (
                      <ul
                        className={`mt-1.5 space-y-1 list-disc pl-4.5 ${d.bodyText} text-slate-700`}
                        style={{ fontSize: d.bodySize }}
                      >
                        {exp.highlights
                          .filter((h) => h.trim())
                          .map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (
          key === "education" &&
          sections.education &&
          cv.education.length > 0
        ) {
          return (
            <section key={key} className="cv-section-block">
              {headingEl(labels.education)}
              <div className="space-y-2.5">
                {cv.education.map((edu) => (
                  <div key={edu.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[9.8pt] font-bold text-slate-900">
                        {edu.school}
                      </h3>
                      <span className="text-[8.5pt] text-slate-600 tabular-nums shrink-0">
                        {formatDateRange(edu.startDate, edu.endDate)}
                      </span>
                    </div>
                    <p className="text-[9pt] text-slate-700 italic">
                      {edu.degree}
                      {edu.location ? ` · ${edu.location}` : ""}
                    </p>
                    {edu.details && (
                      <p
                        className="text-slate-600 mt-0.5"
                        style={{ fontSize: d.smallSize }}
                      >
                        {edu.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (key === "projects" && sections.projects && cv.projects.length > 0) {
          return (
            <section key={key} className="cv-section-block">
              {headingEl(labels.projects)}
              <div className="space-y-2">
                {cv.projects.map((proj) => (
                  <div key={proj.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[9.4pt] font-bold text-slate-900">
                        {proj.name}
                        {proj.role ? (
                          <span className="font-normal text-slate-600">
                            {" "}
                            — {proj.role}
                          </span>
                        ) : null}
                      </span>
                      <span className="text-[8.2pt] text-slate-500 tabular-nums">
                        {proj.date}
                      </span>
                    </div>
                    {proj.description && (
                      <p
                        className="text-slate-700 mt-0.5"
                        style={{ fontSize: d.smallSize }}
                      >
                        {proj.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (
          key === "skills" &&
          sections.skills &&
          cv.skillGroups.some((g) => g.items.length > 0)
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.skills)}
              <SkillsBlock cv={cv} accent={accent} smallSize={d.smallSize} />
            </section>
          );
        }
        if (
          key === "certifications" &&
          sections.certifications &&
          cv.certifications.length > 0
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.certifications)}
              <div className="space-y-1">
                {cv.certifications.map((c) => (
                  <p
                    key={c.id}
                    className="text-slate-700"
                    style={{ fontSize: d.smallSize }}
                  >
                    <span className="font-semibold text-slate-900">
                      {c.name}
                    </span>
                    {c.issuer || c.year
                      ? ` — ${[c.issuer, c.year].filter(Boolean).join(", ")}`
                      : ""}
                  </p>
                ))}
              </div>
            </section>
          );
        }
        if (
          key === "languages" &&
          sections.languages &&
          cv.languages.length > 0
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.languages)}
              <p
                className="text-slate-700"
                style={{ fontSize: d.smallSize }}
              >
                {cv.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
              </p>
            </section>
          );
        }
        if (
          key === "hobbies" &&
          sections.hobbies &&
          cv.hobbies &&
          cv.hobbies.length > 0
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.hobbies)}
              <p
                className="text-slate-700"
                style={{ fontSize: d.smallSize }}
              >
                {cv.hobbies.join(" · ")}
              </p>
            </section>
          );
        }
        return null;
      })}

      <CustomSectionsList
        sections={cv.customSections || []}
        headingNode={headingEl}
        smallSize={d.smallSize}
      />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. COBALT — Modern Tinted Header Band + Crisp Structured Body              */
/* -------------------------------------------------------------------------- */
function CobaltTemplate({ cv }: { cv: CVDocument }) {
  const accent = cv.design.accentHex || "#1D4ED8";
  const softBg = getSoftBg(accent);
  const font =
    FONT_PRESETS.find((f) => f.id === cv.design.fontPreset) || FONT_PRESETS[0];
  const d = useDensityMetrics(cv.design.density, cv.design.fontSizeScale);
  const labels = getLabels(cv);
  const { sections } = cv.design;

  const headingEl = (title: string) => (
    <h2
      className="cv-section-heading text-[8.5pt] font-bold uppercase tracking-[0.1em] pb-1.5 border-b border-slate-200 mb-2.5"
      style={{ color: accent, fontFamily: font.headingFamily }}
    >
      {title}
    </h2>
  );

  return (
    <div
      className="a4-sheet text-slate-900"
      style={{ fontFamily: font.bodyFamily }}
    >
      <header
        className={`print-exact-bg ${d.padX} pt-[13mm] pb-[8mm] border-b border-slate-200 flex items-center justify-between gap-6`}
        style={{ backgroundColor: softBg }}
      >
        <div className="min-w-0 flex-1">
          <h1
            className="text-[25pt] font-bold tracking-tight text-slate-900 leading-[1.08]"
            style={{ fontFamily: font.headingFamily }}
          >
            {cv.personal.fullName || "Your Name"}
          </h1>
          {cv.personal.jobTitle && (
            <p
              className="text-[11pt] font-semibold mt-1"
              style={{ color: accent }}
            >
              {cv.personal.jobTitle}
            </p>
          )}
          <div className="mt-3">
            <ContactRow cv={cv} color="#334155" showIcons />
          </div>
        </div>
        {sections.photo && cv.personal.photoDataUrl && (
          <img
            src={cv.personal.photoDataUrl}
            alt={cv.personal.fullName}
            referrerPolicy="no-referrer"
            className="w-[24mm] h-[24mm] rounded-lg object-cover shrink-0 border-2 border-white shadow-sm"
          />
        )}
      </header>

      <main className={`${d.padX} py-[9mm] ${d.sectionGap}`}>
        {sections.summary && cv.personal.summary && (
          <section className="cv-avoid-break">
            <h2
              className="cv-section-heading text-[8.5pt] font-bold uppercase tracking-[0.1em] mb-1.5"
              style={{ color: accent, fontFamily: font.headingFamily }}
            >
              {labels.summary}
            </h2>
            <p
              className={`${d.bodyText} text-slate-700`}
              style={{ fontSize: d.bodySize }}
            >
              {cv.personal.summary}
            </p>
          </section>
        )}

        {sections.experience && cv.experiences.length > 0 && (
          <section className="cv-section-block">
            {headingEl(labels.experience)}
            <div className={d.itemGap}>
              {cv.experiences.map((exp) => (
                <div key={exp.id} className="cv-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <span className="text-[10.2pt] font-bold text-slate-900">
                        {exp.role}
                      </span>
                      {exp.company && (
                        <span className="text-[9.5pt] font-medium text-slate-600">
                          {" "}
                          · {exp.company}
                        </span>
                      )}
                    </div>
                    <span className="text-[8.1pt] font-medium text-slate-500 tabular-nums shrink-0">
                      {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                    </span>
                  </div>
                  {exp.location && (
                    <p className="text-[8pt] text-slate-500 mt-0.5">
                      {exp.location}
                    </p>
                  )}
                  {exp.highlights.some((h) => h.trim()) && (
                    <ul
                      className={`mt-1.5 space-y-1 list-disc pl-4 ${d.bodyText} text-slate-700`}
                      style={{ fontSize: d.bodySize }}
                    >
                      {exp.highlights
                        .filter((h) => h.trim())
                        .map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="grid grid-cols-[1.25fr_0.95fr] gap-7">
          <div className={d.sectionGap}>
            {sections.education && cv.education.length > 0 && (
              <section className="cv-section-block">
                {headingEl(labels.education)}
                <div className="space-y-2.5">
                  {cv.education.map((edu) => (
                    <div key={edu.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[9.5pt] font-bold text-slate-900">
                          {edu.degree}
                        </h3>
                        <span className="text-[8pt] text-slate-500 tabular-nums shrink-0">
                          {formatDateRange(edu.startDate, edu.endDate)}
                        </span>
                      </div>
                      <p className="text-[8.6pt] text-slate-600 font-medium">
                        {[edu.school, edu.location].filter(Boolean).join(" · ")}
                      </p>
                      {edu.details && (
                        <p
                          className="text-slate-500 mt-0.5"
                          style={{ fontSize: d.smallSize }}
                        >
                          {edu.details}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.projects && cv.projects.length > 0 && (
              <section className="cv-section-block">
                {headingEl(labels.projects)}
                <div className="space-y-2.5">
                  {cv.projects.map((proj) => (
                    <div key={proj.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[9.3pt] font-bold text-slate-900">
                          {proj.name}
                        </h3>
                        <span className="text-[7.8pt] text-slate-500 tabular-nums">
                          {proj.date}
                        </span>
                      </div>
                      {proj.description && (
                        <p
                          className="text-slate-700 mt-0.5"
                          style={{ fontSize: d.smallSize }}
                        >
                          {proj.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <CustomSectionsList
              sections={cv.customSections || []}
              headingNode={headingEl}
              smallSize={d.smallSize}
            />
          </div>

          <div className={d.sectionGap}>
            {sections.skills &&
              cv.skillGroups.some((g) => g.items.length > 0) && (
                <section className="cv-avoid-break">
                  {headingEl(labels.skills)}
                  <SkillsBlock cv={cv} accent={accent} smallSize={d.smallSize} />
                </section>
              )}

            {sections.certifications && cv.certifications.length > 0 && (
              <section className="cv-avoid-break">
                {headingEl(labels.certifications)}
                <div className="space-y-1.5">
                  {cv.certifications.map((c) => (
                    <div key={c.id}>
                      <p className="text-[8.5pt] font-semibold text-slate-900 leading-snug">
                        {c.name}
                      </p>
                      <p className="text-[7.8pt] text-slate-500">
                        {[c.issuer, c.year].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.languages && cv.languages.length > 0 && (
              <section className="cv-avoid-break">
                {headingEl(labels.languages)}
                <div className="space-y-1">
                  {cv.languages.map((l) => (
                    <div
                      key={l.id}
                      className="flex justify-between text-[8.5pt] text-slate-700"
                    >
                      <span className="font-medium text-slate-900">
                        {l.name}
                      </span>
                      <span className="text-slate-500">{l.level}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.hobbies && cv.hobbies && cv.hobbies.length > 0 && (
              <section className="cv-avoid-break">
                {headingEl(labels.hobbies)}
                <p
                  className="text-slate-700 leading-relaxed"
                  style={{ fontSize: d.smallSize }}
                >
                  {cv.hobbies.join(" · ")}
                </p>
              </section>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. ZURICH — Swiss Minimal Asymmetric Two-Column Label Grid                 */
/* -------------------------------------------------------------------------- */
function ZurichTemplate({ cv }: { cv: CVDocument }) {
  const accent = cv.design.accentHex || "#111827";
  const font =
    FONT_PRESETS.find((f) => f.id === cv.design.fontPreset) || FONT_PRESETS[0];
  const d = useDensityMetrics(cv.design.density, cv.design.fontSizeScale);
  const labels = getLabels(cv);
  const { sections } = cv.design;
  const order = getOrderedKeys(cv);

  const GridRow = ({
    label,
    children,
  }: {
    label: string;
    children: React.ReactNode;
  }) => (
    <section className="grid grid-cols-[36mm_1fr] gap-6 pt-4 border-t border-slate-200">
      <h2
        className="cv-section-heading text-[8pt] font-bold uppercase tracking-[0.1em] pt-0.5"
        style={{ color: accent, fontFamily: font.headingFamily }}
      >
        {label}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  );

  return (
    <div
      className={`a4-sheet ${d.padX} ${d.padY} space-y-5 text-slate-900`}
      style={{ fontFamily: font.bodyFamily }}
    >
      <header className="grid grid-cols-[36mm_1fr] gap-6 items-end pb-2">
        <div className="text-[7.8pt] font-semibold uppercase tracking-[0.12em] text-slate-400">
          {labels.curriculumVitae}
        </div>
        <div>
          <h1
            className="text-[26pt] font-bold tracking-tight text-slate-900 leading-none"
            style={{ fontFamily: font.headingFamily }}
          >
            {cv.personal.fullName || "Your Name"}
          </h1>
          {cv.personal.jobTitle && (
            <p className="text-[10.5pt] font-medium text-slate-600 mt-1.5">
              {cv.personal.jobTitle}
            </p>
          )}
          <div className="mt-2.5">
            <ContactRow cv={cv} color="#475569" showIcons={false} />
          </div>
        </div>
      </header>

      {order.map((key) => {
        if (key === "summary" && sections.summary && cv.personal.summary) {
          return (
            <GridRow key={key} label={labels.summary}>
              <p
                className={`${d.bodyText} text-slate-700`}
                style={{ fontSize: d.bodySize }}
              >
                {cv.personal.summary}
              </p>
            </GridRow>
          );
        }
        if (
          key === "experience" &&
          sections.experience &&
          cv.experiences.length > 0
        ) {
          return (
            <GridRow key={key} label={labels.experience}>
              <div className={d.itemGap}>
                {cv.experiences.map((exp) => (
                  <div key={exp.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[10pt] font-bold text-slate-900">
                        {exp.role}
                      </h3>
                      <span className="text-[8pt] text-slate-500 tabular-nums shrink-0 font-mono">
                        {formatDateRange(
                          exp.startDate,
                          exp.endDate,
                          exp.current
                        )}
                      </span>
                    </div>
                    <p className="text-[8.6pt] text-slate-600 mt-0.5">
                      {[exp.company, exp.location].filter(Boolean).join(" · ")}
                    </p>
                    {exp.highlights.some((h) => h.trim()) && (
                      <ul
                        className={`mt-1.5 space-y-1 list-disc pl-4 ${d.bodyText} text-slate-700`}
                        style={{ fontSize: d.bodySize }}
                      >
                        {exp.highlights
                          .filter((h) => h.trim())
                          .map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </GridRow>
          );
        }
        if (
          key === "education" &&
          sections.education &&
          cv.education.length > 0
        ) {
          return (
            <GridRow key={key} label={labels.education}>
              <div className="space-y-2.5">
                {cv.education.map((edu) => (
                  <div key={edu.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[9.6pt] font-bold text-slate-900">
                        {edu.degree}
                      </h3>
                      <span className="text-[8pt] text-slate-500 tabular-nums font-mono shrink-0">
                        {formatDateRange(edu.startDate, edu.endDate)}
                      </span>
                    </div>
                    <p className="text-[8.6pt] text-slate-600">
                      {[edu.school, edu.location].filter(Boolean).join(" · ")}
                    </p>
                    {edu.details && (
                      <p
                        className="text-slate-500 mt-0.5"
                        style={{ fontSize: d.smallSize }}
                      >
                        {edu.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </GridRow>
          );
        }
        if (key === "projects" && sections.projects && cv.projects.length > 0) {
          return (
            <GridRow key={key} label={labels.projects}>
              <div className="space-y-2.5">
                {cv.projects.map((p) => (
                  <div key={p.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="text-[9.4pt] font-bold text-slate-900">
                        {p.name}
                        {p.role ? (
                          <span className="font-normal text-slate-500">
                            {" "}
                            · {p.role}
                          </span>
                        ) : null}
                      </h3>
                      <span className="text-[7.8pt] text-slate-500 tabular-nums font-mono">
                        {p.date}
                      </span>
                    </div>
                    {p.description && (
                      <p
                        className="text-slate-700 mt-0.5"
                        style={{ fontSize: d.smallSize }}
                      >
                        {p.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </GridRow>
          );
        }
        if (
          key === "skills" &&
          sections.skills &&
          cv.skillGroups.some((g) => g.items.length > 0)
        ) {
          return (
            <GridRow key={key} label={labels.skills}>
              <SkillsBlock cv={cv} accent={accent} smallSize={d.smallSize} />
            </GridRow>
          );
        }
        if (
          key === "certifications" &&
          sections.certifications &&
          cv.certifications.length > 0
        ) {
          return (
            <GridRow key={key} label={labels.certifications}>
              <div className="space-y-1">
                {cv.certifications.map((c) => (
                  <p
                    key={c.id}
                    className="text-slate-600"
                    style={{ fontSize: d.smallSize }}
                  >
                    <span className="font-semibold text-slate-900">
                      {c.name}
                    </span>{" "}
                    · {c.issuer} {c.year ? `(${c.year})` : ""}
                  </p>
                ))}
              </div>
            </GridRow>
          );
        }
        if (
          key === "languages" &&
          sections.languages &&
          cv.languages.length > 0
        ) {
          return (
            <GridRow key={key} label={labels.languages}>
              <p
                className="text-slate-600"
                style={{ fontSize: d.smallSize }}
              >
                {cv.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
              </p>
            </GridRow>
          );
        }
        if (
          key === "hobbies" &&
          sections.hobbies &&
          cv.hobbies &&
          cv.hobbies.length > 0
        ) {
          return (
            <GridRow key={key} label={labels.hobbies}>
              <p
                className="text-slate-600"
                style={{ fontSize: d.smallSize }}
              >
                {cv.hobbies.join(" · ")}
              </p>
            </GridRow>
          );
        }
        return null;
      })}

      {(cv.customSections || [])
        .filter((s) => s.visible && s.entries.length > 0)
        .map((sec) => (
          <GridRow key={sec.id} label={sec.title}>
            <div className="space-y-2.5">
              {sec.entries.map((entry) => (
                <div key={entry.id} className="cv-avoid-break">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="text-[9.4pt] font-bold text-slate-900">
                      {entry.heading}
                    </h3>
                    {entry.date && (
                      <span className="text-[7.8pt] text-slate-500 font-mono tabular-nums">
                        {entry.date}
                      </span>
                    )}
                  </div>
                  {entry.subheading && (
                    <p className="text-[8.2pt] text-slate-500">
                      {entry.subheading}
                    </p>
                  )}
                  {entry.description && (
                    <p
                      className="text-slate-700 mt-0.5"
                      style={{ fontSize: d.smallSize }}
                    >
                      {entry.description}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </GridRow>
        ))}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. ATELIER — Editorial Creative Framing with Optional Portrait             */
/* -------------------------------------------------------------------------- */
function AtelierTemplate({ cv }: { cv: CVDocument }) {
  const accent = cv.design.accentHex || "#881337";
  const font =
    FONT_PRESETS.find((f) => f.id === cv.design.fontPreset) || FONT_PRESETS[1];
  const d = useDensityMetrics(cv.design.density, cv.design.fontSizeScale);
  const labels = getLabels(cv);
  const { sections } = cv.design;

  const headingEl = (title: string) => (
    <h2
      className="cv-section-heading text-[8.5pt] font-bold uppercase tracking-[0.14em] mb-3 flex items-center gap-2"
      style={{ color: accent, fontFamily: font.headingFamily }}
    >
      <span>{title}</span>
      <span className="h-px flex-1 bg-slate-200" />
    </h2>
  );

  const sideHeading = (title: string) => (
    <h2
      className="cv-section-heading text-[8.5pt] font-bold uppercase tracking-[0.14em] pb-1.5 border-b border-slate-200 mb-2.5"
      style={{ color: accent, fontFamily: font.headingFamily }}
    >
      {title}
    </h2>
  );

  return (
    <div
      className="a4-sheet text-slate-900"
      style={{ fontFamily: font.bodyFamily }}
    >
      <div
        className="h-[3.5mm] w-full print-exact-bg"
        style={{ backgroundColor: accent }}
      />

      <div className={`${d.padX} pt-[10mm] pb-[12mm] ${d.sectionGap}`}>
        <header className="flex items-start justify-between gap-6 pb-5 border-b border-slate-200">
          <div className="flex-1 min-w-0">
            <h1
              className="text-[28pt] font-bold tracking-tight text-slate-900 leading-[1.06]"
              style={{ fontFamily: font.headingFamily }}
            >
              {cv.personal.fullName || "Your Name"}
            </h1>
            {cv.personal.jobTitle && (
              <p
                className="text-[11pt] font-medium mt-1.5 italic"
                style={{ color: accent, fontFamily: font.headingFamily }}
              >
                {cv.personal.jobTitle}
              </p>
            )}
            <div className="mt-3">
              <ContactRow cv={cv} color="#475569" showIcons />
            </div>
          </div>
          {sections.photo && cv.personal.photoDataUrl && (
            <img
              src={cv.personal.photoDataUrl}
              alt={cv.personal.fullName}
              referrerPolicy="no-referrer"
              className="w-[26mm] h-[26mm] rounded-full object-cover shrink-0 border border-slate-200"
            />
          )}
        </header>

        {sections.summary && cv.personal.summary && (
          <section className="cv-avoid-break">
            <p
              className={`${d.bodyText} text-slate-700 leading-[1.6] max-w-[165mm]`}
              style={{ fontSize: d.bodySize }}
            >
              {cv.personal.summary}
            </p>
          </section>
        )}

        <div className="grid grid-cols-[1.55fr_0.75fr] gap-8">
          <div className={d.sectionGap}>
            {sections.experience && cv.experiences.length > 0 && (
              <section className="cv-section-block">
                {headingEl(labels.experience)}
                <div className={d.itemGap}>
                  {cv.experiences.map((exp) => (
                    <div key={exp.id} className="cv-avoid-break">
                      <h3 className="text-[10.2pt] font-bold text-slate-900">
                        {exp.role}
                      </h3>
                      <div className="flex items-baseline justify-between gap-2 text-[8.5pt] text-slate-500 mt-0.5">
                        <span className="font-medium text-slate-700">
                          {[exp.company, exp.location]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {formatDateRange(
                            exp.startDate,
                            exp.endDate,
                            exp.current
                          )}
                        </span>
                      </div>
                      {exp.highlights.some((h) => h.trim()) && (
                        <ul
                          className={`mt-1.5 space-y-1 list-disc pl-4 ${d.bodyText} text-slate-700`}
                          style={{ fontSize: d.bodySize }}
                        >
                          {exp.highlights
                            .filter((h) => h.trim())
                            .map((h, i) => (
                              <li key={i}>{h}</li>
                            ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.projects && cv.projects.length > 0 && (
              <section className="cv-section-block">
                {headingEl(labels.projects)}
                <div className="space-y-2.5">
                  {cv.projects.map((p) => (
                    <div key={p.id} className="cv-avoid-break">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="text-[9.5pt] font-bold text-slate-900">
                          {p.name}
                        </h3>
                        <span className="text-[8pt] text-slate-500 tabular-nums">
                          {p.date}
                        </span>
                      </div>
                      {p.description && (
                        <p
                          className="text-slate-700 mt-0.5"
                          style={{ fontSize: d.smallSize }}
                        >
                          {p.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            <CustomSectionsList
              sections={cv.customSections || []}
              headingNode={headingEl}
              smallSize={d.smallSize}
            />
          </div>

          <aside className="space-y-5">
            {sections.education && cv.education.length > 0 && (
              <section className="cv-avoid-break">
                {sideHeading(labels.education)}
                <div className="space-y-2.5">
                  {cv.education.map((edu) => (
                    <div key={edu.id}>
                      <p className="text-[9pt] font-bold text-slate-900 leading-snug">
                        {edu.degree}
                      </p>
                      <p className="text-[8.2pt] text-slate-600 mt-0.5">
                        {edu.school}
                      </p>
                      <p className="text-[7.8pt] text-slate-500 tabular-nums mt-0.5">
                        {formatDateRange(edu.startDate, edu.endDate)}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.skills &&
              cv.skillGroups.some((g) => g.items.length > 0) && (
                <section className="cv-avoid-break">
                  {sideHeading(labels.skills)}
                  <SkillsBlock cv={cv} accent={accent} smallSize={d.smallSize} />
                </section>
              )}

            {sections.certifications && cv.certifications.length > 0 && (
              <section className="cv-avoid-break">
                {sideHeading(labels.certifications)}
                <div className="space-y-1.5">
                  {cv.certifications.map((c) => (
                    <div key={c.id}>
                      <p className="text-[8.2pt] font-semibold text-slate-900 leading-snug">
                        {c.name}
                      </p>
                      <p className="text-[7.6pt] text-slate-500">
                        {[c.issuer, c.year].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.languages && cv.languages.length > 0 && (
              <section className="cv-avoid-break">
                {sideHeading(labels.languages)}
                <div className="space-y-1 text-[8.2pt]">
                  {cv.languages.map((l) => (
                    <div key={l.id} className="flex justify-between gap-2">
                      <span className="font-medium text-slate-900">
                        {l.name}
                      </span>
                      <span className="text-slate-500">{l.level}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {sections.hobbies && cv.hobbies && cv.hobbies.length > 0 && (
              <section className="cv-avoid-break">
                {sideHeading(labels.hobbies)}
                <p
                  className="text-slate-600 leading-relaxed"
                  style={{ fontSize: d.smallSize }}
                >
                  {cv.hobbies.join(" · ")}
                </p>
              </section>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. VERGE — ATS-First Single Column Technical Resume                        */
/* -------------------------------------------------------------------------- */
function VergeTemplate({ cv }: { cv: CVDocument }) {
  const accent = cv.design.accentHex || "#0F766E";
  const font =
    FONT_PRESETS.find((f) => f.id === cv.design.fontPreset) || FONT_PRESETS[2];
  const d = useDensityMetrics(cv.design.density, cv.design.fontSizeScale);
  const labels = getLabels(cv);
  const { sections } = cv.design;
  const order = getOrderedKeys(cv);

  const headingEl = (title: string) => (
    <h2
      className="cv-section-heading text-[8.5pt] font-bold uppercase tracking-[0.09em] border-b border-slate-200 pb-1 mb-2"
      style={{ color: accent }}
    >
      {title}
    </h2>
  );

  return (
    <div
      className={`a4-sheet ${d.padX} ${d.padY} ${d.sectionGap} text-slate-900`}
      style={{ fontFamily: font.bodyFamily }}
    >
      <header className="pb-3.5 border-b-2 border-slate-900">
        <div className="flex items-baseline justify-between gap-4 flex-wrap">
          <h1
            className="text-[22pt] font-bold tracking-tight text-slate-900 leading-none"
            style={{ fontFamily: font.headingFamily }}
          >
            {cv.personal.fullName || "Your Name"}
          </h1>
          {cv.personal.jobTitle && (
            <span
              className="text-[10pt] font-semibold"
              style={{ color: accent }}
            >
              {cv.personal.jobTitle}
            </span>
          )}
        </div>
        <div className="mt-2.5">
          <ContactRow cv={cv} color="#334155" showIcons={false} />
        </div>
      </header>

      {order.map((key) => {
        if (key === "summary" && sections.summary && cv.personal.summary) {
          return (
            <section key={key} className="cv-avoid-break">
              <h2
                className="cv-section-heading text-[8.5pt] font-bold uppercase tracking-[0.09em] mb-1.5"
                style={{ color: accent }}
              >
                {labels.summary}
              </h2>
              <p
                className={`${d.bodyText} text-slate-700`}
                style={{ fontSize: d.bodySize }}
              >
                {cv.personal.summary}
              </p>
            </section>
          );
        }
        if (
          key === "skills" &&
          sections.skills &&
          cv.skillGroups.some((g) => g.items.length > 0)
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.skills)}
              <SkillsBlock cv={cv} accent={accent} smallSize={d.smallSize} />
            </section>
          );
        }
        if (
          key === "experience" &&
          sections.experience &&
          cv.experiences.length > 0
        ) {
          return (
            <section key={key} className="cv-section-block">
              {headingEl(labels.experience)}
              <div className={d.itemGap}>
                {cv.experiences.map((exp) => (
                  <div key={exp.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[9.8pt] font-bold text-slate-900">
                        {exp.role}
                        {exp.company ? (
                          <span className="font-medium text-slate-700">
                            {" "}
                            — {exp.company}
                          </span>
                        ) : null}
                      </p>
                      <span className="text-[8pt] text-slate-600 font-mono tabular-nums shrink-0">
                        {formatDateRange(
                          exp.startDate,
                          exp.endDate,
                          exp.current
                        )}
                      </span>
                    </div>
                    {exp.location && (
                      <p className="text-[7.9pt] text-slate-500">
                        {exp.location}
                      </p>
                    )}
                    {exp.highlights.some((h) => h.trim()) && (
                      <ul
                        className={`mt-1 space-y-1 list-disc pl-4 ${d.bodyText} text-slate-700`}
                        style={{ fontSize: d.bodySize }}
                      >
                        {exp.highlights
                          .filter((h) => h.trim())
                          .map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (key === "projects" && sections.projects && cv.projects.length > 0) {
          return (
            <section key={key} className="cv-section-block">
              {headingEl(labels.projects)}
              <div className="space-y-2">
                {cv.projects.map((p) => (
                  <div key={p.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[9.3pt] font-bold text-slate-900">
                        {p.name}
                        {p.role ? (
                          <span className="font-normal text-slate-600">
                            {" "}
                            | {p.role}
                          </span>
                        ) : null}
                      </p>
                      <span className="text-[7.9pt] text-slate-500 font-mono tabular-nums">
                        {p.date}
                      </span>
                    </div>
                    {p.description && (
                      <p
                        className="text-slate-700 mt-0.5"
                        style={{ fontSize: d.smallSize }}
                      >
                        {p.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (
          key === "education" &&
          sections.education &&
          cv.education.length > 0
        ) {
          return (
            <section key={key} className="cv-section-block">
              {headingEl(labels.education)}
              <div className="space-y-2">
                {cv.education.map((edu) => (
                  <div key={edu.id} className="cv-avoid-break">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-[9.4pt] font-bold text-slate-900">
                        {edu.degree} —{" "}
                        <span className="font-medium text-slate-700">
                          {edu.school}
                        </span>
                      </p>
                      <span className="text-[8pt] text-slate-600 font-mono tabular-nums shrink-0">
                        {formatDateRange(edu.startDate, edu.endDate)}
                      </span>
                    </div>
                    {edu.details && (
                      <p
                        className="text-slate-600"
                        style={{ fontSize: d.smallSize }}
                      >
                        {edu.details}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        }
        if (
          key === "certifications" &&
          sections.certifications &&
          cv.certifications.length > 0
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.certifications)}
              {cv.certifications.map((c) => (
                <p
                  key={c.id}
                  className="text-slate-700"
                  style={{ fontSize: d.smallSize }}
                >
                  <span className="font-semibold text-slate-900">{c.name}</span>{" "}
                  — {c.issuer} {c.year ? `(${c.year})` : ""}
                </p>
              ))}
            </section>
          );
        }
        if (
          key === "languages" &&
          sections.languages &&
          cv.languages.length > 0
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.languages)}
              <p
                className="text-slate-700"
                style={{ fontSize: d.smallSize }}
              >
                {cv.languages.map((l) => `${l.name} (${l.level})`).join(" · ")}
              </p>
            </section>
          );
        }
        if (
          key === "hobbies" &&
          sections.hobbies &&
          cv.hobbies &&
          cv.hobbies.length > 0
        ) {
          return (
            <section key={key} className="cv-avoid-break">
              {headingEl(labels.hobbies)}
              <p
                className="text-slate-700"
                style={{ fontSize: d.smallSize }}
              >
                {cv.hobbies.join(" · ")}
              </p>
            </section>
          );
        }
        return null;
      })}

      <CustomSectionsList
        sections={cv.customSections || []}
        headingNode={headingEl}
        smallSize={d.smallSize}
      />
    </div>
  );
}

export function CVDocumentRenderer({
  cv,
  className = "",
}: CVDocumentRendererProps) {
  const renderTemplate = () => {
    switch (cv.design.templateId) {
      case "meridian":
        return <MeridianTemplate cv={cv} />;
      case "geneva":
        return <GenevaTemplate cv={cv} />;
      case "zurich":
        return <ZurichTemplate cv={cv} />;
      case "atelier":
        return <AtelierTemplate cv={cv} />;
      case "verge":
        return <VergeTemplate cv={cv} />;
      case "cobalt":
      default:
        return <CobaltTemplate cv={cv} />;
    }
  };

  return <div className={className}>{renderTemplate()}</div>;
}
