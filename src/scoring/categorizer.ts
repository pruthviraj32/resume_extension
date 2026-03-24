import type { KeywordCategory } from '../types';
import { CATEGORY_WEIGHTS } from '../types';
import { normalizeText, basicStem } from '../utils/text';
import type { ExtractedKeyword, CategorizedExtractedKeyword } from './types';

const TECHNICAL_SKILLS = new Set([
  'python', 'java', 'javascript', 'typescript', 'c', 'c++', 'c#',
  'go', 'golang', 'rust', 'ruby', 'php', 'swift', 'kotlin', 'scala',
  'perl', 'r', 'matlab', 'julia', 'haskell', 'lua', 'dart', 'elixir',
  'html', 'css', 'sass', 'scss', 'less', 'sql', 'nosql', 'graphql',
  'react', 'angular', 'vue', 'svelte', 'nextjs', 'nuxt', 'gatsby',
  'node', 'nodejs', 'express', 'fastapi', 'flask', 'django', 'spring',
  'rails', 'laravel', 'asp.net', '.net', 'dotnet',
  'tensorflow', 'pytorch', 'keras', 'scikit-learn', 'pandas', 'numpy',
  'opencv', 'spark', 'hadoop', 'kafka', 'rabbitmq', 'redis', 'elasticsearch',
  'machine learning', 'deep learning', 'nlp', 'computer vision',
  'data science', 'data engineering', 'data analysis', 'data modeling',
  'artificial intelligence', 'neural network', 'reinforcement learning',
  'algorithm', 'data structures', 'design patterns', 'oop',
  'object oriented', 'functional programming', 'reactive programming',
  'microservices', 'monolith', 'serverless', 'event driven',
  'rest', 'restful', 'grpc', 'soap', 'websocket', 'api',
  'multithreading', 'concurrency', 'parallelism', 'asynchronous',
  'encryption', 'authentication', 'authorization', 'oauth', 'jwt',
  'security', 'penetration testing', 'vulnerability',
  'devops', 'ci/cd', 'cicd', 'continuous integration', 'continuous deployment',
  'infrastructure as code', 'site reliability', 'sre',
  'agile', 'scrum', 'kanban', 'waterfall', 'sdlc',
  'tdd', 'bdd', 'unit testing', 'integration testing', 'e2e testing',
  'automation', 'scripting', 'bash', 'shell', 'powershell',
  'linux', 'unix', 'windows', 'macos',
  'networking', 'tcp/ip', 'dns', 'http', 'https', 'ssl', 'tls',
  'verilog', 'vhdl', 'fpga', 'asic', 'rtl',
  'embedded', 'embedded systems', 'rtos', 'firmware',
  'pcb', 'pcb design', 'pcb layout', 'pcb bring up', 'pcb debugging',
  'circuit design', 'analog', 'digital', 'mixed signal',
  'schematic', 'schematic capture', 'signal integrity', 'power integrity',
  'emi', 'emc', 'emi/emc', 'emi emc', 'thermal management',
  'soldering', 'oscilloscope', 'multimeter', 'logic analyzer',
  'power supply', 'voltage regulator', 'dc/dc', 'ldo',
  'i2c', 'spi', 'uart', 'can', 'jtag', 'usb', 'pcie', 'ethernet',
  'bluetooth', 'wifi', 'zigbee', 'lora', 'cellular', '5g', 'lte',
  'arm', 'risc-v', 'x86', 'mips',
  'design for manufacturing', 'dfm', 'design for test', 'dft',
  'bill of materials', 'bom',
  'mechanical design', 'cad', '3d modeling', 'simulation',
  'system architecture', 'system design', 'software architecture',
  'database design', 'api design', 'schema design',
  'responsive design', 'accessibility', 'a11y', 'i18n',
  'seo', 'performance optimization', 'caching', 'cdn',
  'debugging', 'profiling', 'troubleshooting', 'root cause analysis',
  'full stack', 'front end', 'back end', 'frontend', 'backend', 'fullstack',
]);

const TOOLS_PLATFORMS = new Set([
  'aws', 'azure', 'gcp', 'google cloud', 'amazon web services',
  'ec2', 's3', 'lambda', 'cloudformation', 'cloudwatch',
  'docker', 'kubernetes', 'k8s', 'helm', 'istio', 'terraform',
  'ansible', 'puppet', 'chef', 'vagrant', 'packer',
  'jenkins', 'github actions', 'gitlab ci', 'circleci', 'travis ci',
  'argocd', 'spinnaker', 'bamboo', 'teamcity',
  'git', 'github', 'gitlab', 'bitbucket', 'svn', 'mercurial',
  'jira', 'confluence', 'asana', 'trello', 'monday',
  'slack', 'teams', 'zoom',
  'postgresql', 'mysql', 'mariadb', 'oracle', 'sql server', 'sqlite',
  'mongodb', 'cassandra', 'dynamodb', 'couchdb', 'neo4j',
  'redis', 'memcached', 'elasticsearch', 'solr', 'kibana', 'grafana',
  'prometheus', 'datadog', 'splunk', 'new relic', 'nagios',
  'vscode', 'visual studio', 'intellij', 'eclipse', 'xcode',
  'vim', 'neovim', 'emacs', 'sublime',
  'postman', 'swagger', 'openapi',
  'figma', 'sketch', 'adobe xd', 'invision',
  'webpack', 'rollup', 'vite', 'esbuild', 'parcel', 'babel',
  'npm', 'yarn', 'pnpm', 'pip', 'maven', 'gradle', 'cargo', 'nuget',
  'nginx', 'apache', 'caddy', 'haproxy',
  'tableau', 'power bi', 'looker', 'metabase',
  'snowflake', 'databricks', 'airflow', 'dbt',
  'salesforce', 'hubspot', 'zendesk', 'servicenow',
  'altium', 'altium designer', 'eagle', 'kicad', 'orcad', 'cadence',
  'mentor graphics', 'pads', 'allegro', 'siemens eda',
  'solidworks', 'autocad', 'fusion 360', 'catia', 'creo',
  'ansys', 'comsol', 'ltspice', 'spice', 'hspice',
  'labview', 'matlab', 'simulink', 'mathematica',
  'quartus', 'vivado', 'modelsim',
  'stm32', 'arduino', 'raspberry pi', 'esp32', 'nordic', 'nrf',
  'iar', 'keil', 'gcc', 'gdb',
  'sap', 'erp', 'crm', 'plm',
  'sharepoint', 'onedrive', 'google workspace',
  'linux', 'ubuntu', 'centos', 'debian', 'redhat', 'fedora',
  'windows server', 'active directory',
  'vmware', 'virtualbox', 'hyper-v', 'proxmox',
  'openshift', 'rancher', 'ecs', 'eks', 'aks', 'gke',
  'vercel', 'netlify', 'heroku', 'digitalocean', 'linode',
]);

