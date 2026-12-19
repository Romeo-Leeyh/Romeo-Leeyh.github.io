import { travelPlaces, visitedCountryIds } from "./travelData";

export type NodeKind = "domain" | "project" | "publication";
export type DomainId = "dom-graph" | "dom-genai" | "dom-systems";
export type EdgeKind = "implements" | "publishes" | "extends";

export interface ResearchDomain {
  id: DomainId;
  code: string;
  shortTitle: string;
  title: string;
  description: string;
  keywords: string[];
  accent: "primary" | "cyan" | "amber";
}

export interface ProjectItem {
  id: string;
  code: string;
  shortTitle: string;
  title: string;
  period: string;
  role: string;
  description: string;
  tags: string[];
  metrics: string[];
  domainIds: DomainId[];
  relatedProjectIds?: string[];
  image?: string;
}

export interface PublicationItem {
  id: string;
  code: string;
  shortTitle: string;
  authors: string;
  year: string;
  title: string;
  journal: string;
  volume?: string;
  pages?: string;
  link: string;
  type: "journal" | "conference" | "working";
  domainIds: DomainId[];
  projectIds: string[];
  image?: string;
  bibtex: string;
  ieee: string;
}

export interface GraphNode {
  id: string;
  code: string;
  kind: NodeKind;
  label: string;
  subtitle: string;
  summary: string;
  href: string;
  accent: "primary" | "cyan" | "amber";
  metrics?: string[];
  tags?: string[];
  year?: string;
  externalUrl?: string;
  bibtex?: string;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  kind: EdgeKind;
}

export const personalInfo = {
  name: "Yihui Li",
  title: "Ph.D. Candidate in Architecture",
  institution: "Tsinghua University",
  visiting: "Visiting Scholar @ UC Berkeley (CEDR)",
  email: "liyihui23@mails.tsinghua.edu.cn",
  location: "Berkeley, CA / Beijing, China",
  coordinates: "37.87°N · 122.27°W  /  40.00°N · 116.33°E",
  github: "https://github.com/Romeo-Leeyh",
  bio: "Ph.D. Candidate at the School of Architecture, Tsinghua University, currently a Visiting Ph.D. Student Scholar at the University of California, Berkeley (Center for Environmental Design Research, 2026–2027). My research focuses on Graph-Based Modeling of Spatial-Performance Coupling, Gen-AI-Assisted Design Reasoning for Green Buildings, and Digital Modeling and Simulation for Intelligent Building Systems.",
  avatar: "/images/avatar.png",
  resumeUrl: "/resume.pdf",
};

export const education = [
  {
    degree: "Ph.D. in Architecture",
    school: "Tsinghua University",
    year: "2023 – 2028 (expected)",
    details: "Key Laboratory of Eco-planning and Green Building, Ministry of Education. Supervised by Prof. Borong Lin.",
  },
  {
    degree: "Visiting Ph.D. Student Scholar",
    school: "University of California, Berkeley",
    year: "2026 – 2027",
    details: "Center for Environmental Design Research. Supervised by Prof. Ramon Weber.",
  },
  {
    degree: "Bachelor of Architecture",
    school: "Tsinghua University",
    year: "2019 – 2023",
    details: "School of Architecture, Tsinghua University, Beijing, China.",
  },
];

export const researchInterests: ResearchDomain[] = [
  {
    id: "dom-graph",
    code: "D-01",
    shortTitle: "Spatial-Performance Graph",
    title: "Graph-Based Modeling of Spatial-Performance Coupling",
    description:
      "Developing graph representations to capture the complex relationships between spatial configurations and building performance for accurate prediction and interpretable analysis.",
    keywords: ["Convex Graph", "Heterogeneous GNN", "Physical Embedding", "Daylight & Energy"],
    accent: "primary",
  },
  {
    id: "dom-genai",
    code: "D-02",
    shortTitle: "Gen-AI Design Reasoning",
    title: "Gen-AI-Assisted Design Reasoning for Green Buildings",
    description:
      "Leveraging large language models and multi-agent systems to support multimodal reasoning, knowledge integration, and decision-making in sustainable building design.",
    keywords: ["LLM Agents", "Multimodal RAG", "Tool Calling", "Design Decision"],
    accent: "cyan",
  },
  {
    id: "dom-systems",
    code: "D-03",
    shortTitle: "Intelligent Building Systems",
    title: "Digital Modeling & Simulation for Intelligent Building Systems",
    description:
      "Integrating BIM, rapid performance simulation, and equipment-level digitalization to enable real-time feedback, system coordination, and smart building operation.",
    keywords: ["DM-BIM-BEM", "Rapid Simulation", "Microclimate Hardware", "IoT Sensing"],
    accent: "amber",
  },
];

