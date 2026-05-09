// In-memory store for demo purposes (SQLite alternative for serverless)
// FREE: No external database needed

import { Candidate, Job, MatchResult, ExtractedCVData } from './types';

// Mock Mongolian CV data for demonstration
const mockCandidates: Candidate[] = [
  {
    id: '1',
    fileName: 'bat-erdene_cv.pdf',
    rawText: 'Б.Бат-Эрдэнэ - Программ хангамжийн инженер...',
    extractedData: {
      personalInfo: {
        name: 'Б.Бат-Эрдэнэ',
        email: 'baterdene@email.mn',
        phone: '+976 9911 2233',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/baterdene'
      },
      summary: 'Програм хангамжийн чиглэлээр 5 жилийн туршлагатай. React, Node.js, Python технологиудад мэргэшсэн. Өндөр ачаалалтай системүүд хөгжүүлсэн туршлагатай.',
      education: [
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Компьютерийн ухаан',
          startYear: 2015,
          endYear: 2019,
          gpa: '3.8'
        }
      ],
      experience: [
        {
          company: 'Mobicom Corporation',
          position: 'Ахлах программист',
          startDate: '2021-06',
          endDate: 'Present',
          duration: '3 жил',
          description: 'Мобайл аппликейшн хөгжүүлэлт, API дизайн',
          achievements: ['Хэрэглэгчийн тоог 50%-аар нэмэгдүүлсэн', 'Системийн хурдыг 2 дахин сайжруулсан'],
          technologies: ['React Native', 'Node.js', 'PostgreSQL', 'AWS']
        },
        {
          company: 'Ard Credit',
          position: 'Программист',
          startDate: '2019-07',
          endDate: '2021-05',
          duration: '2 жил',
          description: 'Банкны систем хөгжүүлэлт',
          achievements: ['Онлайн зээлийн систем бүтээсэн'],
          technologies: ['Java', 'Spring Boot', 'Oracle']
        }
      ],
      skills: {
        technical: [
          { name: 'JavaScript', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'React', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'Python', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'Node.js', proficiency: 'advanced', yearsOfExperience: 4 }
        ],
        soft: ['Манлайлал', 'Багаар ажиллах', 'Асуудал шийдвэрлэх'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C1' }
        ],
        tools: ['Git', 'Docker', 'AWS', 'Jira']
      },
      certifications: [
        { name: 'AWS Solutions Architect', issuer: 'Amazon', year: 2022 }
      ],
      totalYearsExperience: 5
    },
    status: 'shortlisted',
    createdAt: '2024-01-15T10:30:00Z'
  },
  {
    id: '2',
    fileName: 'anujin_resume.pdf',
    rawText: 'Г.Анужин - UI/UX дизайнер...',
    extractedData: {
      personalInfo: {
        name: 'Г.Анужин',
        email: 'anujin.design@gmail.com',
        phone: '+976 8899 1122',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/anujin'
      },
      summary: 'Бүтээлч UI/UX дизайнер. Figma, Adobe Creative Suite-д мэргэшсэн. Хэрэглэгчийн туршлагыг сайжруулахад чиглэсэн дизайн хийдэг.',
      education: [
        {
          institution: 'ШУТИС',
          degree: 'Бакалавр',
          field: 'График дизайн',
          startYear: 2016,
          endYear: 2020,
          gpa: '3.6'
        }
      ],
      experience: [
        {
          company: 'Gogo.mn',
          position: 'Ахлах дизайнер',
          startDate: '2022-01',
          endDate: 'Present',
          duration: '2 жил',
          description: 'UI/UX дизайн, брэнд дизайн',
          achievements: ['Шинэ дизайн системийг хэрэгжүүлсэн', 'Хэрэглэгчийн сэтгэл ханамжийг 40%-аар нэмэгдүүлсэн'],
          technologies: ['Figma', 'Adobe XD', 'Photoshop', 'Illustrator']
        },
        {
          company: 'Creative Agency',
          position: 'UI дизайнер',
          startDate: '2020-06',
          endDate: '2021-12',
          duration: '1.5 жил',
          description: 'Вэбсайт, мобайл апп дизайн',
          achievements: ['20+ төслийн дизайн хийсэн'],
          technologies: ['Sketch', 'InVision']
        }
      ],
      skills: {
        technical: [
          { name: 'Figma', proficiency: 'expert', yearsOfExperience: 4 },
          { name: 'Adobe XD', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'Photoshop', proficiency: 'expert', yearsOfExperience: 5 }
        ],
        soft: ['Бүтээлч сэтгэлгээ', 'Харилцааны ур чадвар', 'Дэлгэрэнгүй анхаарал'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'B2' }
        ],
        tools: ['Figma', 'Adobe Creative Suite', 'Miro', 'Notion']
      },
      certifications: [
        { name: 'Google UX Design Certificate', issuer: 'Google', year: 2021 }
      ],
      totalYearsExperience: 4
    },
    status: 'reviewed',
    createdAt: '2024-01-14T09:15:00Z'
  },
  {
    id: '3',
    fileName: 'munkhbat_cv.docx',
    rawText: 'Д.Мөнхбат - Data Scientist...',
    extractedData: {
      personalInfo: {
        name: 'Д.Мөнхбат',
        email: 'munkhbat.data@email.mn',
        phone: '+976 9988 7766',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/munkhbat'
      },
      summary: 'Өгөгдлийн шинжлэх ухааны мэргэжилтэн. Machine Learning, Deep Learning чиглэлээр 4 жилийн туршлагатай. Python, TensorFlow технологиудад мэргэшсэн.',
      education: [
        {
          institution: 'МУИС',
          degree: 'Магистр',
          field: 'Өгөгдлийн шинжлэх ухаан',
          startYear: 2018,
          endYear: 2020,
          gpa: '3.9'
        },
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Математик',
          startYear: 2014,
          endYear: 2018,
          gpa: '3.7'
        }
      ],
      experience: [
        {
          company: 'Unitel',
          position: 'Data Scientist',
          startDate: '2020-08',
          endDate: 'Present',
          duration: '3.5 жил',
          description: 'Хэрэглэгчийн зан үйлийн шинжилгээ, таамаглалын загварчлал',
          achievements: ['Churn prediction загварыг 85% нарийвчлалтай хөгжүүлсэн', 'Хэрэглэгч олж авах зардлыг 30%-аар бууруулсан'],
          technologies: ['Python', 'TensorFlow', 'PyTorch', 'SQL', 'Spark']
        }
      ],
      skills: {
        technical: [
          { name: 'Python', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'Machine Learning', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'TensorFlow', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'SQL', proficiency: 'advanced', yearsOfExperience: 4 }
        ],
        soft: ['Аналитик сэтгэлгээ', 'Судалгааны ур чадвар', 'Илтгэх чадвар'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C1' },
          { name: 'Орос', level: 'B1' }
        ],
        tools: ['Jupyter', 'Git', 'AWS SageMaker', 'Tableau']
      },
      certifications: [
        { name: 'TensorFlow Developer Certificate', issuer: 'Google', year: 2021 },
        { name: 'AWS Machine Learning Specialty', issuer: 'Amazon', year: 2022 }
      ],
      totalYearsExperience: 4
    },
    status: 'shortlisted',
    createdAt: '2024-01-13T14:45:00Z'
  },
  {
    id: '4',
    fileName: 'saraa_cv.pdf',
    rawText: 'Н.Сараа - Project Manager...',
    extractedData: {
      personalInfo: {
        name: 'Н.Сараа',
        email: 'saraa.pm@email.mn',
        phone: '+976 9955 4433',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/saraa'
      },
      summary: 'Төслийн менежер. Agile, Scrum арга зүйд мэргэшсэн. IT болон санхүүгийн салбарт 6 жилийн туршлагатай.',
      education: [
        {
          institution: 'СЭЗИС',
          degree: 'MBA',
          field: 'Бизнесийн удирдлага',
          startYear: 2019,
          endYear: 2021,
          gpa: '3.8'
        },
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Менежмент',
          startYear: 2013,
          endYear: 2017,
          gpa: '3.5'
        }
      ],
      experience: [
        {
          company: 'Khan Bank',
          position: 'Ахлах төслийн менежер',
          startDate: '2021-03',
          endDate: 'Present',
          duration: '3 жил',
          description: 'Дижитал банкны төслүүдийг удирдах',
          achievements: ['$2M төсөвтэй төслийг амжилттай хэрэгжүүлсэн', 'Багийн бүтээмжийг 25%-аар нэмэгдүүлсэн'],
          technologies: ['Jira', 'Confluence', 'MS Project']
        },
        {
          company: 'TDB Bank',
          position: 'Төслийн менежер',
          startDate: '2017-07',
          endDate: '2021-02',
          duration: '3.5 жил',
          description: 'IT төслүүдийг удирдах, баг удирдах',
          achievements: ['15+ төсөл амжилттай хэрэгжүүлсэн'],
          technologies: ['Agile', 'Scrum', 'Kanban']
        }
      ],
      skills: {
        technical: [
          { name: 'Jira', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'Agile/Scrum', proficiency: 'expert', yearsOfExperience: 6 },
          { name: 'MS Project', proficiency: 'advanced', yearsOfExperience: 4 }
        ],
        soft: ['Манлайлал', 'Харилцаа', 'Зохион байгуулалт', 'Шийдвэр гаргах'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C1' }
        ],
        tools: ['Jira', 'Confluence', 'Slack', 'Notion', 'Miro']
      },
      certifications: [
        { name: 'PMP', issuer: 'PMI', year: 2020 },
        { name: 'Certified Scrum Master', issuer: 'Scrum Alliance', year: 2019 }
      ],
      totalYearsExperience: 6
    },
    status: 'reviewed',
    createdAt: '2024-01-12T11:20:00Z'
  },
  {
    id: '5',
    fileName: 'temuulen_resume.pdf',
    rawText: 'Ц.Тэмүүлэн - DevOps Engineer...',
    extractedData: {
      personalInfo: {
        name: 'Ц.Тэмүүлэн',
        email: 'temuulen.devops@email.mn',
        phone: '+976 8877 6655',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/temuulen'
      },
      summary: 'DevOps инженер. Cloud infrastructure, CI/CD чиглэлээр 4 жилийн туршлагатай. AWS, Kubernetes технологиудад мэргэшсэн.',
      education: [
        {
          institution: 'ШУТИС',
          degree: 'Бакалавр',
          field: 'Мэдээллийн технологи',
          startYear: 2016,
          endYear: 2020,
          gpa: '3.6'
        }
      ],
      experience: [
        {
          company: 'Mobicom Corporation',
          position: 'DevOps Engineer',
          startDate: '2020-09',
          endDate: 'Present',
          duration: '3.5 жил',
          description: 'Cloud infrastructure удирдлага, CI/CD pipeline хөгжүүлэлт',
          achievements: ['Deployment хугацааг 70%-аар багасгасан', '99.9% uptime хангасан'],
          technologies: ['AWS', 'Kubernetes', 'Docker', 'Terraform', 'Jenkins']
        }
      ],
      skills: {
        technical: [
          { name: 'AWS', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'Kubernetes', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'Docker', proficiency: 'expert', yearsOfExperience: 4 },
          { name: 'Terraform', proficiency: 'advanced', yearsOfExperience: 3 }
        ],
        soft: ['Асуудал шийдвэрлэх', 'Автоматжуулалт', 'Хамтын ажиллагаа'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'B2' }
        ],
        tools: ['Jenkins', 'GitLab CI', 'Prometheus', 'Grafana', 'Ansible']
      },
      certifications: [
        { name: 'AWS DevOps Engineer Professional', issuer: 'Amazon', year: 2022 },
        { name: 'CKA - Certified Kubernetes Administrator', issuer: 'CNCF', year: 2021 }
      ],
      totalYearsExperience: 4
    },
    status: 'new',
    createdAt: '2024-01-11T16:00:00Z'
  },
  {
    id: '6',
    fileName: 'oyuntuya_cv.pdf',
    rawText: 'Б.Оюунтуяа - Frontend Developer...',
    extractedData: {
      personalInfo: {
        name: 'Б.Оюунтуяа',
        email: 'oyuntuya.dev@email.mn',
        phone: '+976 9922 3344',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/oyuntuya'
      },
      summary: 'Frontend хөгжүүлэгч. React, Vue.js framework-уудад мэргэшсэн. Responsive, accessible вэбсайт хөгжүүлэлтэнд чиглэсэн.',
      education: [
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Компьютерийн ухаан',
          startYear: 2017,
          endYear: 2021,
          gpa: '3.7'
        }
      ],
      experience: [
        {
          company: 'iTools LLC',
          position: 'Frontend Developer',
          startDate: '2021-07',
          endDate: 'Present',
          duration: '2.5 жил',
          description: 'React ашиглан вэб аппликейшн хөгжүүлэлт',
          achievements: ['10+ төсөл амжилттай хүргэсэн', 'Lighthouse оноог 95+ хүргэсэн'],
          technologies: ['React', 'TypeScript', 'Next.js', 'Tailwind CSS']
        }
      ],
      skills: {
        technical: [
          { name: 'React', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'TypeScript', proficiency: 'advanced', yearsOfExperience: 2 },
          { name: 'Next.js', proficiency: 'intermediate', yearsOfExperience: 2 },
          { name: 'CSS/Tailwind', proficiency: 'expert', yearsOfExperience: 3 }
        ],
        soft: ['Бүтээлч сэтгэлгээ', 'Дэлгэрэнгүй анхаарал', 'Суралцах хүсэл'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'B2' }
        ],
        tools: ['VS Code', 'Git', 'Figma', 'Chrome DevTools']
      },
      certifications: [
        { name: 'Meta Front-End Developer', issuer: 'Meta', year: 2022 }
      ],
      totalYearsExperience: 3
    },
    status: 'new',
    createdAt: '2024-01-10T08:30:00Z'
  },
  {
    id: '7',
    fileName: 'bold_cv.pdf',
    rawText: 'Э.Болд - Backend Developer...',
    extractedData: {
      personalInfo: {
        name: 'Э.Болд',
        email: 'bold.backend@email.mn',
        phone: '+976 8811 2233',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/bold'
      },
      summary: 'Backend хөгжүүлэгч. Node.js, Python, Go хэлнүүдэд мэргэшсэн. Microservices архитектур, API дизайн чиглэлээр туршлагатай.',
      education: [
        {
          institution: 'ШУТИС',
          degree: 'Бакалавр',
          field: 'Програм хангамж',
          startYear: 2015,
          endYear: 2019,
          gpa: '3.5'
        }
      ],
      experience: [
        {
          company: 'Unitel',
          position: 'Senior Backend Developer',
          startDate: '2022-01',
          endDate: 'Present',
          duration: '2 жил',
          description: 'Microservices хөгжүүлэлт, API дизайн',
          achievements: ['API хурдыг 3 дахин сайжруулсан', 'Шинэ payment gateway бүтээсэн'],
          technologies: ['Node.js', 'Go', 'PostgreSQL', 'Redis', 'Kafka']
        },
        {
          company: 'Skytel',
          position: 'Backend Developer',
          startDate: '2019-06',
          endDate: '2021-12',
          duration: '2.5 жил',
          description: 'REST API хөгжүүлэлт',
          achievements: ['Billing системийг шинэчилсэн'],
          technologies: ['Python', 'Django', 'MySQL']
        }
      ],
      skills: {
        technical: [
          { name: 'Node.js', proficiency: 'expert', yearsOfExperience: 4 },
          { name: 'Python', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'Go', proficiency: 'intermediate', yearsOfExperience: 2 },
          { name: 'PostgreSQL', proficiency: 'advanced', yearsOfExperience: 4 }
        ],
        soft: ['Системчилсэн сэтгэлгээ', 'Асуудал шийдвэрлэх', 'Баг ажиллагаа'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'B2' }
        ],
        tools: ['Git', 'Docker', 'Postman', 'DataGrip']
      },
      certifications: [],
      totalYearsExperience: 5
    },
    status: 'reviewed',
    createdAt: '2024-01-09T13:15:00Z'
  },
  {
    id: '8',
    fileName: 'enkhjin_resume.pdf',
    rawText: 'О.Энхжин - Marketing Manager...',
    extractedData: {
      personalInfo: {
        name: 'О.Энхжин',
        email: 'enkhjin.mkt@email.mn',
        phone: '+976 9944 5566',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/enkhjin'
      },
      summary: 'Маркетингийн менежер. Digital marketing, brand management чиглэлээр 5 жилийн туршлагатай. Социал медиа стратеги, контент маркетингт мэргэшсэн.',
      education: [
        {
          institution: 'СЭЗИС',
          degree: 'Бакалавр',
          field: 'Маркетинг',
          startYear: 2014,
          endYear: 2018,
          gpa: '3.6'
        }
      ],
      experience: [
        {
          company: 'Nomin Holdings',
          position: 'Marketing Manager',
          startDate: '2021-05',
          endDate: 'Present',
          duration: '2.5 жил',
          description: 'Маркетингийн стратеги, брэнд удирдлага',
          achievements: ['Борлуулалтыг 35%-аар нэмэгдүүлсэн', 'Social media followers-ийг 2 дахин өсгөсөн'],
          technologies: ['Google Analytics', 'Facebook Ads', 'HubSpot']
        },
        {
          company: 'E-Mart',
          position: 'Digital Marketing Specialist',
          startDate: '2018-07',
          endDate: '2021-04',
          duration: '3 жил',
          description: 'Digital marketing campaign удирдлага',
          achievements: ['ROI-г 150%-аар сайжруулсан'],
          technologies: ['Google Ads', 'SEO', 'Email Marketing']
        }
      ],
      skills: {
        technical: [
          { name: 'Google Analytics', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'Facebook/Meta Ads', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'SEO/SEM', proficiency: 'advanced', yearsOfExperience: 4 }
        ],
        soft: ['Бүтээлч сэтгэлгээ', 'Стратегийн сэтгэлгээ', 'Харилцааны чадвар'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C1' }
        ],
        tools: ['HubSpot', 'Hootsuite', 'Canva', 'Google Analytics']
      },
      certifications: [
        { name: 'Google Analytics Certification', issuer: 'Google', year: 2020 },
        { name: 'HubSpot Inbound Marketing', issuer: 'HubSpot', year: 2021 }
      ],
      totalYearsExperience: 5
    },
    status: 'shortlisted',
    createdAt: '2024-01-08T10:00:00Z'
  },
  {
    id: '9',
    fileName: 'ganbold_cv.pdf',
    rawText: 'М.Ганболд - Full Stack Developer...',
    extractedData: {
      personalInfo: {
        name: 'М.Ганболд',
        email: 'ganbold.fullstack@email.mn',
        phone: '+976 8866 7788',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/ganbold'
      },
      summary: 'Full Stack хөгжүүлэгч. MERN stack-д мэргэшсэн. Startups болон enterprise түвшний төслүүдэд ажилласан туршлагатай.',
      education: [
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Програм хангамж',
          startYear: 2016,
          endYear: 2020,
          gpa: '3.8'
        }
      ],
      experience: [
        {
          company: 'Startup.mn',
          position: 'Full Stack Developer',
          startDate: '2020-08',
          endDate: 'Present',
          duration: '3.5 жил',
          description: 'End-to-end аппликейшн хөгжүүлэлт',
          achievements: ['5 startup-ийн MVP бүтээсэн', 'E-commerce платформ хөгжүүлсэн'],
          technologies: ['React', 'Node.js', 'MongoDB', 'AWS']
        }
      ],
      skills: {
        technical: [
          { name: 'React', proficiency: 'expert', yearsOfExperience: 4 },
          { name: 'Node.js', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'MongoDB', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'TypeScript', proficiency: 'advanced', yearsOfExperience: 2 }
        ],
        soft: ['Бие даасан ажиллагаа', 'Хурдан суралцах', 'Startup сэтгэлгээ'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'B2' }
        ],
        tools: ['Git', 'VS Code', 'Postman', 'MongoDB Compass']
      },
      certifications: [
        { name: 'MongoDB Developer', issuer: 'MongoDB', year: 2021 }
      ],
      totalYearsExperience: 4
    },
    status: 'new',
    createdAt: '2024-01-07T15:30:00Z'
  },
  {
    id: '10',
    fileName: 'tuya_resume.pdf',
    rawText: 'Д.Туяа - HR Manager...',
    extractedData: {
      personalInfo: {
        name: 'Д.Туяа',
        email: 'tuya.hr@email.mn',
        phone: '+976 9933 2211',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/tuya'
      },
      summary: 'Хүний нөөцийн менежер. Recruitment, talent management чиглэлээр 7 жилийн туршлагатай. HR analytics, employee engagement-д мэргэшсэн.',
      education: [
        {
          institution: 'МУИС',
          degree: 'Магистр',
          field: 'Хүний нөөцийн менежмент',
          startYear: 2017,
          endYear: 2019,
          gpa: '3.9'
        },
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Психологи',
          startYear: 2012,
          endYear: 2016,
          gpa: '3.7'
        }
      ],
      experience: [
        {
          company: 'APU Company',
          position: 'HR Manager',
          startDate: '2019-06',
          endDate: 'Present',
          duration: '4.5 жил',
          description: 'HR стратеги, recruitment, talent development',
          achievements: ['Turnover rate-ийг 20%-аар бууруулсан', 'Шинэ onboarding систем бүтээсэн'],
          technologies: ['SAP HR', 'LinkedIn Recruiter', 'BambooHR']
        },
        {
          company: 'Monnis Group',
          position: 'HR Specialist',
          startDate: '2016-07',
          endDate: '2019-05',
          duration: '3 жил',
          description: 'Recruitment, training & development',
          achievements: ['100+ ажилтан амжилттай сонгон шалгаруулсан'],
          technologies: ['MS Office', 'HRIS']
        }
      ],
      skills: {
        technical: [
          { name: 'HR Analytics', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'HRIS Systems', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'Recruitment', proficiency: 'expert', yearsOfExperience: 7 }
        ],
        soft: ['Манлайлал', 'Хэлэлцээний ур чадвар', 'Эмпати', 'Стратегийн сэтгэлгээ'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C1' }
        ],
        tools: ['SAP HR', 'LinkedIn Recruiter', 'BambooHR', 'Workday']
      },
      certifications: [
        { name: 'SHRM-CP', issuer: 'SHRM', year: 2020 },
        { name: 'PHRi', issuer: 'HRCI', year: 2021 }
      ],
      totalYearsExperience: 7
    },
    status: 'shortlisted',
    createdAt: '2024-01-06T09:45:00Z'
  },
  {
    id: '11',
    fileName: 'erdene_cv.pdf',
    rawText: 'Б.Эрдэнэ - Mobile Developer...',
    extractedData: {
      personalInfo: {
        name: 'Б.Эрдэнэ',
        email: 'erdene.mobile@email.mn',
        phone: '+976 8855 4433',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/erdene'
      },
      summary: 'Mobile хөгжүүлэгч. iOS, Android болон cross-platform хөгжүүлэлтэнд 4 жилийн туршлагатай. React Native, Flutter framework-уудад мэргэшсэн.',
      education: [
        {
          institution: 'ШУТИС',
          degree: 'Бакалавр',
          field: 'Програм хангамж',
          startYear: 2016,
          endYear: 2020,
          gpa: '3.6'
        }
      ],
      experience: [
        {
          company: 'Mobicom Corporation',
          position: 'Senior Mobile Developer',
          startDate: '2022-03',
          endDate: 'Present',
          duration: '2 жил',
          description: 'Mobile app хөгжүүлэлт, баг удирдлага',
          achievements: ['MobiPay app-ийг 1M+ download хүргэсэн', 'App Store rating 4.8+ хадгалсан'],
          technologies: ['React Native', 'Swift', 'Kotlin']
        },
        {
          company: 'AND Systems',
          position: 'Mobile Developer',
          startDate: '2020-06',
          endDate: '2022-02',
          duration: '2 жил',
          description: 'iOS, Android app хөгжүүлэлт',
          achievements: ['10+ app хөгжүүлсэн'],
          technologies: ['Flutter', 'Dart', 'Firebase']
        }
      ],
      skills: {
        technical: [
          { name: 'React Native', proficiency: 'expert', yearsOfExperience: 3 },
          { name: 'Flutter', proficiency: 'advanced', yearsOfExperience: 2 },
          { name: 'Swift', proficiency: 'intermediate', yearsOfExperience: 2 },
          { name: 'Kotlin', proficiency: 'intermediate', yearsOfExperience: 2 }
        ],
        soft: ['Бүтээлч сэтгэлгээ', 'Дэлгэрэнгүй анхаарал', 'Хэрэглэгчийн туршлагын мэдлэг'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'B2' }
        ],
        tools: ['Xcode', 'Android Studio', 'Figma', 'Firebase']
      },
      certifications: [
        { name: 'Google Associate Android Developer', issuer: 'Google', year: 2021 }
      ],
      totalYearsExperience: 4
    },
    status: 'reviewed',
    createdAt: '2024-01-05T12:00:00Z'
  },
  {
    id: '12',
    fileName: 'narantuya_cv.pdf',
    rawText: 'Ж.Наранту яа - QA Engineer...',
    extractedData: {
      personalInfo: {
        name: 'Ж.Нарантуяа',
        email: 'narantuya.qa@email.mn',
        phone: '+976 9911 8877',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/narantuya'
      },
      summary: 'QA инженер. Manual болон automation testing чиглэлээр 3 жилийн туршлагатай. Selenium, Cypress automation framework-уудад мэргэшсэн.',
      education: [
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Мэдээллийн систем',
          startYear: 2017,
          endYear: 2021,
          gpa: '3.5'
        }
      ],
      experience: [
        {
          company: 'Unitel',
          position: 'QA Engineer',
          startDate: '2021-08',
          endDate: 'Present',
          duration: '2.5 жил',
          description: 'Test automation, quality assurance',
          achievements: ['Test coverage-ийг 80%-д хүргэсэн', 'Automation framework бүтээсэн'],
          technologies: ['Selenium', 'Cypress', 'Jest', 'Postman']
        }
      ],
      skills: {
        technical: [
          { name: 'Selenium', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'Cypress', proficiency: 'advanced', yearsOfExperience: 2 },
          { name: 'API Testing', proficiency: 'advanced', yearsOfExperience: 2 },
          { name: 'JavaScript', proficiency: 'intermediate', yearsOfExperience: 2 }
        ],
        soft: ['Дэлгэрэнгүй анхаарал', 'Аналитик сэтгэлгээ', 'Асуудал олох чадвар'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'B1' }
        ],
        tools: ['Jira', 'TestRail', 'Postman', 'Git']
      },
      certifications: [
        { name: 'ISTQB Foundation Level', issuer: 'ISTQB', year: 2022 }
      ],
      totalYearsExperience: 3
    },
    status: 'new',
    createdAt: '2024-01-04T14:30:00Z'
  },
  {
    id: '13',
    fileName: 'altangerel_cv.pdf',
    rawText: 'С.Алтангэрэл - Cybersecurity Analyst...',
    extractedData: {
      personalInfo: {
        name: 'С.Алтангэрэл',
        email: 'altangerel.sec@email.mn',
        phone: '+976 8822 9911',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/altangerel'
      },
      summary: 'Кибер аюулгүй байдлын шинжээч. Network security, penetration testing чиглэлээр 5 жилийн туршлагатай. SOC operations, incident response-д мэргэшсэн.',
      education: [
        {
          institution: 'ШУТИС',
          degree: 'Магистр',
          field: 'Кибер аюулгүй байдал',
          startYear: 2018,
          endYear: 2020,
          gpa: '3.8'
        },
        {
          institution: 'ШУТИС',
          degree: 'Бакалавр',
          field: 'Сүлжээний технологи',
          startYear: 2014,
          endYear: 2018,
          gpa: '3.6'
        }
      ],
      experience: [
        {
          company: 'Golomt Bank',
          position: 'Senior Security Analyst',
          startDate: '2020-06',
          endDate: 'Present',
          duration: '3.5 жил',
          description: 'Аюулгүй байдлын хяналт, incident response',
          achievements: ['SOC команд бүтээсэн', 'Security incident-ийг 60%-аар бууруулсан'],
          technologies: ['SIEM', 'Splunk', 'CrowdStrike', 'Nessus']
        }
      ],
      skills: {
        technical: [
          { name: 'Network Security', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'Penetration Testing', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'SIEM', proficiency: 'advanced', yearsOfExperience: 3 },
          { name: 'Incident Response', proficiency: 'expert', yearsOfExperience: 4 }
        ],
        soft: ['Аналитик сэтгэлгээ', 'Асуудал шийдвэрлэх', 'Шуурхай хариу үйлдэл'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C1' }
        ],
        tools: ['Splunk', 'Nessus', 'Burp Suite', 'Wireshark', 'Metasploit']
      },
      certifications: [
        { name: 'CISSP', issuer: 'ISC2', year: 2022 },
        { name: 'CEH', issuer: 'EC-Council', year: 2020 },
        { name: 'CompTIA Security+', issuer: 'CompTIA', year: 2019 }
      ],
      totalYearsExperience: 5
    },
    status: 'shortlisted',
    createdAt: '2024-01-03T11:15:00Z'
  },
  {
    id: '14',
    fileName: 'byambadorj_cv.pdf',
    rawText: 'Л.Бямбадорж - Cloud Architect...',
    extractedData: {
      personalInfo: {
        name: 'Л.Бямбадорж',
        email: 'byambadorj.cloud@email.mn',
        phone: '+976 9977 8866',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/byambadorj'
      },
      summary: 'Cloud архитект. AWS, Azure, GCP бүх гурван үүлэн платформд мэргэшсэн. Enterprise-түвшний cloud шилжилт, архитектурын зөвлөх.',
      education: [
        {
          institution: 'МУИС',
          degree: 'Магистр',
          field: 'Компьютерийн ухаан',
          startYear: 2012,
          endYear: 2014,
          gpa: '3.9'
        },
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Компьютерийн ухаан',
          startYear: 2008,
          endYear: 2012,
          gpa: '3.7'
        }
      ],
      experience: [
        {
          company: 'Datacom LLC',
          position: 'Lead Cloud Architect',
          startDate: '2019-01',
          endDate: 'Present',
          duration: '5 жил',
          description: 'Cloud strategy, enterprise architecture',
          achievements: ['$5M+ төсөвтэй cloud migration удирдсан', '10+ enterprise клиентэд зөвлөсөн'],
          technologies: ['AWS', 'Azure', 'GCP', 'Terraform', 'Kubernetes']
        },
        {
          company: 'Mobicom Corporation',
          position: 'Senior Cloud Engineer',
          startDate: '2014-06',
          endDate: '2018-12',
          duration: '4.5 жил',
          description: 'Cloud infrastructure хөгжүүлэлт',
          achievements: ['Private cloud platform бүтээсэн'],
          technologies: ['OpenStack', 'VMware', 'Linux']
        }
      ],
      skills: {
        technical: [
          { name: 'AWS', proficiency: 'expert', yearsOfExperience: 8 },
          { name: 'Azure', proficiency: 'expert', yearsOfExperience: 6 },
          { name: 'GCP', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'Kubernetes', proficiency: 'expert', yearsOfExperience: 5 }
        ],
        soft: ['Архитектурын сэтгэлгээ', 'Зөвлөх чадвар', 'Манлайлал', 'Харилцаа'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C2' }
        ],
        tools: ['Terraform', 'CloudFormation', 'Ansible', 'Jenkins', 'ArgoCD']
      },
      certifications: [
        { name: 'AWS Solutions Architect Professional', issuer: 'Amazon', year: 2020 },
        { name: 'Azure Solutions Architect Expert', issuer: 'Microsoft', year: 2021 },
        { name: 'GCP Professional Cloud Architect', issuer: 'Google', year: 2022 }
      ],
      totalYearsExperience: 10
    },
    status: 'shortlisted',
    createdAt: '2024-01-02T09:00:00Z'
  },
  {
    id: '15',
    fileName: 'zolzaya_cv.pdf',
    rawText: 'П.Золзаяа - Product Manager...',
    extractedData: {
      personalInfo: {
        name: 'П.Золзаяа',
        email: 'zolzaya.pm@email.mn',
        phone: '+976 8833 2211',
        location: 'Улаанбаатар, Монгол',
        linkedin: 'linkedin.com/in/zolzaya'
      },
      summary: 'Product менежер. B2B, B2C бүтээгдэхүүн хөгжүүлэлтэд 5 жилийн туршлагатай. Agile product development, user research-д мэргэшсэн.',
      education: [
        {
          institution: 'СЭЗИС',
          degree: 'MBA',
          field: 'Бизнесийн удирдлага',
          startYear: 2018,
          endYear: 2020,
          gpa: '3.8'
        },
        {
          institution: 'МУИС',
          degree: 'Бакалавр',
          field: 'Эдийн засаг',
          startYear: 2013,
          endYear: 2017,
          gpa: '3.6'
        }
      ],
      experience: [
        {
          company: 'Monpay',
          position: 'Senior Product Manager',
          startDate: '2021-01',
          endDate: 'Present',
          duration: '3 жил',
          description: 'Fintech бүтээгдэхүүний стратеги, roadmap',
          achievements: ['MAU-г 500K-д хүргэсэн', 'Шинэ 5 feature launch хийсэн'],
          technologies: ['Jira', 'Figma', 'Amplitude', 'Mixpanel']
        },
        {
          company: 'Most Money',
          position: 'Product Manager',
          startDate: '2019-03',
          endDate: '2020-12',
          duration: '2 жил',
          description: 'Mobile payment app хөгжүүлэлт',
          achievements: ['App-ийн rating-ийг 4.5+-д хүргэсэн'],
          technologies: ['Product Analytics', 'A/B Testing']
        }
      ],
      skills: {
        technical: [
          { name: 'Product Strategy', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'Data Analytics', proficiency: 'advanced', yearsOfExperience: 4 },
          { name: 'Agile/Scrum', proficiency: 'expert', yearsOfExperience: 5 },
          { name: 'User Research', proficiency: 'advanced', yearsOfExperience: 4 }
        ],
        soft: ['Стратегийн сэтгэлгээ', 'Хэрэглэгч төвтэй хандлага', 'Манлайлал', 'Харилцаа'],
        languages: [
          { name: 'Монгол', level: 'Native' },
          { name: 'Англи', level: 'C1' }
        ],
        tools: ['Jira', 'Figma', 'Amplitude', 'Mixpanel', 'Notion']
      },
      certifications: [
        { name: 'Certified Product Manager', issuer: 'Product School', year: 2021 }
      ],
      totalYearsExperience: 5
    },
    status: 'reviewed',
    createdAt: '2024-01-01T16:45:00Z'
  }
];

