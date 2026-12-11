import React, { useMemo } from 'react';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';
import resumeJson from '@site/src/data/resumeRaw.json';
import styles from './resume.module.css';

const rawResume = resumeJson.markdown;

function renderInlineMarkdown(text) {
  const parts = text.split(/(\*\*.*?\*\*|\*[^*]+?\*|`.*?`|\[.*?\]\(.*?\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={idx}>{part.slice(1, -1)}</code>;
    }
    const linkMatch = part.match(/^\[(.*?)\]\((.*?)\)$/);
    if (linkMatch) {
      return (
        <a key={idx} href={linkMatch[2]} target="_blank" rel="noopener noreferrer">
          {linkMatch[1]}
        </a>
      );
    }
    return part;
  });
}

function parseResumeMarkdown(md) {
  const clean = md.replace(/^---\s*\n[\s\S]*?\n---\s*\n/, '').trim();
  const lines = clean.split('\n');

  let name = 'TED SHIN';
  let contactLine = '';
  const sections = {};
  let currentSection = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line === '---') continue;

    if (line.startsWith('# ') && !line.startsWith('## ')) {
      name = line.slice(2).trim();
      continue;
    }
    if (!currentSection && !line.startsWith('## ')) {
      contactLine = contactLine ? `${contactLine} | ${line}` : line;
      continue;
    }
    if (line.startsWith('## ')) {
      currentSection = line.slice(3).trim();
      sections[currentSection] = [];
      continue;
    }
    if (currentSection) {
      sections[currentSection].push(line);
    }
  }

  // 1. Parse Summary
  const summaryLines = sections['Summary'] || [];
  let headline = '';
  const summaryParagraphs = [];
  for (const l of summaryLines) {
    if (!headline && l.startsWith('**') && l.endsWith('**')) {
      headline = l.slice(2, -2);
    } else {
      summaryParagraphs.push(l);
    }
  }

  // 2. Parse Technical Skills into grouped pill categories
  const skillGroups = [];
  for (const l of sections['Technical Skills'] || []) {
    const stripped = l.replace(/^[-*]\s*/, '');
    const colonIdx = stripped.indexOf(':');
    if (colonIdx > 0) {
      const category = stripped.slice(0, colonIdx).replace(/\*\*/g, '').trim();
      const items = stripped
        .slice(colonIdx + 1)
        .split(/,(?![^()]*\))/)
        .map((s) => s.replace(/\*\*/g, '').trim())
        .filter(Boolean);
      skillGroups.push({ category, items });
    }
  }

  // 3. Helper to parse Experience & Portfolio blocks
  function parseRoleSection(sectionLines) {
    const entries = [];
    let current = null;
    for (const l of sectionLines || []) {
      if (l.startsWith('### ')) {
        if (current) entries.push(current);
        const heading = l.slice(4).trim();
        const [role, company] = heading.split(/\s+[—–-]\s+/);
        current = {
          role: role || heading,
          company: company || '',
          dates: '',
          bullets: [],
        };
      } else if (current) {
        if (!current.dates && /^\*[^*]+\*$/.test(l)) {
          current.dates = l.slice(1, -1);
        } else if (l.startsWith('- ') || l.startsWith('* ')) {
          current.bullets.push(l.slice(2).trim());
        }
      }
    }
    if (current) entries.push(current);
    return entries;
  }

  const experience = parseRoleSection(sections['Experience']);
  const portfolio = parseRoleSection(sections['Personal Documentation Architecture & Portfolio']);

  // 4. Parse Education blocks (grouped by bold university lines)
  const educationBlocks = [];
  let currentEdu = [];
  for (const l of sections['Education'] || []) {
    if (l.startsWith('**') && currentEdu.length > 0) {
      educationBlocks.push(currentEdu);
      currentEdu = [l];
    } else {
      currentEdu.push(l);
    }
  }
  if (currentEdu.length > 0) educationBlocks.push(currentEdu);

  return {
    name,
    contactLine,
    headline,
    summaryParagraphs,
    skillGroups,
    experience,
    portfolio,
    educationBlocks,
  };
}