export const projects: ProjectItem[] = [
  {
    id: "proj-tanzhen",
    code: "P-01",
    shortTitle: "Spatial-Performance GNN",
    title: "Graph-Based Modeling of Spatial-Performance Coupling in Complex Buildings",
    period: "2025 – 2027",
    role: 'PhD "Tanzhen Scholar" Program ($30,000 funding, top 15 projects university-wide)',
    description:
      "Developed a graph-based modeling workflow that integrates space, performance, and physical relationships for complex buildings. Enabled performance prediction and design optimization using a heterogeneous GNN with embedded simulation data.",
    tags: ["GNN", "Building Performance", "Python"],
    metrics: ["$30,000 Funding", "Top 15 / Tsinghua", "Heterogeneous GNN"],
    domainIds: ["dom-graph"],
    relatedProjectIds: ["proj-moosas"],
    image: "/images/proj_examplelist.webp",
  },
  {
    id: "proj-moosas",
    code: "P-02",
    shortTitle: "MOOSAS Platform",
    title: "MOOSAS: Multi-Objective Optimization Software for Architectural Simulation",
    period: "2023 – Present",
    role: "Core Developer",
    description:
      "Upgraded SketchUp plugin to convert irregular architectural forms into structured BIM models and IDF files for energy simulation. Proposed a graph-based modeling approach to handle complex geometries like atriums and O-shaped corridors; validated robustness with 800+ models and open-sourced the code. Contributed to two conference papers submitted to Building Simulation 2025 as first and second author.",
    tags: ["SketchUp", "BIM", "Optimization", "Open Source"],
    metrics: ["800+ Validated Models", "3D → BIM → IDF", "Open Source"],
    domainIds: ["dom-graph", "dom-systems"],
    relatedProjectIds: ["proj-tanzhen", "proj-moosasqa"],
    image: "/images/pub_autcon2026.png",
  },
  {
    id: "proj-moosasqa",
    code: "P-03",
    shortTitle: "MoosasQA",
    title: "MoosasQA: LLM-Powered Multimodal Reasoning Framework for Green Building Design",
    period: "2023 – 2024",
    role: "Leader",
    description:
      "Designed a reasoning framework integrating RAG, function-calling, and chain-of-thought methods to enable interactive design support. Integrated the QA tools into MOOSAS platform and developed the full-stack web application. Co-authored a conference paper submitted to ACADIA 2024.",
    tags: ["LLM", "RAG", "Full-stack"],
    metrics: ["RAG + Function Calling", "Full-Stack Web", "ACADIA 2024"],
    domainIds: ["dom-genai"],
    relatedProjectIds: ["proj-moosas"],
    image: "/images/proj_moosasqa.jpg",
  },
  {
    id: "proj-workstation",
    code: "P-04",
    shortTitle: "Microclimate Terminal",
    title: "Convection–Radiation Coupled Workstation Terminal",
    period: "2024 – 2025",
    role: "Lead Designer, Prototype Development & On-site Deployment",
    description:
      "Designed a height-adjustable workstation integrating air ducts, heat exchangers, and radiant panels to create a hybrid microclimate terminal. Programmed lift controller and selected components for stable motion control. Reduced thickness to 10cm and weight by 35% through structural and thermal optimization.",
    tags: ["Hardware", "Control Systems", "Product Design"],
    metrics: ["10cm Thickness", "-35% Weight", "On-site Deployed"],
    domainIds: ["dom-systems"],
  },
  {
    id: "proj-wearable",
    code: "P-05",
    shortTitle: "Wearable Light Sensor",
    title: "Wearable Sensor for Healthy Light Environment Monitoring",
    period: "2024 – 2025",
    role: "Product Design Lead",
    description:
      "Reconfigured PCB layout to address waterproofing and breathability for embedded temperature-humidity sensors. Optimized the casing geometry via topology refinement, reducing volume by over 40% from the initial prototype.",
    tags: ["IoT", "PCB Design", "Wearable", "Product Design"],
    metrics: ["-40% Volume", "Spectral Sensing", "Waterproof PCB"],
    domainIds: ["dom-systems"],
  },
];