const CERTIFICATIONS_EDUCATION = new Set([
  'bachelor', 'bachelors', "bachelor's", 'master', 'masters', "master's",
  'phd', 'doctorate', 'mba', 'associate',
  'bs', 'ms', 'ba', 'ma', 'bsc', 'msc',
  'computer science', 'electrical engineering', 'mechanical engineering',
  'software engineering', 'information technology', 'information systems',
  'data science', 'mathematics', 'statistics', 'physics',
  'aws certified', 'aws solutions architect', 'aws developer',
  'azure certified', 'google certified', 'gcp certified',
  'pmp', 'prince2', 'itil', 'six sigma', 'lean',
  'cissp', 'cism', 'cisa', 'comptia', 'security+', 'network+',
  'ccna', 'ccnp', 'ccie',
  'cka', 'ckad', 'cks',
  'scrum master', 'csm', 'psm', 'safe',
  'professional engineer', 'pe license', 'eit', 'fe exam',
  'ipc certified', 'ipc-a-610', 'ipc-j-std',
  'certification', 'certified', 'license', 'licensed', 'accredited',
  'clearance', 'security clearance', 'top secret', 'ts/sci',
  'degree', 'diploma', 'graduate', 'postgraduate', 'undergraduate',
]);

const EXPERIENCE_PATTERNS = [
  /(\d+)\+?\s*years?/i,
  /(\d+)\s*-\s*(\d+)\s*years?/i,
  /senior/i, /junior/i, /mid[- ]?level/i, /staff/i, /principal/i,
  /lead/i, /architect/i, /director/i, /manager/i, /vp/i,
  /hands[- ]?on/i, /production/i, /enterprise/i, /large[- ]?scale/i,
  /startup/i, /greenfield/i, /brownfield/i, /legacy/i,
  /cross[- ]?functional/i, /global/i, /distributed/i,
  /mentoring/i, /coaching/i, /training/i,
  /customer[- ]?facing/i, /stakeholder/i, /executive/i,
];

const SOFT_SKILLS = new Set([
  'leadership', 'communication', 'teamwork', 'collaboration',
  'problem solving', 'critical thinking', 'analytical',
  'creativity', 'innovation', 'adaptability', 'flexibility',
  'time management', 'organization', 'planning', 'prioritization',
  'attention to detail', 'detail oriented', 'self motivated',
  'initiative', 'proactive', 'ownership', 'accountability',
  'mentoring', 'coaching', 'interpersonal', 'empathy',
  'presentation', 'written communication', 'verbal communication',
  'negotiation', 'conflict resolution', 'decision making',
  'strategic thinking', 'business acumen', 'customer focus',
  'results oriented', 'goal oriented', 'fast paced',
  'multitasking', 'independent', 'self starter', 'team player',
]);

function matchesSet(keyword: string, dictionary: Set<string>): boolean {
  const normalized = normalizeText(keyword);
  if (dictionary.has(normalized)) return true;

  const stemmed = basicStem(normalized);
  for (const entry of dictionary) {
    if (basicStem(entry) === stemmed) return true;
  }
  return false;
}

function matchesExperiencePattern(keyword: string): boolean {
  return EXPERIENCE_PATTERNS.some((pattern) => pattern.test(keyword));
}

export function categorizeKeyword(keyword: string): { category: KeywordCategory; weight: number } {
  if (matchesSet(keyword, TECHNICAL_SKILLS)) {
    return { category: 'technical', weight: CATEGORY_WEIGHTS.technical };
  }
  if (matchesSet(keyword, TOOLS_PLATFORMS)) {
    return { category: 'tools', weight: CATEGORY_WEIGHTS.tools };
  }
  if (matchesSet(keyword, CERTIFICATIONS_EDUCATION)) {
    return { category: 'certification', weight: CATEGORY_WEIGHTS.certification };
  }
  if (matchesExperiencePattern(keyword)) {
    return { category: 'experience', weight: CATEGORY_WEIGHTS.experience };
  }
  if (matchesSet(keyword, SOFT_SKILLS)) {
    return { category: 'soft', weight: CATEGORY_WEIGHTS.soft };
  }
  return { category: 'uncategorized', weight: CATEGORY_WEIGHTS.uncategorized };
}

export function categorizeKeywords(
  keywords: ExtractedKeyword[],
): CategorizedExtractedKeyword[] {
  return keywords.map((kw) => {
    const { category, weight } = categorizeKeyword(kw.keyword);
    return { ...kw, category, weight };
  });
}