const mockJobs: Job[] = [
  {
    id: '1',
    title: 'Ахлах Программист (Senior Software Engineer)',
    description: 'Манай компани ахлах программист хайж байна. Full-stack хөгжүүлэлтийн туршлагатай, баг удирдах чадвартай хүнийг урьж байна.',
    requiredSkills: ['JavaScript', 'React', 'Node.js', 'PostgreSQL'],
    preferredSkills: ['TypeScript', 'AWS', 'Docker', 'Kubernetes'],
    minExperience: 4,
    createdAt: '2024-01-10T08:00:00Z'
  },
  {
    id: '2',
    title: 'Data Scientist',
    description: 'Өгөгдлийн шинжээч. Machine Learning загваруудыг хөгжүүлэх, бизнесийн шийдвэр гаргахад туслах.',
    requiredSkills: ['Python', 'Machine Learning', 'SQL', 'Statistics'],
    preferredSkills: ['TensorFlow', 'PyTorch', 'Spark', 'Cloud ML'],
    minExperience: 3,
    createdAt: '2024-01-09T10:00:00Z'
  },
  {
    id: '3',
    title: 'DevOps Engineer',
    description: 'DevOps инженер. CI/CD pipeline бүтээх, cloud infrastructure удирдах.',
    requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'Linux'],
    preferredSkills: ['Terraform', 'Ansible', 'Jenkins', 'GitLab CI'],
    minExperience: 3,
    createdAt: '2024-01-08T12:00:00Z'
  }
];