export const publications: PublicationItem[] = [
  {
    id: "pub-autcon2026",
    code: "J-01",
    shortTitle: "Convex Graph Encoding (AutCon '26)",
    authors: "LI, Y., XIAO, J., ZHOU, H., LIN, B.",
    year: "2026",
    title: "From Geometry to Graph: Automation of Building Performance Modeling via Convex Graph Encoding",
    journal: "Automation in Construction",
    volume: "183",
    pages: "106815",
    link: "https://doi.org/10.1016/j.autcon.2026.106815",
    type: "journal",
    domainIds: ["dom-graph", "dom-systems"],
    projectIds: ["proj-moosas", "proj-tanzhen"],
    image: "/images/pub_autcon2026.png",
    bibtex: `@article{li2026geometry,
  title={From Geometry to Graph: Automation of Building Performance Modeling via Convex Graph Encoding},
  author={Li, Yihui and Xiao, Jun and Zhou, Hao and Lin, Borong},
  journal={Automation in Construction},
  volume={183},
  pages={106815},
  year={2026},
  doi={10.1016/j.autcon.2026.106815}
}`,
    ieee: `Y. Li, J. Xiao, H. Zhou, and B. Lin, "From Geometry to Graph: Automation of Building Performance Modeling via Convex Graph Encoding," Automation in Construction, vol. 183, p. 106815, 2026.`,
  },
  {
    id: "pub-buildenv2026",
    code: "J-02",
    shortTitle: "Physical Embedding GNN (BuildEnv '26)",
    authors: "YU, Z., LI, Y., XIAO, J., ZHOU, H., LIN, B.",
    year: "2026",
    title: "Physical Embedding on Building Surface Spatial Relationships Shows Better Performance in Graph-Based Daylight Prediction",
    journal: "Building and Environment",
    volume: "290",
    pages: "114141",
    link: "https://doi.org/10.1016/j.buildenv.2025.114141",
    type: "journal",
    domainIds: ["dom-graph"],
    projectIds: ["proj-tanzhen"],
    image: "/images/pub_buildenv2026.png",
    bibtex: `@article{yu2026physical,
  title={Physical embedding on building surface spatial relationships shows better performance in graph-based daylight prediction},
  author={Yu, Zhexuan and Li, Yihui and Xiao, Jun and Zhou, Hao and Lin, Borong},
  journal={Building and Environment},
  volume={290},
  pages={114141},
  year={2026},
  doi={10.1016/j.buildenv.2025.114141}
}`,
    ieee: `Z. Yu, Y. Li, J. Xiao, H. Zhou, and B. Lin, "Physical embedding on building surface spatial relationships shows better performance in graph-based daylight prediction," Building and Environment, vol. 290, pp. 114141, 2026.`,
  },
  {
    id: "pub-aei2026",
    code: "J-03",
    shortTitle: "DM-BIM-BEM Pipeline (AEI '26)",
    authors: "XIAO, J., WANG, Q., LI, Y., YU, Z., ZHOU, H., LIN, B.",
    year: "2026",
    title: "A Fully Automated DM-BIM-BEM Pipeline Enabling Graph-Based Intelligence, Interoperability, and Performance-Driven Early Design",
    journal: "Advanced Engineering Informatics",
    volume: "75",
    pages: "104824",
    link: "https://doi.org/10.1016/j.aei.2026.104824",
    type: "journal",
    domainIds: ["dom-graph", "dom-systems"],
    projectIds: ["proj-moosas"],
    image: "/images/pub_aei2026.webp",
    bibtex: `@article{xiaoFullyAutomatedDMBIMBEM2026a,
  title = {A Fully Automated {{DM-BIM-BEM}} Pipeline Enabling Graph-Based Intelligence, Interoperability, and Performance-Driven Early Design},
  author = {Xiao, Jun and Wang, Qiong and Li, Yihui and Yu, Zhexuan and Zhou, Hao and Lin, Borong},
  year = 2026,
  month = oct,
  journal = {Advanced Engineering Informatics},
  volume = {75},
  pages = {104824},
  issn = {1474-0346},
  doi = {10.1016/j.aei.2026.104824}
}`,
    ieee: `J. Xiao, Q. Wang, Y. Li, Z. Yu, H. Zhou, and B. Lin, "A Fully Automated DM-BIM-BEM Pipeline Enabling Graph-Based Intelligence, Interoperability, and Performance-Driven Early Design," Advanced Engineering Informatics, vol. 75, p. 104824, 2026.`,
  },
  {
    id: "pub-buildsim2025-pecs",
    code: "J-04",
    shortTitle: "Convective-Radiant PECS (BuildSim '25)",
    authors: "WU, Y., LI, S., LI, Y., SUN, H., LIN, B., et al.",
    year: "2025",
    title: "A Novel Convective-Radiant Personalized Environmental Control System for Intermittent Heating Demand",
    journal: "Building Simulation",
    link: "https://doi.org/10.1007/s12273-025-1270-6",
    type: "journal",
    domainIds: ["dom-systems"],
    projectIds: ["proj-workstation"],
    bibtex: `@article{wuNovelConvectiveradiantPersonalized2025,
  title = {A Novel Convective-Radiant Personalized Environmental Control System for Intermittent Heating Demand},
  author = {Wu, Yifan and Li, Shiying and Li, Yihui and Sun, Hongli and Lin, Borong and Liu, Xiaohua and Duan, Mengfan and Zhou, Ziqian},
  year = 2025,
  journal = {Building Simulation},
  volume = {18},
  number = {6},
  pages = {1355--1376},
  doi = {10.1007/s12273-025-1270-6}
}`,
    ieee: `Y. Wu, S. Li, Y. Li, H. Sun, B. Lin, X. Liu, M. Duan, and Z. Zhou, "A Novel Convective-Radiant Personalized Environmental Control System for Intermittent Heating Demand," Building Simulation, vol. 18, no. 6, pp. 1355--1376, 2025.`,
  },
  {
    id: "pub-war2025",
    code: "J-05",
    shortTitle: "Carbon-Neutral Transformation (WAR '25)",
    authors: "LI, Y., GAO, W., LIN, B.",
    year: "2025",
    title: "Exploring the Digital and Intelligent Transformation of Buildings Toward Carbon Neutrality: From Design to Operation",
    journal: "World Architecture Review",
    volume: "40(05)",
    pages: "6–11",
    link: "https://doi.org/10.14080/j.aw.2025.05.007",
    type: "journal",
    domainIds: ["dom-systems", "dom-genai"],
    projectIds: ["proj-moosas"],
    bibtex: `@article{SJJB202505003,
  title = {迈向碳中和的建筑数智化转型探索：从设计到运维},
  author = {李奕辉 and 高雯 and 林波荣},
  year = 2025,
  journal = {世界建筑导报},
  volume = {40},
  number = {05},
  pages = {6--11},
  doi = {10.14080/j.aw.2025.05.007}
}`,
    ieee: `Y. Li, W. Gao, and B. Lin, "Exploring the Digital and Intelligent Transformation of Buildings Toward Carbon Neutrality: From Design to Operation," World Architecture Review, vol. 40, no. 05, pp. 6--11, 2025.`,
  },
  {
    id: "pub-archintel2022",
    code: "J-06",
    shortTitle: "From Type to Network (ArchIntel '22)",
    authors: "LI, Y., GAO, W., LIN, B.",
    year: "2022",
    title: "From Type to Network: A Review of Knowledge Representation Methods in Architectural Intelligence Design",
    journal: "Architectural Intelligence",
    volume: "1(1)",
    pages: "4",
    link: "https://doi.org/10.1007/s44223-022-00006-9",
    type: "journal",
    domainIds: ["dom-graph", "dom-genai"],
    projectIds: ["proj-tanzhen"],
    image: "/images/proj_graph.png",
    bibtex: `@article{liTypeNetworkReview2022,
  title = {From Type to Network: A Review of Knowledge Representation Methods in Architecture Intelligence Design},
  author = {Li, Yihui and Gao, Wen and Lin, Borong},
  year = 2022,
  journal = {Architectural Intelligence},
  volume = {1},
  number = {1},
  pages = {4},
  doi = {10.1007/s44223-022-00006-9}
}`,
    ieee: `Y. Li, W. Gao, and B. Lin, "From Type to Network: A Review of Knowledge Representation Methods in Architecture Intelligence Design," Architectural Intelligence, vol. 1, no. 1, p. 4, 2022.`,
  },
  {
    id: "pub-acadia2024",
    code: "C-01",
    shortTitle: "LLM QA for Green Design (ACADIA '24)",
    authors: "LI, Y., YAN, X., ZHOU, H., LIN, B.",
    year: "2024",
    title: "Question Answering for Decision-making in Green Building Design: A Multimodal Data Reasoning Method Driven by Large Language Models",
    journal: "ACADIA 2024",
    link: "https://doi.org/10.52842/conf.acadia.2024.2.457",
    type: "conference",
    domainIds: ["dom-genai"],
    projectIds: ["proj-moosasqa"],
    image: "/images/proj_moosasqa.jpg",
    bibtex: `@inproceedings{liQuestionAnsweringDecisionmaking2024a,
  title = {Question Answering for Decision-making in Green Building Design: A Multimodal Data Reasoning Method Driven by Large Language Models},
  booktitle = {Proceedings of the 44th Annual Conference for the Association for Computer Aided Design in Architecture},
  author = {Li, Yihui and Yan, Xiaoyue and Zhou, Hao and Lin, Borong},
  year = 2024,
  pages = {457--472},
  doi = {10.52842/conf.acadia.2024.2.457}
}`,
    ieee: `Y. Li, X. Yan, H. Zhou, and B. Lin, "Question Answering for Decision-making in Green Building Design: A Multimodal Data Reasoning Method Driven by Large Language Models," in Proceedings of the 44th Annual Conference for the Association for Computer Aided Design in Architecture, Calgary, Canada, 2024.`,
  },
  {
    id: "pub-bs2025-crossscale",
    code: "C-02",
    shortTitle: "Cross-Scale GNN Encoding (BS '25)",
    authors: "LI, Y., XIAO, J., ZHOU, H., LIN, B.",
    year: "2025",
    title: "A Cross-Scale Normative Encoding Representation Method for 3D Building Models Suitable for Graph Neural Networks",
    journal: "Building Simulation 2025",
    link: "https://doi.org/10.26868/25222708.2025.1305",
    type: "conference",
    domainIds: ["dom-graph"],
    projectIds: ["proj-tanzhen", "proj-moosas"],
    bibtex: `@inproceedings{liCrossScaleNormativeEncoding2025,
  title = {A Cross-Scale Normative Encoding Representation Method for 3D Building Models Suitable for Graph Neural Networks},
  booktitle = {Proceedings of the Building Simulation Conference 2025},
  author = {Li, Yihui and Xiao, Jun and Zhou, Hao and Lin, Borong},
  year = 2025,
  address = {Brisbane, Australia},
  doi = {10.26868/25222708.2025.1305}
}`,
    ieee: `Y. Li, J. Xiao, H. Zhou, and B. Lin, "A Cross-Scale Normative Encoding Representation Method for 3D Building Models Suitable for Graph Neural Networks," in Proceedings of the Building Simulation Conference 2025, Brisbane, Australia, 2025.`,
  },
  {
    id: "pub-bs2025-objidf",
    code: "C-03",
    shortTitle: "3D Geometry to BEM (BS '25)",
    authors: "XIAO, J., LI, Y., ZHOU, H., LIN, B., GAO, W., LU, S.",
    year: "2025",
    title: "A Stable Geometry Transformation Module from 3D Geometry Data to Building Energy Model",
    journal: "Building Simulation 2025",
    link: "https://doi.org/10.26868/25222708.2025.1299",
    type: "conference",
    domainIds: ["dom-systems", "dom-graph"],
    projectIds: ["proj-moosas"],
    bibtex: `@inproceedings{xiaoOBJIDFStable2025,
  title = {OBJ to IDF: A Stable Geometry Transformation Module from 3D Geometry Data to Building Energy Model},
  booktitle = {Proceedings of the Building Simulation Conference 2025},
  author = {Xiao, Jun and Li, Yihui and Zhou, Hao and Wang, Qiong and Lin, Borong and Gao, Wen and Lu, Shuai},
  year = 2025,
  address = {Brisbane, Australia},
  doi = {10.26868/25222708.2025.1299}
}`,
    ieee: `J. Xiao, Y. Li, H. Zhou, Q. Wang, B. Lin, W. Gao, and S. Lu, "OBJ to IDF: A Stable Geometry Transformation Module from 3D Geometry Data to Building Energy Model," in Proceedings of the Building Simulation Conference 2025, Brisbane, Australia, 2025.`,
  },
  {
    id: "pub-ishvac2025",
    code: "C-04",
    shortTitle: "Hierarchical Daylight Graph (ISHVAC '25)",
    authors: "YU, Z., LI, Y., XIAO, J., ZHOU, H., LIN, B.",
    year: "2025",
    title: "Hierarchical Graph-Based Method for Static Daylight Prediction of 3D Irregular Office Buildings",
    journal: "ISHVAC 2025",
    link: "https://doi.org/10.1051/e3sconf/202668904001",
    type: "conference",
    domainIds: ["dom-graph"],
    projectIds: ["proj-tanzhen"],
    bibtex: `@inproceedings{yuHierarchicalGraphbasedMethod2025,
  title = {Hierarchical Graph-Based Method for Static Daylight Prediction of 3D Irregular Office Buildings},
  booktitle = {14th International Symposium on Heating, Ventilation, and Air Conditioning (ISHVAC 2025)},
  author = {Yu, Zhexuan and Li, Yihui and Xiao, Jun and Zhou, Hao and Lin, Borong},
  year = 2025,
  doi = {10.1051/e3sconf/202668904001}
}`,
    ieee: `Z. Yu, Y. Li, J. Xiao, H. Zhou, and B. Lin, "Hierarchical Graph-Based Method for Static Daylight Prediction of 3D Irregular Office Buildings," in 14th International Symposium on Heating, Ventilation, and Air Conditioning (ISHVAC 2025), Tokyo, Japan, 2025.`,
  },
  {
    id: "pub-asim2024",
    code: "C-05",
    shortTitle: "Liftable Workstation Thermal (ASim '24)",
    authors: "LI, S., WU, Y., LIN, B., LI, Y.",
    year: "2024",
    title: "The Thermal Performance of a Novel Convection-Radiation Coupled Liftable Workstation Terminal",
    journal: "ASim 2024",
    link: "https://doi.org/10.69357/asim2024.1207",
    type: "conference",
    domainIds: ["dom-systems"],
    projectIds: ["proj-workstation"],
    bibtex: `@inproceedings{asim2024_1207,
  title = {The Thermal Performance of a Novel Convection-Radiation Coupled Liftable Workstation Terminal},
  booktitle = {Proceedings of Asim Conference 2024: 5th Asia Conference of IBPSA},
  author = {Li, Shiying and Wu, Yifan and Lin, Borong and Li, Yihui},
  year = 2024,
  pages = {897--904},
  doi = {10.69357/asim2024.1207}
}`,
    ieee: `S. Li, Y. Wu, B. Lin, and Y. Li, "The Thermal Performance of a Novel Convection-Radiation Coupled Liftable Workstation Terminal," in Proceedings of Asim Conference 2024: 5th Asia Conference of IBPSA, Osaka, Japan, 2024.`,
  },
  {
    id: "pub-cie2025",
    code: "C-06",
    shortTitle: "Wearable Spectral Sensor (CIE '25)",
    authors: "JIN, Y., ZENG, Y., LI, Y., LIN, B.",
    year: "2025",
    title: "Wearable Device for Personal Light Monitoring: Assessing Visual and Non-Visual Response with Spectrally-Resolved Sensor",
    journal: "CIE 2025",
    link: "https://doi.org/10.25039/x051.2025/ckce5k",
    type: "conference",
    domainIds: ["dom-systems"],
    projectIds: ["proj-wearable"],
    bibtex: `@inproceedings{jinWearableDevicePersonal2025,
  title = {Wearable Device for Personal Light Monitoring: Assessing Visual and Non-Visual Responses with Spectrally-Resolved Sensor},
  booktitle = {Proceedings of CIE Midterm Meeting 2025},
  author = {Jin, Yanwei and Zeng, Yunyi and Li, Yihui and Lin, Borong},
  year = 2025,
  address = {Vienna, Austria},
  doi = {10.25039/x051.2025/ckce5k}
}`,
    ieee: `Y. Jin, Y. Zeng, Y. Li, and B. Lin, "Wearable Device for Personal Light Monitoring: Assessing Visual and Non-Visual Responses with Spectrally-Resolved Sensor," in Proceedings of CIE Midterm Meeting 2025, Vienna, Austria, 2025.`,
  },
  {
    id: "pub-iaqvec2026",
    code: "W-01",
    shortTitle: "Physics-Embedded Transfer GNN (IAQVEC '26)",
    authors: "LI, Y., YU, Z., XIAO, J., WANG, Q., ZHOU, H., LIN, B.",
    year: "2026",
    title: "Physics-Embedded Transfer Learning Graph Neural Network for Building Energy Prediction",
    journal: "IAQVEC 2026 (Working Paper)",
    link: "",
    type: "working",
    domainIds: ["dom-graph"],
    projectIds: ["proj-tanzhen"],
    bibtex: `@inproceedings{li2026physics,
  title = {Physics-Embedded Transfer Learning Graph Neural Network for Building Energy Prediction},
  author = {Li, Yihui and Yu, Zhexuan and Xiao, Jun and Wang, Qiong and Zhou, Hao and Lin, Borong},
  year = 2026,
  booktitle = {IAQVEC 2026},
  address = {Los Angeles, United States}
}`,
    ieee: `Y. Li, Z. Yu, J. Xiao, Q. Wang, H. Zhou, and B. Lin, "Physics-Embedded Transfer Learning Graph Neural Network for Building Energy Prediction," in IAQVEC 2026, Los Angeles, United States, 2026.`,
  },
];

