import React from 'react';
import { Link } from '@tanstack/react-router';
import './styles.css';
import GitHubContributionsCalendar from '../../components/GitHubContributionsCalendar';

const About: React.FC = () => {
  return (
    <main className="about-page">
      <section className="about-hero">
        <div className="hero-left">
          <div className="brand-row">
            <picture>
              <source srcSet="/carmax2.avif" type="image/avif" />
              <source srcSet="/carmax2.webp" type="image/webp" />
              <img
                src="/carmax2.jpg"
                alt="CarMax logo"
                className="brand-logo"
                width={80}
                height={80}
                decoding="async"
              />
            </picture>
            <h1 className="hero-name">Joey Rubas</h1>
          </div>

          <h2 className="hero-title">Building Reliable, Scalable Web Apps</h2>
          <p className="hero-subhead">Software Engineer I — CarMax</p>

          <p className="hero-body">
            Full-stack developer focused on clean architecture, real-world
            reliability, and shipping product fast. UVA grad in CS + Math.
            Currently growing enterprise skills, one release at a time.
          </p>

          <div className="cta-row">
            <Link className="btn primary" to="/resume">
              View Resume
            </Link>
            <a className="btn ghost" href="https://www.linkedin.com/in/joeymrubas/">
              Contact
            </a>
          </div>

          <div className="social-row">
            <a
              href="https://github.com/JoeyRubas"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Github"
            >
              <img
                src="/github.svg"
                alt="GitHub"
                className="social-icon"
                width={36}
                height={36}
                decoding="async"
              />
            </a>
            <a
              href="https://www.linkedin.com/in/joeymrubas/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
            >
              <picture>
                <source srcSet="/linkedin.avif" type="image/avif" />
                <source srcSet="/linkedin.webp" type="image/webp" />
                <img
                  src="/linkedin.png"
                  alt=""
                  className="social-icon"
                  width={36}
                  height={36}
                  decoding="async"
                />
              </picture>
            </a>
          </div>
        </div>
        <div className="hero-right">
          <div className="photo-wrap">
            <picture>
              <source srcSet="/college-graduate.avif" type="image/avif" />
              <source srcSet="/college-graduate.webp" type="image/webp" />
              <img
                src="/college-graduate.png"
                alt="Joey portrait"
                className="hero-photo"
                width={350}
                height={350}
                fetchPriority="high"
                decoding="async"
              />
            </picture>
          </div>
        </div>
      </section>
      <section className="gh-calender">
        <GitHubContributionsCalendar />
      </section>
      <section className="quick-facts">
        <div className="fact">
          <span className="fact-kicker">Core</span>
          <span className="fact-text">
            Python • Django • DotNET • TypeScript
          </span>
        </div>
        <div className="fact">
          <span className="fact-kicker">Cloud</span>
          <span className="fact-text">Azure • AWS • CI/CD</span>
        </div>
        <div className="fact">
          <span className="fact-kicker">Focus</span>
          <span className="fact-text">
            Reliability • Performance • Developer UX
          </span>
        </div>
      </section>
    </main>
  );
};

export default About;