const mockMatches: MatchResult[] = [
  {
    id: '1',
    candidateId: '1',
    jobId: '1',
    overall: 92,
    breakdown: { skills: 95, experience: 90, education: 88, languages: 95 },
    strengths: ['React, Node.js-д маш сайн мэргэшсэн', 'Ахлах албан тушаалын туршлагатай', 'AWS сертификаттай'],
    gaps: ['Kubernetes туршлага хязгаарлагдмал'],
    reasoning: 'Энэ нэр дэвшигч ахлах программистын албан тушаалд маш сайн тохирч байна. Шаардлагатай бүх ур чадвар, туршлагатай.',
    createdAt: '2024-01-15T11:00:00Z'
  },
  {
    id: '2',
    candidateId: '3',
    jobId: '2',
    overall: 95,
    breakdown: { skills: 98, experience: 92, education: 95, languages: 95 },
    strengths: ['ML/DL-д гүн мэдлэгтэй', 'Магистр зэрэгтэй', 'AWS ML сертификаттай'],
    gaps: ['Spark туршлага хязгаарлагдмал'],
    reasoning: 'Data Scientist албан тушаалд төгс тохирч байна. Бүх шаардлагыг хангаж байна.',
    createdAt: '2024-01-14T14:00:00Z'
  }
];