export const academicLeadership = [
  {
    title: "Student Affairs Committee of the Architectural Society of China",
    role: "Vice Student Secretary-General",
    period: "September 2024 – Present",
    description: "In charge of academic affairs.",
  },
  {
    title: '"30s Future Studies" – Architecture + AI & Computing Group',
    role: "Leader and Initiator",
    period: "April 2025 – Present",
    description: "Organized nationwide student salons and academic events for young scholars.",
  },
];

export const awards = [
  {
    name: 'Tsinghua University "Tanzhen Scholar" Program',
    year: "2025–2027",
  },
  {
    name: "Comprehensive First-Class Scholarship of Tsinghua University",
    year: "2024–2025",
  },
  {
    name: "Future Scholars Fellowship (top 0.5%)",
    year: "2023–2028",
  },
  {
    name: "Outstanding Graduates of Tsinghua University (top 3%)",
    year: "2024",
  },
  {
    name: "China National Scholarship (top 0.2%)",
    year: "2022–2023",
  },
  {
    name: "Comprehensive Outstanding Scholarship of Tsinghua University (3 times in total)",
    year: "2020–2023",
  },
];

export const travelStats = {
  countries: visitedCountryIds.size,
  locations: travelPlaces.length,
  photos: travelPlaces.reduce((sum, p) => sum + p.photos.length, 0),
};

