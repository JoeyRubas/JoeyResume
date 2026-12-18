import './styles.css';

export default function Landing() {
  return (
    <>
      <header className="hero">
        <div className="identity">
          <h1>Joey Rubas</h1>
          <div className="links">
            <a href="mailto:joeymrubas@gmail.com">Email</a>
            <a href="https://github.com/JoeyRubas">GitHub</a>
            <a href="https://www.linkedin.com/in/joeymrubas/">LinkedIn</a>
          </div>
        </div>
        <div>
          <p className="title">
            Systems Engineer
            <br /> at Cloudflare
          </p>
          <p className="focus">
            I specialize in system design and performance optimization.
          </p>
        </div>
      </header>

      <section aria-labelledby="work">
        <h2 id="work">Selected work</h2>
        <div className="index">
          <details open>
            <summary>
              <strong>MIT-TAB</strong>
              <span>Caching under peak load</span>
            </summary>
            <div className="detail">
              Debaters check pairings all at once. I added CDN and application
              caching, cutting page-load latency by <mark>95%</mark> at peak
              traffic.
              <br />
              <a href="https://github.com/MIT-Tab/mit-tab">
                View MIT-TAB on GitHub
              </a>
            </div>
          </details>
          <details>
            <summary>
              <strong>Cloudflare</strong>
              <span>Reducing deployment traffic</span>
            </summary>
            <div className="detail">
              I redesigned how a configuration service checks for changes. Daily
              calls to the deployment orchestrator fell from 7 million to about
              300,000, and response volume dropped by <mark>99.9%</mark>.
            </div>
          </details>
          <details>
            <summary>
              <strong>APDA Standings</strong>
              <span>Moving national rankings from Django to Rust</span>
            </summary>
            <div className="detail">
              I ported the standings service to Rust. In benchmarks using
              PostgreSQL and Memcached, it handled <mark>20×</mark> as many
              requests per second with 83% less peak memory.
              <br />
              <a href="https://github.com/MIT-Tab/black-rod">
                View APDA Standings on GitHub
              </a>
            </div>
          </details>
          <details>
            <summary>
              <strong>CarMax</strong>
              <span>Making retries safe across services</span>
            </summary>
            <div className="detail">
              A service can send the same request twice if the first response
              never arrives. I designed request tracking across the assessment
              platform so a retry wouldn’t cause the same work to run twice.
            </div>
          </details>
        </div>
      </section>
      <div className="education">
        <b>University of Virginia, 2025</b>
        <span>B.A. Computer Science &amp; B.A. Mathematics</span>
      </div>
    </>
  );
}
