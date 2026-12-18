import React from 'react';
import { useParams, useNavigate } from '@tanstack/react-router';
import apiService from '../../api/service';
import { SkillLevel } from '../../types/skill';
import LanguageStatsChart from '../../components/LanguageStatsChart';
import './styles.css';

function levelToString(level: number): string {
  switch (level) {
    case SkillLevel.Basic:
      return 'Basic';
    case SkillLevel.Novice:
      return 'Novice';
    case SkillLevel.Intermediate:
      return 'Intermediate';
    case SkillLevel.Advanced:
      return 'Advanced';
    case SkillLevel.Expert:
      return 'Expert';
    default:
      return 'Unknown';
  }
}

function getLevelClass(level: number): string {
  const classes = [
    'level-basic',
    'level-novice',
    'level-intermediate',
    'level-advanced',
    'level-expert',
  ];
  return classes[level] || 'level-basic';
}

const SkillDetail: React.FC = () => {
  const { skillId } = useParams({ from: '/skill/$skillId' });
  const navigate = useNavigate();
  const skill = apiService.getSkillSync(skillId);

  const handleBackClick = () => {
    navigate({ to: '/skills' });
  };

  if (!skill) {
    return (
      <div className="skill-detail-container">
        <div className="skill-detail-back-row">
          <button
            type="button"
            onClick={handleBackClick}
            className="skill-back-btn"
          >
            ← Back to Skills
          </button>
        </div>
        <div className="skill-alert-warning">Skill not found</div>
      </div>
    );
  }

  return (
    <div className="skill-detail-container">
      <div className="skill-detail-back-row">
        <button
          type="button"
          onClick={handleBackClick}
          className="skill-back-btn"
        >
          ← Back to Skills
        </button>
      </div>

      <article className="skill-detail-card">
        <div className="skill-detail-header">
          <h1 className="skill-detail-title">{skill.name}</h1>
          <span className={`skill-level-chip ${getLevelClass(skill.skillLevel)}`}>
            {levelToString(skill.skillLevel)}
          </span>
        </div>

        <p className="skill-detail-description">{skill.description}</p>
      </article>

      {skill.canTrackInGitHub && (
        <LanguageStatsChart
          languageName={skill.name}
          gitHubAlias={skill.gitHubAlias}
        />
      )}
    </div>
  );
};

export default SkillDetail;
