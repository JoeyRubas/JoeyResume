import { Link, useParams } from '@tanstack/react-router';
import apiService from '../../api/service';
import LanguageStatsChart from '../../components/LanguageStatsChart';
import './styles.css';

export default function SkillDetail() {
  const { skillId } = useParams({ from: '/skill/$skillId' });
  const skill = apiService.getSkillSync(skillId);

  return (
    <article className="sub">
      <Link className="back" to="/skills">
        All skills
      </Link>
      <h1>{skill?.name ?? 'Skill not found'}</h1>
      {skill && <p>{skill.description}</p>}
      {skill?.canTrackInGitHub && (
        <LanguageStatsChart
          languageName={skill.name}
          gitHubAlias={skill.gitHubAlias}
        />
      )}
    </article>
  );
}