const domainAccentById: Record<DomainId, "primary" | "cyan" | "amber"> = {
  "dom-graph": "primary",
  "dom-genai": "cyan",
  "dom-systems": "amber",
};

const graphNodes: GraphNode[] = [
  ...researchInterests.map<GraphNode>(domain => ({
    id: domain.id,
    code: domain.code,
    kind: "domain",
    label: domain.shortTitle,
    subtitle: domain.title,
    summary: domain.description,
    href: `/projects?node=${domain.id}`,
    accent: domain.accent,
    tags: domain.keywords,
  })),
  ...projects.map<GraphNode>(proj => ({
    id: proj.id,
    code: proj.code,
    kind: "project",
    label: proj.shortTitle,
    subtitle: `${proj.period} · ${proj.role}`,
    summary: proj.description,
    href: `/projects?node=${proj.id}`,
    accent: domainAccentById[proj.domainIds[0]],
    metrics: proj.metrics,
    tags: proj.tags,
    year: proj.period,
  })),
  ...publications.map<GraphNode>(pub => ({
    id: pub.id,
    code: pub.code,
    kind: "publication",
    label: pub.shortTitle,
    subtitle: `${pub.journal} · ${pub.year}`,
    summary: pub.title,
    href: `/publications?node=${pub.id}`,
    accent: domainAccentById[pub.domainIds[0]],
    year: pub.year,
    tags: [pub.type.toUpperCase(), pub.journal],
    externalUrl: pub.link || undefined,
    bibtex: pub.bibtex,
  })),
];

