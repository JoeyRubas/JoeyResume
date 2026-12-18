import { Skill } from '../types/skill';
import { Project } from '../types/project';
import { mockApi, mockProjects, mockSkills } from './mockData';

const apiService = {
  getSkillsSync: (): Array<Skill> => mockSkills,
  getSkillSync: (id: string): Skill | undefined =>
    mockSkills.find(s => s.id === id),
  getProjectsSync: (): Array<Project> => mockProjects,
  getProjectSync: (id: string): Project | undefined =>
    mockProjects.find(p => p.id === id),
  getSkills: (): Promise<Array<Skill>> => mockApi.getSkills(),
  getSkill: (id: string): Promise<Skill> => mockApi.getSkill(id),
  getProjects: (): Promise<Array<Project>> => mockApi.getProjects(),
  getProject: (id: string): Promise<Project> => mockApi.getProject(id),
};

export default apiService;
