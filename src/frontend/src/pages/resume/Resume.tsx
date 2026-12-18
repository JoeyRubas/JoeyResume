import { useEffect, useState } from 'react';
import './styles.css';

const pdf = import.meta.env.DEV
  ? '/resume/resume-dev.pdf'
  : '/resume/JoeyResume.pdf';

export default function Resume() {
  const [showPdf, setShowPdf] = useState(false);

  useEffect(() => {
    if (!navigator.pdfViewerEnabled) return;
    const desktop = window.matchMedia('(min-width: 761px)');
    const update = () => setShowPdf(desktop.matches);
    update();
    desktop.addEventListener('change', update);
    return () => desktop.removeEventListener('change', update);
  }, []);

  return (
    <section className="sub resume">
      <header>
        <h1>Resume</h1>
        <div className="links">
          <a href={pdf} target="_blank" rel="noreferrer">
            Open PDF
          </a>
          <a href={pdf} download="Joseph-Rubas.pdf">
            Download PDF
          </a>
        </div>
      </header>
      {showPdf ? (
        <object
          type="application/pdf"
          data={pdf + '#view=FitH'}
          aria-label="Joseph Rubas, one-page resume"
        >
          <ResumeSummary />
        </object>
      ) : (
        <ResumeSummary />
      )}
    </section>
  );
}

function ResumeSummary() {
  return (
    <>
      <h2>Experience</h2>
      <dl>
        <div>
          <dt>Cloudflare</dt>
          <dd>
            <strong>Systems Engineer, Deploy at Scale</strong>
            May 2026 – Present
            <br />I maintain a configuration delivery service and work on
            deployment performance and reliability.
          </dd>
        </div>
        <div>
          <dt>CarMax</dt>
          <dd>
            <strong>Software Engineer I</strong>
            July 2025 – May 2026
            <br />I built a pricebook analysis dashboard that helped drive
            approximately $2 million in revenue.
          </dd>
        </div>
        <div>
          <dt>CarMax</dt>
          <dd>
            <strong>Software Engineering Intern</strong>
            Summers 2023 and 2024
            <br />I automated payroll checks and built a .NET simulator for loan
            routing.
          </dd>
        </div>
        <div>
          <dt>SchooLinks</dt>
          <dd>
            <strong>Software Engineering Intern</strong>
            Summer 2020
            <br />I improved college search and automated Common App imports.
          </dd>
        </div>
      </dl>
      <h2>Open source</h2>
      <p>
        Lead maintainer of{' '}
        <a href="https://github.com/MIT-Tab/mit-tab">MIT-TAB</a> and{' '}
        <a href="https://github.com/MIT-Tab/black-rod">APDA Standings</a>.
      </p>
      <h2>University of Virginia, 2025</h2>
      <p>B.A. in Computer Science and B.A. in Mathematics. Echols Scholar.</p>
    </>
  );
}