// Store class for in-memory data management
class Store {
  private candidates: Candidate[] = [...mockCandidates];
  private jobs: Job[] = [...mockJobs];
  private matches: MatchResult[] = [...mockMatches];

  // Candidates
  getAllCandidates(): Candidate[] {
    return this.candidates.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getCandidateById(id: string): Candidate | undefined {
    return this.candidates.find(c => c.id === id);
  }

  addCandidate(candidate: Omit<Candidate, 'id' | 'createdAt' | 'status'>): Candidate {
    const newCandidate: Candidate = {
      ...candidate,
      id: crypto.randomUUID(),
      status: 'new',
      createdAt: new Date().toISOString()
    };
    this.candidates.unshift(newCandidate);
    return newCandidate;
  }

  updateCandidateStatus(id: string, status: Candidate['status']): Candidate | undefined {
    const candidate = this.candidates.find(c => c.id === id);
    if (candidate) {
      candidate.status = status;
    }
    return candidate;
  }

  deleteCandidate(id: string): boolean {
    const index = this.candidates.findIndex(c => c.id === id);
    if (index !== -1) {
      this.candidates.splice(index, 1);
      return true;
    }
    return false;
  }

  // Jobs
  getAllJobs(): Job[] {
    return this.jobs.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  getJobById(id: string): Job | undefined {
    return this.jobs.find(j => j.id === id);
  }

  addJob(job: Omit<Job, 'id' | 'createdAt'>): Job {
    const newJob: Job = {
      ...job,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    this.jobs.unshift(newJob);
    return newJob;
  }

  deleteJob(id: string): boolean {
    const index = this.jobs.findIndex(j => j.id === id);
    if (index !== -1) {
      this.jobs.splice(index, 1);
      return true;
    }
    return false;
  }

  // Matches
  getMatchesForCandidate(candidateId: string): MatchResult[] {
    return this.matches.filter(m => m.candidateId === candidateId);
  }

  getMatchesForJob(jobId: string): MatchResult[] {
    return this.matches.filter(m => m.jobId === jobId);
  }

  addMatch(match: Omit<MatchResult, 'id' | 'createdAt'>): MatchResult {
    const newMatch: MatchResult = {
      ...match,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString()
    };
    this.matches.unshift(newMatch);
    return newMatch;
  }

  // Analytics
  getAnalytics() {
    const totalCandidates = this.candidates.length;
    const statusCounts = {
      new: this.candidates.filter(c => c.status === 'new').length,
      reviewed: this.candidates.filter(c => c.status === 'reviewed').length,
      shortlisted: this.candidates.filter(c => c.status === 'shortlisted').length,
      rejected: this.candidates.filter(c => c.status === 'rejected').length,
    };

    const avgExperience = this.candidates.reduce((sum, c) => 
      sum + c.extractedData.totalYearsExperience, 0) / totalCandidates;

    const skillsFrequency: Record<string, number> = {};
    this.candidates.forEach(c => {
      c.extractedData.skills.technical.forEach(s => {
        skillsFrequency[s.name] = (skillsFrequency[s.name] || 0) + 1;
      });
    });

    const topSkills = Object.entries(skillsFrequency)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([skill, count]) => ({ skill, count }));

    const educationLevels: Record<string, number> = {};
    this.candidates.forEach(c => {
      const highestDegree = c.extractedData.education[0]?.degree || 'Тодорхойгүй';
      educationLevels[highestDegree] = (educationLevels[highestDegree] || 0) + 1;
    });

    return {
      totalCandidates,
      totalJobs: this.jobs.length,
      totalMatches: this.matches.length,
      statusCounts,
      avgExperience: Math.round(avgExperience * 10) / 10,
      topSkills,
      educationLevels,
      avgMatchScore: this.matches.length > 0 
        ? Math.round(this.matches.reduce((sum, m) => sum + m.overall, 0) / this.matches.length)
        : 0
    };
  }
}

export const store = new Store();