const edgeList: GraphEdge[] = [];
const addEdge = (source: string, target: string, kind: EdgeKind) => {
  const id = `${source}->${target}`;
  if (!edgeList.some(e => e.id === id)) {
    edgeList.push({ id, source, target, kind });
  }
};

// Domains -> Projects & Project <-> Project
for (const proj of projects) {
  for (const domainId of proj.domainIds) {
    addEdge(domainId, proj.id, "implements");
  }
  for (const relatedId of proj.relatedProjectIds ?? []) {
    if (proj.id < relatedId) {
      addEdge(proj.id, relatedId, "extends");
    }
  }
}

// Projects -> Publications
for (const pub of publications) {
  for (const projId of pub.projectIds) {
    addEdge(projId, pub.id, "publishes");
  }
}

export const knowledgeGraph = {
  nodes: graphNodes,
  edges: edgeList,
};

const nodeById = new Map(graphNodes.map(node => [node.id, node]));

export function getGraphNode(id: string): GraphNode | undefined {
  return nodeById.get(id);
}

export function getDirectNeighbors(nodeId: string): {
  neighborIds: Set<string>;
  edgeIds: Set<string>;
} {
  const neighborIds = new Set<string>();
  const edgeIds = new Set<string>();

  for (const edge of edgeList) {
    if (edge.source === nodeId) {
      neighborIds.add(edge.target);
      edgeIds.add(edge.id);
    } else if (edge.target === nodeId) {
      neighborIds.add(edge.source);
      edgeIds.add(edge.id);
    }
  }

  return { neighborIds, edgeIds };
}

