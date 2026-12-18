import { Link, useParams } from '@tanstack/react-router';
import apiService from '../../api/service';

export default function ProjectDetail() {
  const { projectId } = useParams({ from: '/project/$projectId' });
  const project = apiService.getProjectSync(projectId);

  return (
    <article className="sub">
      <Link className="back" to="/projects">
        All projects
      </Link>
      {!project ? (
        <h1>Project not found</h1>
      ) : (
        <>
          <h1>{project.name}</h1>
          <p>{project.longDescription}</p>
          <div className="links">
            {project.githubUrl && <a href={project.githubUrl}>GitHub</a>}
            {project.liveUrl && <a href={project.liveUrl}>Visit site</a>}
          </div>
          <dl>
            <div>
              <dt>Role</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>Technologies</dt>
              <dd>{project.skillsUsed.join(', ')}</dd>
            </div>
            <div>
              <dt>Features</dt>
              <dd>{project.keyFeatures.join(' · ')}</dd>
            </div>
            <div>
              <dt>Challenges</dt>
              <dd>{project.challengesFaced.join(' · ')}</dd>
            </div>
          </dl>
        </>
      )}
    </article>
  );
}