export default function ResumePage() {
  const pdfUrl = useBaseUrl('/resume/Ted_Shin_Resume.pdf');
  const data = useMemo(() => parseResumeMarkdown(rawResume), []);

  return (
    <Layout
      title="Resume | Ted Shin"
      description="Cleared Senior Technical Writer — Docs-as-Code, REST APIs, and Cloud-Native Platforms"
    >
      <main className={styles.pageWrapper}>
        <div className={styles.topMetaBar}>
          <span>
            Single-sourced from <code>src/data/resume.md</code> &amp; auto-compiled via CI/CD
          </span>
        </div>

        <div className={styles.resumeCard}>
          {/* Executive Header Banner */}
          <header className={styles.headerBanner}>
            <div>
              <h1 className={styles.name}>{data.name}</h1>
              {data.headline && <p className={styles.headline}>{data.headline}</p>}
              <div className={styles.contactRow}>{renderInlineMarkdown(data.contactLine)}</div>
            </div>
            <a className={styles.downloadBtn} href={pdfUrl} download="Ted_Shin_Resume.pdf">
              Download Resume
            </a>
          </header>

          {/* Summary Strip */}
          {data.summaryParagraphs.length > 0 && (
            <section className={styles.summaryBox}>
              {data.summaryParagraphs.map((p, i) => (
                <p key={i}>{renderInlineMarkdown(p)}</p>
              ))}
            </section>
          )}

          {/* Two-Column Body Grid */}
          <div className={styles.twoColumnGrid}>
            {/* Left Main Column: Professional Experience + Featured Architecture Project */}
            <div className={styles.leftColumn}>
              <h2 className={styles.sectionHeading}>
                <span className={styles.dot} /> Professional Experience
              </h2>

              {data.experience.map((job, idx) => (
                <article key={idx} className={styles.jobCard}>
                  <div className={styles.jobHeader}>
                    <div>
                      <h3 className={styles.jobRole}>{job.role}</h3>
                      {job.company && (
                        <div className={styles.jobCompany}>{renderInlineMarkdown(job.company)}</div>
                      )}
                    </div>
                    {job.dates && <span className={styles.dateBadge}>{job.dates}</span>}
                  </div>
                  <ul className={styles.bulletList}>
                    {job.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{renderInlineMarkdown(b)}</li>
                    ))}
                  </ul>
                </article>
              ))}

              {data.portfolio.length > 0 && (
                <>
                  <h2 className={styles.sectionHeading} style={{ marginTop: '1.75rem' }}>
                    <span className={styles.dot} /> Documentation Architecture &amp; Portfolio
                  </h2>
                  {data.portfolio.map((proj, idx) => (
                    <article key={idx} className={styles.jobCard}>
                      <div className={styles.jobHeader}>
                        <div>
                          <h3 className={styles.jobRole}>{proj.role}</h3>
                          {proj.company && (
                            <div className={styles.jobCompany}>
                              {renderInlineMarkdown(proj.company)}
                            </div>
                          )}
                        </div>
                        {proj.dates && <span className={styles.dateBadge}>{proj.dates}</span>}
                      </div>
                      <ul className={styles.bulletList}>
                        {proj.bullets.map((b, bIdx) => (
                          <li key={bIdx}>{renderInlineMarkdown(b)}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </>
              )}
            </div>

            {/* Right Sidebar: Education & Categorized Technical Skills Pills */}
            <aside className={styles.rightColumn}>
              {data.educationBlocks.length > 0 && (
                <section className={styles.sideCard}>
                  <h2 className={styles.sectionHeading}>
                    <span className={styles.dot} /> Education
                  </h2>
                  <ul className={styles.sideList}>
                    {data.educationBlocks.map((block, i) => (
                      <li key={i}>
                        {block.map((line, lIdx) => (
                          <div
                            key={lIdx}
                            style={{ marginBottom: lIdx < block.length - 1 ? '0.25rem' : 0 }}
                          >
                            {renderInlineMarkdown(line)}
                          </div>
                        ))}
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {data.skillGroups.length > 0 && (
                <section className={styles.sideCard}>
                  <h2 className={styles.sectionHeading}>
                    <span className={styles.dot} /> Technical Skills
                  </h2>
                  {data.skillGroups.map((group, gIdx) => (
                    <div key={gIdx} className={styles.skillGroup}>
                      <div className={styles.skillCategory}>{group.category}</div>
                      <div className={styles.pillWrap}>
                        {group.items.map((skill, sIdx) => (
                          <span key={sIdx} className={styles.skillPill}>
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </section>
              )}
            </aside>
          </div>
        </div>
      </main>
    </Layout>
  );
}