/**
 * Returns semantically relevant nodes & edges for highlighting when a user focuses `nodeId`.
 */
export function getSemanticSubgraph(nodeId: string): {
  activeNodeIds: Set<string>;
  activeEdgeIds: Set<string>;
} {
  const activeNodeIds = new Set<string>([nodeId]);
  const activeEdgeIds = new Set<string>();
  const node = nodeById.get(nodeId);
  if (!node) return { activeNodeIds, activeEdgeIds };

  const includeEdge = (edge: GraphEdge) => {
    activeEdgeIds.add(edge.id);
    activeNodeIds.add(edge.source);
    activeNodeIds.add(edge.target);
  };

  if (node.kind === "domain") {
    const domainProjects = new Set<string>();
    for (const edge of edgeList) {
      if (edge.source === nodeId && edge.kind === "implements") {
        includeEdge(edge);
        domainProjects.add(edge.target);
      }
    }
    for (const edge of edgeList) {
      if (edge.kind === "publishes" && domainProjects.has(edge.source)) {
        const pub = publications.find(p => p.id === edge.target);
        if (pub && pub.domainIds.includes(nodeId as DomainId)) {
          includeEdge(edge);
        }
      }
    }
    return { activeNodeIds, activeEdgeIds };
  }

  if (node.kind === "project") {
    for (const edge of edgeList) {
      if (edge.source === nodeId || edge.target === nodeId) {
        includeEdge(edge);
      }
    }
    return { activeNodeIds, activeEdgeIds };
  }

  if (node.kind === "publication") {
    const parentProjects = new Set<string>();
    for (const edge of edgeList) {
      if (edge.target === nodeId && edge.kind === "publishes") {
        includeEdge(edge);
        parentProjects.add(edge.source);
      }
    }
    for (const edge of edgeList) {
      if (edge.kind === "implements" && parentProjects.has(edge.target)) {
        const pub = publications.find(p => p.id === nodeId);
        if (!pub || pub.domainIds.includes(edge.source as DomainId)) {
          includeEdge(edge);
        }
      }
    }
    return { activeNodeIds, activeEdgeIds };
  }

  return { activeNodeIds, activeEdgeIds };
}

export function getPublicationsForNode(nodeId: string): PublicationItem[] {
  const node = nodeById.get(nodeId);
  if (!node) return publications;
  if (node.kind === "publication") return publications.filter(p => p.id === nodeId);
  if (node.kind === "project") return publications.filter(p => p.projectIds.includes(nodeId));
  if (node.kind === "domain") return publications.filter(p => p.domainIds.includes(nodeId as DomainId));
  return publications;
}

export function getProjectsForNode(nodeId: string): ProjectItem[] {
  const node = nodeById.get(nodeId);
  if (!node) return projects;
  if (node.kind === "project") return projects.filter(p => p.id === nodeId);
  if (node.kind === "domain") return projects.filter(p => p.domainIds.includes(nodeId as DomainId));
  if (node.kind === "publication") {
    const pub = publications.find(p => p.id === nodeId);
    return pub ? projects.filter(p => pub.projectIds.includes(p.id)) : projects;
  }
  return projects;
}
