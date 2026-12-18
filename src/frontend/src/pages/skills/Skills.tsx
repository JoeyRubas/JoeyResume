import { Link } from '@tanstack/react-router';
import { mockSkills } from '../../api/mockData';

const skills = [
  [
    'System design',
    'Configuration delivery, distributed services, safe retries and automated recovery',
  ],
  [
    'Performance',
    'Database indexing, query batching, CDN and application caching, parallel graph traversal',
  ],
  ['Languages', 'Go, Rust, Python, SQL, C#, TypeScript and Java'],
  [
    'Data and storage',
    'PostgreSQL, MySQL, Redis, Memcached, Elasticsearch, Cloudflare R2 and Google Cloud Storage',
  ],
  [
    'Infrastructure',
    'Temporal, Kubernetes, Terraform, Docker, AWS, Azure and Azure Data Factory',
  ],
  [
    'Observability',
    'Prometheus, Grafana, Kibana, Sentry, distributed tracing and synthetic monitoring',
  ],
];

export default function Skills() {
  return (
    <section className="sub">
      <h1>Skills</h1>
      <dl>
        {skills.map(([name, description]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{description}</dd>
          </div>
        ))}
      </dl>
      <details className="archive">
        <summary>More technologies</summary>
        <ul>
          {mockSkills.map(skill => (
            <li key={skill.id}>
              <Link to="/skill/$skillId" params={{ skillId: skill.id }}>
                {skill.name}
              </Link>
            </li>
          ))}
        </ul>
      </details>
    </section>
  );
}
