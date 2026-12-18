import { Link } from '@tanstack/react-router';
import { mockProjects } from '../../api/mockData';

const featured = ['proj4', 'proj3'];

export default function Projects() {
  return (
    <section className="sub">
      <h1>Projects</h1>
      {featured.map(id => {
        const project = mockProjects.find(p => p.id === id)!;
        return (
          <article key={id}>
            <h2>{project.name}</h2>
            <p>{project.longDescription}</p>
            <div className="links">
              <a href={project.githubUrl}>{project.name} on GitHub</a>
              <Link to="/project/$projectId" params={{ projectId: id }}>
                Project details
              </Link>
            </div>
          </article>
        );
      })}
      <details className="archive">
        <summary>More projects</summary>
        <ul>
          {mockProjects
            .filter(project => !featured.includes(project.id))
            .map(project => (
              <li key={project.id}>
                <Link
                  to="/project/$projectId"
                  params={{ projectId: project.id }}
                >
                  {project.name}
                </Link>
              </li>
            ))}
        </ul>
      </details>
    </section>
  );
}
