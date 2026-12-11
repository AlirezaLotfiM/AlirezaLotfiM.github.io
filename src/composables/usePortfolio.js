import { ref } from "vue";
import {
  profileData,
  flagshipProjects,
  allProjects,
  engineeringPrinciples,
  workExperiences,
  skillDomains,
  skillsJsonList,
  educationList,
  certificationsList,
} from "../data/portfolioData.js";

const userGithub = ref(profileData.githubUser);
const profile = ref(profileData);
const projects = ref(allProjects);
const flagship = ref(flagshipProjects);
const principles = ref(engineeringPrinciples);
const workExperience = ref(workExperiences);
const mySkills = ref(skillsJsonList);
const domains = ref(skillDomains);
const education = ref(educationList);
const certifications = ref(certificationsList);
const resumeUrl = ref(profileData.resumeUrl);

export const toPersianDigits = (num) => {
  if (num === null || num === undefined) return "";
  const id = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  return String(num).replace(/[0-9]/g, (w) => id[+w]);
};

export function usePortfolio() {
  return {
    userGithub,
    profile,
    projects,
    flagshipProjects: flagship,
    engineeringPrinciples: principles,
    workExperience,
    mySkills,
    skillDomains: domains,
    educationList: education,
    certificationsList: certifications,
    resumeUrl,
    toPersianDigits,
  };
}
