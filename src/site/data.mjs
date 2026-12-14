/*
 * Sherdil IT Academy: single source of site content for the static build.
 * Every fact here comes from academy.sherdil.org (fetched 11 Dec 2026). Nothing is invented.
 *
 * WordPress mapping (see docs/wp-conversion.md):
 *   COURSES      -> custom post type "course" + ACF fields (price, start, schedule, curriculum repeater)
 *   INSTRUCTORS  -> CPT "instructor"      FAQS -> CPT "faq" (or ACF repeater on the FAQ page)
 *   CLIENTS      -> CPT "client" (logo + region)     ALBUMS -> CPT "album" (gallery)
 *   UPDATES      -> normal WP posts       CASES -> CPT "case_study"
 */

export const SITE = {
  name: 'Sherdil IT Academy',
  url: 'https://sherdil-it-academy.vercel.app',   // canonical base; switch to the WP domain at go-live
  logo: 'assets/img/live/academylogo-small.webp',
  ogImage: 'assets/img/photos/anniv7-group.webp',
  // Form submissions (SMTP). Empty = no backend yet: the form opens an email draft to CONTACT.email.
  // Vercel: '/api/contact'. WordPress: the form plugin's endpoint (Contact Form 7 / Fluent Forms + WP Mail SMTP).
  formEndpoint: '',
  locale: 'en_PK',
  twitter: null,
};

export const CONTACT = {
  wa: '923318367709',
  waText: '+92 331 8367709',
  phone2: '+92 336 3440762',
  phone2Tel: '+923363440762',
  email: 'training@sherdil.org',
  address: 'A-570, Block J, North Nazimabad Town, Karachi 74700, Pakistan',
  landmark: 'Sherdil House',
  hours: 'Mon to Fri, 11:00 AM to 9:00 PM',
  maps: 'https://maps.google.com/?q=Sherdil+House+North+Nazimabad+Karachi',
  offices: [
    { flag: 'PK', name: 'Pakistan Office (Head office)', lines: ['A-570, Block J, North Nazimabad Town, Karachi 74700', 'Landmark: Sherdil House'], phones: ['+92 331 8367709 (Call & WhatsApp)', '+92 336 3440762 (Call)'] },
    { flag: 'AE', name: 'UAE Office', lines: ['304 Emirates Islamic Bank Building, Baniyas Road', 'Near Al Sabkha, Deira, Dubai'], phones: ['+971 (56) 425 1769'] },
    { flag: 'US', name: 'USA Office', lines: ['30 N Gould St, Ste R', 'Sheridan, WY 82801, USA'], phones: ['+1 307 500 7733'] },
  ],
  social: {
    facebook: 'https://www.facebook.com/SherdilITAcademy',
    youtube: 'https://youtube.sherdil.org',
    instagram: 'https://www.instagram.com/sherdilitacademy',
    linkedin: 'https://www.linkedin.com/company/sherdilitacademy',
  },
  elearning: 'https://elearning.sherdil.org/',
  // official Zoho course application form (Enroll Now on every course page)
  enrollForm: 'https://forms.zohopublic.com/Sherdil-IT-Academy/form/CourseApplicationForm/formperma/GFbWSUOhldXX4LFsyy-QIABqn5YpbT3AY9A50U9R8tc',
  privacy: 'https://academy.sherdil.org/privacy-policy-2/',
  terms: 'https://academy.sherdil.org/students-terms-conditions/',
};

export const STATS = [
  ['9+', 'Years of training', 'i-award'],
  ['10,000+', 'Students trained', 'i-users'],
  ['700+', 'Certified professionals', 'i-shield'],
  ['5,000+', 'Lab hours', 'i-monitor'],
  ['100+', 'Students in current batches', 'i-cap'],
  ['24', 'Countries reached', 'i-globe'],
];

/* ---------------------------------------------------------------- curriculum blocks */
const AWS_MODULES = [
  ['AWS Solutions Architect, modules', 'Design Resilient Architectures, Design High-Performing Architectures, Deploy and manage AWS compute resources, Design Cost-Optimized Architectures'],
  ['AWS SysOps Administrator Associate, modules', 'Monitoring, Logging and Remediation, Reliability and Business Continuity, Deployment, Provisioning and Automation, Security and Compliance, Networking and Content Delivery, Cost and Performance Optimization'],
  ['AWS Developer Associate, modules', 'Deployment, Security, Development with AWS Services, Refactoring, Monitoring and Troubleshooting'],
];
const AWS_CORE = [
  ['Course & exam introduction', 'Overview of the AWS course, Overview of the AWS exam, Certification roadmap'],
  ['AWS Regions & Availability Zones', 'Global footprint, Regions & availability zones, Edge locations, Regional & local edge cache'],
  ['Introduction to cloud computing', 'Types, Categories & features, AWS services overview (165+ services)'],
  ['Virtual Private Cloud (VPC)', 'CIDR blocks, Subnets, Network ACL, Routes & route tables, Internet Gateway, NAT Gateway, VPC Peering, Security groups, S3 endpoint, Traffic mirroring, VPC flow logs'],
  ['Trusted Advisor', 'Categories, Core checks, Support plans, Using AWS Trusted Advisor'],
  ['Amazon CloudFront', 'CDN and CloudFront, CloudFront with an S3 origin, S3 static website with CloudFront'],
  ['Identity & Access Management (IAM)', 'Authentication & authorization, Users, roles & policies, Groups, AWS & custom managed policies, Fine-grained policy verification, Multi-Factor Authentication, JSON custom policies, KMS encryption'],
  ['Simple Storage Service (S3)', 'Buckets & objects, Versioning & encryption, Static website hosting, Storage classes, Lifecycle policies, Bucket policies (JSON), Bucket ACL, Tagging, Object Lock, Cross-Region Replication'],
  ['AWS CloudTrail', 'CloudTrail concepts, Trail history, Auditing user & service events, Trail with an S3 bucket'],
  ['Amazon CloudWatch', 'Metrics (namespace, dimension, timestamp, units), Dashboards, Events, Logs & alarms'],
  ['Elastic Compute Cloud (EC2)', 'Instance types & categories, On-demand, spot, reserved & scheduled instances, AMIs, templates & snapshots, Windows & Linux instances, Bastion host & NAT gateway, Key pairs & security groups, RDP & SSH access, Termination protection, Instance profiles for private S3 access, AWS Marketplace, SSD & HDD volumes, Encryption at rest & in transit, EventBridge, EC2 Image Builder'],
  ['Elastic Load Balancing & Auto Scaling', 'ELB & Auto Scaling overview, Application Load Balancer, Launch configuration & Auto Scaling group, EC2 through an Auto Scaling group'],
  ['Amazon Route 53', 'DNS load balancing with routing policies, DNS records'],
  ['Amazon SQS & SNS', 'SQS essentials, Standard & FIFO queues, Fan-out with SNS & SQS, SNS topics & subscribers (email & SMS)'],
  ['AWS Lambda', 'Lambda function from provided code, Testing a function, Automated EBS snapshots with Lambda'],
  ['Amazon DynamoDB', 'Primary (hash) & sort (range) keys, Read & write capacity units, Multiple sort keys with a JSON tree, Local secondary index'],
  ['Amazon RDS', 'Subnet security group, MySQL RDS with a read replica, Connecting with a MySQL client'],
  ['AWS Elastic Beanstalk', 'Dev & stage environments, Sample Node.js application, Deployment methods'],
  ['AWS CloudFormation', 'Infrastructure as Code, Stack from a JSON template, Verifying the VPC & WordPress stack, Drift detection'],
  ['Containers & operations', 'Amazon ECR, AWS Systems Manager (Run Command, Patch Manager, Session Manager), EC2Rescue, SDKs (Boto3, AWS CLI)'],
  ['AWS white papers', 'Overview of AWS, Security processes, Risk & compliance, Storage options, Architecting best practices, Well-Architected Framework'],
  ['Final project', 'Final overview & exam discussion'],
];
const NETWORKING_PRE = [
  ['Networking fundamentals (pre-AWS foundation)', 'Computer networking, LAN, WAN & MAN, IPv4, public & private IPs, Subnetting & CIDR, Subnet masks & ranges, TCP vs UDP, Common ports (HTTP, HTTPS, SSH, RDP, DNS), DNS, OSI & TCP/IP models, Ping, Traceroute & NSLookup'],
];
const GCP = [
  ['Google Cloud: IAM roles', 'IAM roles, User types, Primitive, predefined & custom roles'],
  ['Google Cloud: virtual networks', 'Multi-region networks, Discontiguous networks, Multi-region subnets, Routes & route tables, Cloud Router, Cloud NAT, Firewall rules with tags'],
  ['Google Cloud: Cloud SQL', 'Deploying Cloud SQL, MySQL database engine, Connecting with DBeaver or MySQL Workbench'],
  ['Google Cloud: Cloud Storage', 'Folders, Uploading files & folders, File lock, Storage classes'],
  ['Google Cloud: Compute Engine', 'Windows & Linux VMs, SSH & RDP access, Images & backup, Cloud Shell SSH, Firewall tagging'],
  ['Google Cloud: global load balancer & autoscaling', 'HTTP & HTTPS load balancer, Frontend & backend services, Global anycast IP, Launch templates, Managed instance groups'],
  ['Google Cloud: billing, IAM & projects', 'Sign-up & login, First project, Billing across projects, IAM groups, roles & service accounts'],
];
const ALIBABA = [
  ['Alibaba Cloud: introduction', 'Alibaba Cloud services, Certification roadmap & pricing, Regions & availability zones, Sign-up & login'],
  ['Alibaba Cloud: networking', 'VPC design, Routes, route tables & subnets, NAT Gateway, Highly available VPC lab, Server Load Balancer, Alibaba Cloud CDN & DNS'],
  ['Alibaba Cloud: Elastic Compute Service (ECS)', 'ECS essentials, Scale-up vs scale-out, Templates & custom images, Block storage & encryption, Private, public & elastic IPs, Linux & Windows instances, Images & snapshots, SLB & autoscaling (read-only lab access)'],
  ['Alibaba Cloud: Object Storage Service (OSS)', 'OSS essentials, Bucket policies, Standard, IA & Archive storage, Website hosting with OSS'],
  ['Alibaba Cloud: database & monitoring', 'ApsaraDB RDS (MySQL lab, read-only access), RAM users, groups & policies, MFA & roles, Cloud Monitor'],
  ['Alibaba Cloud: security (optional)', 'Game Shield, Anti-DDoS (Basic, Pro, Premium), Cloud Firewall, SSL Certificates Service, WAF, Server Guard, ActionTrail'],
];
const AZURE = [
  ['AZ-104 Azure Administrator, modules', 'Manage Azure identities & governance, Implement & manage storage, Deploy & manage compute, Configure & manage virtual networking, Monitor & back up Azure resources'],
  ['AZ-500 Azure Security Engineer, modules', 'Security'],
  ['Azure fundamentals & security (theory)', 'Benefits & considerations, As-a-service offerings, Azure tools, Core identity, Pricing & support, Regions, Azure Resource Manager, Defense in depth, Compliance'],
  ['Subscriptions & security operations', 'Accounts & subscriptions, Naming & tagging, RBAC, Azure Monitor & alerts, Log Analytics, Billing alerts & cost management, Azure Policy, Resource locks'],
  ['Virtual networks & security', 'VNets & subnets (portal & PowerShell), UDRs & VNet peering, NSGs, Cross-site connectivity, Azure Load Balancer, Azure DNS, Application Gateway, Azure Firewall, DDoS'],
  ['Host operations & security', 'Create & connect to VMs, VM images, Availability & scalability, Key Vault & Azure Disk Encryption, VM hardening with Security Center'],
  ['Storage & data services with security', 'Storage accounts, Storage Explorer, SAS, Azure Files & File Sync, Azure Backup & Recovery Services'],
  ['Azure AD for workloads', 'Azure AD, AD Connect & Connect Health, Authentication options, Service principals, App registration, Identity Protection, PIM'],
  ['Azure databases & final project', 'Azure SQL Database, Private endpoints, Backup, restore, import & export, Final overview & exam discussion'],
];
const DEVOPS = [
  ['01 Linux essentials', 'Windows vs OS X vs Linux, Installation, File system, Basic commands, Shell scripting, Permissions, Storage & configuration, Archiving & compression, Monitoring tools, Job scheduling, Services, RPM/YUM'],
  ['02 Git', 'Version control concepts, Installation & configuration, Local repositories, Branch & merge, Diff, Clone, SSH keys, Remote repositories, Logs'],
  ['03 Docker', 'Install on Linux, Storage & logging drivers, Registry, Images & containers, Dockerfile, Docker Compose, Docker Swarm & Stack, Networking, Services, Volumes'],
  ['04 Kubernetes', 'Architecture & core concepts, Pods, labels & selectors, Deployments, jobs & services, YAML & kubectl, Probes & monitoring, Rolling updates & rollbacks, Persistent volumes, Services, Ingress & networking, Troubleshooting, EKS, CKA/CKAD exam guide'],
  ['05 Jenkins', 'Installation & configuration, Plugins, Security, Freestyle jobs, Git integration, Building a web app, CI/CD pipeline'],
  ['06 Ansible', 'Installation, SSH & sudo configuration, Configuration file, Inventory, The ansible command, Shell & command modules'],
];
const AZ104_EXTRA = [
  ['AZ-104 Azure Administrator (free training)', 'Certification roadmap, Azure portal & subscriptions, RBAC, Cost analysis & budget alerts, Virtual networking, subnets & NSGs, Azure VMs, Azure AD users & groups, Self-service password reset, Azure Monitor, Azure Bastion, Management groups'],
];
const MENTOR_EXTRA = [
  ['AWS CI/CD', 'CodeCommit, CodeBuild, CodeDeploy & CodePipeline essentials, Deploying a sample PHP application'],
  ['AWS FSx & AWS Backup', 'Backup jobs, SMB file share with managed AD & FSx'],
];

/* ---------------------------------------------------------------- courses
 * cat: aws | azure | gcp | alibaba | multi | devops | special | teens
 * group (official category): upcoming | cloud | devops | specialty
 */
export const COURSES = [
  {
    slug: 'aws-3in1-course-outline', short: 'AWS 3-in-1 · Batch #63', title: 'AWS 3-in-1, Batch #63 (Weekends)', cat: ['aws'], group: 'upcoming',
    banner: 'aws-63', provider: 'AWS', price: 90000, plans: ['3 monthly instalments of PKR 30,000'], offer: 'Year-end offer: flat 20% off, PKR 72,000 lump sum (until 30 Dec 2026)',
    start: '2026-12-06', schedule: 'Saturday & Sunday, 2 PM to 4 PM PKT', duration: 'About 4 months', mode: 'Online',
    certs: ['AWS Certified Solutions Architect - Associate', 'AWS Certified SysOps Administrator - Associate', 'AWS Certified Developer - Associate'],
    lead: 'Prepare for three AWS Associate certifications in one weekend batch: Solutions Architect, SysOps Administrator and Developer.',
    prereq: ['A solid Linux foundation helps a lot (AWS has its own Linux distribution)', 'Basic networking: subnets, routes and rules for VPC work', 'Familiarity with virtualization (VMware, Citrix, Xen)'],
    notes: ['AWS lab access for hands-on practice on weekends', 'Exam fee is not included (paid to the exam provider)'],
    curriculum: [...AWS_MODULES, ...AWS_CORE], outline: true,
  },
  {
    slug: 'aws-gcp-alibaba-weekday', short: 'Multi-Cloud Golden · #17', title: 'Multi-Cloud Golden Batch #17 (Weekdays)', cat: ['multi'], group: 'upcoming',
    banner: 'golden-17', provider: 'Multi-Cloud', price: 175000, plans: ['5 monthly instalments of PKR 35,000'], offer: 'Year-end offer: flat 15% off, PKR 148,750 lump sum (until 30 Dec 2026)',
    start: '2026-12-07', schedule: 'Monday & Friday, 7 PM to 9 PM PKT', duration: 'About 6 months', mode: 'Online / Onsite',
    certs: ['AWS Associate certifications', 'Google Cloud', 'Alibaba Cloud'],
    lead: 'AWS, Google Cloud and Alibaba Cloud in one six-month weekday programme, from VPC design to load balancing on all three clouds.',
    notes: ['AWS lab access on weekends; Alibaba Cloud labs are read-only', 'Exam fee is not included'],
    curriculum: [...AWS_MODULES, ...AWS_CORE, ...GCP, ...ALIBABA],
  },
  {
    slug: 'aws-fundamentals', short: 'AWS Fundamentals', title: 'AWS Fundamentals: One-Day Training', cat: ['aws'], group: 'upcoming',
    banner: 'aws-fundamentals', provider: 'AWS', price: 5000, plans: [],
    start: '2026-12-18', schedule: 'Friday, 6 PM to 11 PM PKT', duration: '5 hours', mode: 'Online / Onsite',
    lead: 'A practical five-hour workshop on cloud basics and core AWS services. No prior AWS experience needed.',
    prereq: ['No prior AWS experience needed'],
    curriculum: [
      ['Introduction to cloud computing', 'Cloud vs on-premises IT, IaaS, PaaS & SaaS, Public, private & hybrid cloud'],
      ['AWS fundamentals', 'Global infrastructure (Regions & AZs), Compute, storage, networking, database, security & monitoring services'],
      ['Amazon VPC', 'Why VPC is the base of AWS, Public & private subnets, Route tables, internet gateway & security groups'],
      ['Amazon S3', 'Buckets, uploads & downloads, Permissions, access control & versioning'],
      ['AWS Trusted Advisor & CloudTrail', 'Cost, security, performance & fault-tolerance checks, Trails & event history'],
      ['Career counselling', 'Cloud & AWS roles, AWS certification path & learning roadmap'],
    ],
  },
  {
    slug: 'cloud-computing-bootcamp-for-teens', short: 'Cloud Bootcamp for Teens', title: 'Cloud Computing Bootcamp for Teens', cat: ['aws', 'teens'], group: 'upcoming',
    banner: 'teens', provider: 'AWS', price: 30000, plans: ['2 monthly instalments of PKR 15,000'], offer: 'Year-end offer: flat 25% off, PKR 22,500 lump sum (until 30 Dec 2026)',
    start: '2026-12-21', schedule: 'Monday & Tuesday, 4 PM to 6 PM PKT', duration: 'About 2 months', mode: 'Online / Onsite',
    lead: 'An AWS cloud bootcamp for learners aged 12 to 19, with a welcome kit, lab account and course completion certificate.',
    audience: ['Age group 12 to 19 years'],
    includes: ['Welcome kit', 'AWS LMS access', 'Exam account access', 'AWS lab account access', 'Study materials & books', 'Course completion certificate'],
    curriculum: [
      ['Introduction to cloud computing', 'Cloud basics, Advantages of the cloud, Introduction to AWS, Free Tier limits'],
      ['AWS fundamentals', 'AWS Management Console, Compute, storage, database & networking services, Shared responsibility model'],
      ['Trusted Advisor & CloudTrail', 'Cost & performance checks, Acting on recommendations, Logging API activity'],
      ['Amazon CloudWatch', 'Monitoring resources, Custom metrics & alarms'],
      ['AWS IAM', 'Users, groups & roles, Security policies & best practices'],
      ['Amazon S3 & VPC', 'Managing objects, VPCs, subnets & route tables, NACLs & security groups'],
      ['Amazon EC2', 'Launching & managing instances, Instance types & pricing'],
      ['Amazon RDS & DynamoDB', 'RDS instances (MySQL, PostgreSQL), Introduction to DynamoDB'],
    ],
  },
  {
    slug: 'aws-gcp-alibaba', short: 'Multi-Cloud Golden · #18', title: 'Multi-Cloud Golden Batch #18 (Weekends)', cat: ['multi'], group: 'upcoming',
    banner: 'golden-18', provider: 'Multi-Cloud', price: 175000, plans: ['5 monthly instalments of PKR 35,000'], offer: 'Year-end offer: flat 15% off, PKR 148,750 lump sum (until 30 Dec 2026)',
    start: '2026-12-19', schedule: 'Saturday & Sunday, 12 PM to 2 PM PKT', duration: 'About 6 months', mode: 'Online / Onsite',
    certs: ['AWS Associate certifications', 'Google Cloud', 'Alibaba Cloud'],
    lead: 'The weekend edition of the Golden programme: AWS, Google Cloud and Alibaba Cloud in about six months.',
    notes: ['AWS lab access on weekends; Alibaba Cloud labs are read-only', 'Exam fee is not included'],
    curriculum: [...AWS_MODULES, ...AWS_CORE, ...GCP, ...ALIBABA],
  },
  {
    slug: 'aws-3in1-weekdays', short: 'AWS 3-in-1 · Batch #64', title: 'AWS 3-in-1, Batch #64 (Weekdays)', cat: ['aws'], group: 'upcoming',
    banner: 'aws-64', provider: 'AWS', price: 42000, plans: [],
    start: '2027-01-19', schedule: 'Tuesday & Wednesday, 5 PM to 7 PM PKT', duration: 'About 4 months', mode: 'Online / Onsite',
    certs: ['AWS Certified Solutions Architect - Associate', 'AWS Certified SysOps Administrator - Associate', 'AWS Certified Developer - Associate'],
    lead: 'The weekday AWS 3-in-1 batch, with an added networking fundamentals module before AWS starts.',
    prereq: ['A strong Linux foundation (recommended)', 'Basic networking: subnets and routes', 'Virtualization knowledge'],
    notes: ['AWS lab access on weekends', 'Exam fee is not included'],
    curriculum: [...NETWORKING_PRE, ...AWS_MODULES, ...AWS_CORE], outline: true,
  },
  {
    slug: 'multicloud-premium-course', short: 'Multicloud Premium · #3', title: 'Multicloud Premium Course, Batch #3', cat: ['multi'], group: 'upcoming',
    banner: 'premium', provider: 'Multi-Cloud', price: 300000, lump: 270000, plans: ['6 monthly instalments of PKR 50,000'], offer: 'Lump-sum payment includes 2 months of free part-time Co-Learning',
    start: '2027-01-08', schedule: 'Friday or Saturday & Sunday, 9 PM to 11 PM PKT', duration: 'About 6 months', mode: 'Online',
    lead: 'A six-month premium multi-cloud programme covering AWS, Google Cloud and Alibaba Cloud in live evening sessions.',
    notes: ['AWS lab access on weekends', 'Exam fee is not included'],
    curriculum: [...AWS_MODULES, ...AWS_CORE, ...GCP, ...ALIBABA],
  },
  {
    slug: 'azure-2-in-1-course-outline', short: 'Azure 2-in-1 · Batch #25', title: 'Azure 2-in-1, Batch #25', cat: ['azure'], group: 'upcoming',
    banner: 'azure', provider: 'Microsoft Azure', price: 90000, lump: 75000, plans: [],
    start: null, schedule: null, duration: 'About 4 months', mode: 'Online',
    certs: ['AZ-104 Microsoft Azure Administrator Associate', 'AZ-500 Microsoft Azure Security Engineer Associate'],
    lead: 'Two Microsoft certifications in one batch: AZ-104 Azure Administrator and AZ-500 Azure Security Engineer.',
    prereq: ['Basic networking: IP addresses, routers, subnets, gateways, firewalls, switches, LAN/WAN'],
    notes: ['Exam fee is not included'],
    curriculum: AZURE, outline: true,
  },
  {
    slug: 'sherdil-multicloud-mentorship-program', short: 'Multicloud Mentorship', title: 'Sherdil Multicloud Mentorship Program', cat: ['multi'], group: 'cloud',
    banner: 'mentorship', provider: 'Multi-Cloud', price: null, plans: [],
    start: null, schedule: null, duration: null, mode: 'Onsite · self-paced & instructor-led',
    lead: 'Mentorship under cloud professionals with multi-cloud labs, a working desk and real client tasks. Book by email.',
    includes: ['Mentorship under cloud professionals', 'Hands-on multi-cloud labs', 'Working desk and internet provided', 'Real client tasks', 'Work on freelancing platforms', 'Multi-cloud exams at a discounted rate'],
    curriculum: [...AWS_CORE.slice(0, 20), ...MENTOR_EXTRA],
    bookByEmail: true,
  },
  {
    slug: 'alibaba-2-in-1-course-outline', short: 'Alibaba Cloud 2-in-1', title: 'Alibaba Cloud 2-in-1', cat: ['alibaba'], group: 'cloud',
    banner: 'alibaba', provider: 'Alibaba Cloud', price: 125000, lump: 100000, plans: ['2 monthly instalments of PKR 62,500'],
    start: null, schedule: null, duration: 'About 1.5 months', mode: 'Online',
    lead: 'Alibaba Cloud networking, ECS, OSS, databases, RAM and security, taught by an authorised Alibaba Cloud training partner.',
    prereq: ['Basic cloud understanding (IaaS, PaaS, SaaS) recommended', 'General IT knowledge (networking, operating systems, databases) helps'],
    notes: ['Exam fee is not included'],
    curriculum: ALIBABA, outline: true,
  },
  {
    slug: 'professional-diploma-in-multicloud', short: 'Diploma in Multi-Cloud', title: 'Sherdil Professional Diploma in Multi-Cloud Engineering', cat: ['multi'], group: 'cloud',
    banner: 'diploma', provider: 'Multi-Cloud', price: 245000, lump: 200000, plans: ['7 monthly instalments of PKR 35,000'],
    start: null, schedule: null, duration: '12 months (6 live + 6 self-learning)', mode: 'Online / Onsite',
    lead: 'A 12-month diploma: six months of live AWS, Google Cloud and Alibaba Cloud training, then six months of self-learning Azure and DevOps.',
    includes: ['Lifetime LMS access on full payment', 'Complimentary mock exam account', 'Cloud lab access, any 2 days a week as scheduled', 'Completion certificate'],
    notes: ['Leaving mid-programme means paying the full individual fee of that course', 'Exam fee is not included'],
    curriculum: [...AWS_MODULES, ...AWS_CORE, ...GCP, ...ALIBABA],
  },
  {
    slug: 'google-cloud-masterclass', short: 'Google Cloud Masterclass', title: 'Google Cloud Masterclass', cat: ['gcp'], group: 'cloud',
    banner: 'gcp-masterclass', provider: 'Google Cloud', price: 90000, lump: 75000, plans: ['3 monthly instalments of PKR 30,000'],
    start: null, schedule: null, duration: '25 hours', mode: null,
    lead: 'A 25-hour Google Cloud masterclass: IAM, VPC networks, Cloud SQL, Cloud Storage, Compute Engine, load balancing and autoscaling.',
    notes: ['Exam fee is not included'],
    curriculum: GCP, outline: true,
  },
  {
    slug: 'aws-gcp-alibaba-azure-weekday', short: 'Golden + free AZ-104', title: 'Multi-Cloud Golden Batch (FREE Training: AZ-104)', cat: ['multi', 'azure'], group: 'cloud',
    banner: 'golden-az104', provider: 'Multi-Cloud', price: 120000, lump: 100000, plans: ['4 monthly instalments of PKR 30,000'], offer: 'Special offer: free AZ-104 training',
    start: null, schedule: null, duration: 'About 8 months', mode: 'Online / Onsite',
    lead: 'The Golden multi-cloud programme (AWS, Google Cloud, Alibaba Cloud) with free AZ-104 Azure Administrator training.',
    notes: ['Exam fee is not included'],
    curriculum: [...AWS_MODULES, ...AWS_CORE, ...GCP, ...ALIBABA, ...AZ104_EXTRA],
  },
  {
    slug: 'professional-freelancing', short: 'Freelancing Launchpad', title: 'Professional Freelancing Launchpad: Upwork & Fiverr', cat: ['special'], group: 'specialty',
    banner: 'freelancing', provider: 'Freelancing', price: 20000, plans: [],
    start: null, schedule: null, duration: '6 sessions', mode: 'Online',
    lead: 'Six practical sessions for beginners on winning work on Upwork and Fiverr, from profile and gig setup to client delivery.',
    audience: ['Beginners who want to start freelancing'],
    curriculum: [
      ['Session 1: Upwork fundamentals & profile', 'How Upwork works, Connects & proposals, Choosing a niche, Profile title, overview, skills & photo'],
      ['Session 2: job search & proposals', 'Search filters & keywords, Reading client requirements, Personalised proposals, Budgets, Connects & boosting'],
      ['Session 3: client conversion & growth', 'Professional communication, Pricing, milestones & contracts, Scams & account risks'],
      ['Session 4: Fiverr fundamentals & gigs', 'The gig marketplace, Niche selection, Title, category & tags, Packages, pricing & delivery time'],
      ['Session 5: Fiverr SEO & gig optimisation', 'Keyword research, Description & FAQs, Buyer requirements, Thumbnails & portfolio'],
      ['Session 6: orders & growth on Fiverr', 'Buyer messages, Custom offers & order workflow, Delivery, revisions & reviews, Fiverr policies & account safety'],
    ],
  },
  {
    slug: 'devops-engineer', short: 'Certified DevOps Engineer', title: 'Sherdil Certified DevOps Engineer', cat: ['devops'], group: 'devops',
    banner: 'devops', provider: 'DevOps', price: 90000, lump: 75000, plans: ['3 monthly instalments of PKR 30,000'],
    start: null, schedule: null, duration: 'About 4 months', mode: 'Online',
    lead: 'Linux, Git, Docker, Kubernetes, Jenkins and Ansible in one four-month DevOps programme, with a CKA/CKAD exam guide.',
    prereq: ['Basic IT knowledge', 'Networking concepts', 'A PC or laptop with 8 GB RAM and virtualization support', 'Oracle VirtualBox or VMware'],
    notes: ['Exam fee is not included'],
    curriculum: DEVOPS, outline: true,
  },
  {
    slug: 'devops-bootcamp', short: 'DevOps 1-Day Bootcamp', title: 'DevOps Engineer 1-Day Bootcamp', cat: ['devops'], group: 'devops',
    banner: 'devops-bootcamp', provider: 'DevOps', price: null, plans: [],
    start: null, schedule: null, duration: '1 day', mode: 'On demand',
    lead: 'A one-day, 80% hands-on DevOps bootcamp: Linux, Git, Jenkins, Docker, Ansible and Kubernetes. Book by email.',
    prereq: ['Basic Linux knowledge is a must', 'An understanding of DevOps concepts'],
    audience: ['Developers moving into DevOps', 'IT professionals and system administrators', 'Anyone streamlining software delivery'],
    curriculum: [
      ['Linux fundamentals', 'Working on the Linux command line'], ['Git version control', 'Branching and collaboration'],
      ['Jenkins pipeline automation', 'Building a CI/CD pipeline'], ['Docker containerization', 'Images and containers'],
      ['Ansible infrastructure automation', 'Automating server configuration'], ['Kubernetes orchestration', 'Running containers at scale'],
    ],
    bookByEmail: true,
  },
];

export const COURSE_GROUPS = {
  upcoming: { slug: 'course-category/upcoming-global-trainings', name: 'Upcoming Global Trainings', lead: 'Upcoming Sherdil IT Academy batches with real dates and fees. Check the schedule and reserve your seat.' },
  cloud: { slug: 'course-category/cloud-computing', name: 'Cloud Computing Courses', lead: 'AWS, Microsoft Azure, Google Cloud and Alibaba Cloud programmes, from single-cloud courses to the multi-cloud diploma.' },
  devops: { slug: 'course-category/devops-courses', name: 'DevOps Courses', lead: 'Linux, Git, Docker, Kubernetes, Jenkins and Ansible: the full DevOps toolchain, taught hands-on.' },
  specialty: { slug: 'course-category/cloud-speciality-courses', name: 'Cloud Speciality Courses', lead: 'Specialised practical training, including the Upwork and Fiverr freelancing launchpad.' },
};

export const PROVIDER_TAG = { aws: 'AWS', azure: 'Microsoft Azure', gcp: 'Google Cloud', alibaba: 'Alibaba Cloud', multi: 'Multi-Cloud', devops: 'DevOps', special: 'Specialty', teens: 'Teens' };

/* ---------------------------------------------------------------- people */
export const INSTRUCTORS = [
  { name: 'Muhammad Usman Khan', role: 'Managing Director · Multi-Cloud Trainer', img: 'assets/v13/people/usman-circle.webp', li: 'https://www.linkedin.com/in/muhammad-usman-khan-9350681b' },
  { name: 'Nausherwan Khan Adil', role: 'AWS Instructor', img: 'assets/img/team/Nausherwan-Khan-Adil.webp', li: 'https://www.linkedin.com/in/nausherwan-khan-adil-18382a20a' },
  { name: 'Kamil Mansoor', role: 'Azure & DevOps Instructor', img: null, li: 'https://www.linkedin.com/in/kamil-mansoor-devops' },
  { name: 'Rafay Awan', role: 'Multicloud Instructor', img: 'assets/img/team/Rafay-Awan.webp', li: 'https://www.linkedin.com/in/abdulrafay804' },
  { name: 'Areeba Farhan', role: 'Multicloud Instructor', img: null, li: 'https://www.linkedin.com/in/areeba-farhan-1b7b15157' },
  { name: 'Muhammad Farhan Khan', role: 'Multicloud Instructor', img: null, li: 'https://www.linkedin.com/in/khanmuhammadfarhan' },
  { name: 'Hassan Ahmed', role: 'Multicloud Instructor', img: 'assets/img/team/Hassan-Ahmed.webp', li: 'https://www.linkedin.com/in/hassan-ahmed-devops' },
  { name: 'Muhammad Saqib', role: 'DevOps Instructor', img: 'assets/img/team/Muhammad-Saqib-DP.webp', li: 'https://www.linkedin.com/in/muhammad-saqib-56ba08226' },
  { name: 'Shahab Sadiq', role: 'Office365 & Azure Instructor', img: 'assets/img/team/Shahab.webp', li: 'https://www.linkedin.com/in/shahabsadiq' },
];

/* Certified alumni (official success-stories table). photo = outpainted portrait where we have one */
export const STORIES = [
  ['#141', 'Muhammad Sheeraz', 'AWS Certified Solutions Architect - Associate', 'May 2026', null],
  ['#140', 'Muhammad Immaduddin', 'Certified Kubernetes Administrator (CKA)', 'June 2025', 'm-immaduddin'],
  ['#139', 'Muhammad Arbab Tariq', 'AWS Certified Solutions Architect - Associate', 'May 2025', 'arbab-tariq'],
  ['#138', 'Zohaib Ijaz', 'AWS Certified Solutions Architect - Associate', 'December 2024', 'zohaib-ijaz'],
  ['#137', 'Muhammad Immad Uddin', 'AWS Certified Solutions Architect - Associate', 'July 2023', 'm-immad-uddin'],
  ['#136', 'Amin Lodhi', 'AWS Certified Solutions Architect - Associate', 'June 2023', 'amin-lodhi'],
  ['#130', 'Mohamed Zuber Khatib', 'Google Cloud Certified Associate Cloud Engineer', 'January 2023', 'm-zuber-khatib'],
  ['#127', 'Hassan Kamal', 'AWS Certified Solutions Architect - Associate', 'October 2022', 'hassan-kamal'],
  ['#124', 'Bilal', 'AWS Certified Developer - Associate', 'June 2022', 'bilal-aws30'],
  ['#123', 'Muhammad Siddiqui', 'AWS Certified Solutions Architect - Associate', 'April 2022', 'm-siddiqui'],
  ['#122', 'Khawaja Waqas Raheel', 'AWS Certified Solutions Architect - Associate', 'April 2022', 'waqas-raheel'],
  ['#120', 'Muhammad Naeem Aziz', 'AWS Certified Cloud Practitioner', 'February 2022', 'muhammad-naeem'],
  ['#118', 'Muhammad Usman Siddiqui', 'Microsoft Certified: Azure Security Engineer Associate', 'December 2021', 'm-u-siqqiqui'],
  ['#116', 'Zeeshan Abbas Dawoodani', 'AWS Certified Solutions Architect - Associate', 'December 2021', 'zeeshan-abbas'],
  ['#115', 'Muhammad Shahwar Shamim', 'AWS Certified Solutions Architect - Associate', 'December 2021', 'm-shahwar'],
  ['#114', 'Mohamed Zuber Khatib', 'AWS Certified Solutions Architect - Associate', 'December 2021', 'zuber-khatib'],
  ['#112', 'Muhammad Sameer', 'AWS Certified Solutions Architect - Associate', 'November 2021', 'm-sameer'],
  ['#112', 'Fawad Aslam', 'AWS Certified Solutions Architect - Associate', 'December 2021', 'fawad-aslam'],
  ['#111', 'Kashif Mehmood', 'Microsoft Certified: Azure Security Engineer Associate', 'July 2021', 'kashif-mehmood'],
  ['#110', 'Kashif Mehmood', 'Microsoft Certified: Azure Administrator Associate', 'July 2021', 'kashif-mehmood2'],
  ['#109', 'Muhammad Saad Khan', 'Microsoft Certified: Azure Administrator Associate', 'October 2021', 'm-saad-azure'],
  ['#108', 'Muhammad Sarhan Aashir', 'Microsoft Certified: Azure Administrator Associate', 'October 2021', 'm-sarhan-azure'],
  ['#107', 'Hasan Jamal', 'AWS Certified Solutions Architect - Associate', 'October 2021', 'hasan-jamal'],
  ['#106', 'Syed Jafri', 'AWS Certified Solutions Architect - Associate', 'September 2021', 'syed-jafri'],
  ['', 'Muhammad Saeed', 'AWS Certified Solutions Architect - Associate', 'September 2020', 'muhammad-saeed'],
  ['', 'Muhammad Usman Siddiqui', 'Microsoft Certified: Azure Administrator Associate', '', 'm-usman-siddiqui'],
  ['', 'Muhammad Azam', 'AWS Certified Solutions Architect - Associate', 'August 2021', 'm-azam-aws21'],
  ['', 'Hassan Ali Jauhar', 'AWS Certified Solutions Architect - Associate', 'September 2021', 'hassan-ali-jauhar'],
  ['', 'SM Qamar Shamim', 'Alibaba Cloud Certified Associate (ACA) Cloud Computing', '', 'sm-qamar-shamim'],
  ['', 'Muhammad Saad Khan', 'AWS Certified Solutions Architect - Associate', 'October 2021', 'muhammad-saad-khan'],
  ['', 'Muhammad Rashid', 'AWS Certified Solutions Architect - Associate', 'June 2021', 'muhammad-rashid'],
  ['', 'Muhammad Yaqoob', 'AWS Certified Solutions Architect - Associate', 'July 2021', 'm-yaqoob'],
  ['', 'Azhar Niaz', 'AWS Certified Solutions Architect - Associate', 'May 2021', 'azhar-niaz'],
];

/* ---------------------------------------------------------------- clients */
export const CLIENTS = [
  // [name, local logo or null, region]
  ['Codup', 'codup', 'south-asia'], ['Corvit', 'corvit', 'south-asia'], ['Core Technologies', 'core-technologies', 'north-america'],
  ['Code Creators', 'codecreator', 'north-america'], ['Data Beavers', 'datbeavers', 'north-america'], ['epay', 'epay', 'europe'],
  ['Jared James', 'jared-james', 'north-america'], ['VaporVM', 'vaporvm', 'mena'], ['Viftech', 'viftech', 'south-asia'],
  ['Speedy Automation', 'speedy', 'south-asia'], ['Garranto Academy', 'garranto-malaysia-logo-150x150-1', 'south-asia'],
  ['Alibaba Cloud', 'ALIBABA-CLOUD-ACADEMY', 'south-asia'],
  ['CMS', 'cms', null], ['Gurus', 'gurus', null], ['Logi Unlimited', 'logiunlimited', null], ['Smiles', 'smiles', null],
  ['Vital Soft', 'vital-soft', null], ['Wallsoft', 'wallsoft', null], ['Xynd Tech', 'xynd-tech', null],
];
export const CLIENT_NAMES = ['AALogics', 'Astaa', 'Astera', 'Credit Book', 'Digicop', 'Dot & Line', 'Hefazat Technologies', 'Hilton Pharma', 'Indolj', 'Innovative Pvt Ltd', 'KE', 'Matrix Systems', 'MeatOne', 'Mobitising', 'Net2Apps', 'Qi Card', 'Redtone', 'Safepay', 'Sasta Ticket', 'SmartHCM', 'Sofdigital Systems', 'The Citizens Foundation', 'TPS', 'Money Flex', 'Alramly', 'Bahrain Airport Service', 'Etisalcom', 'iERP', 'Indigo Gulf Computers', 'ivolve', 'King Saud Medical City', 'Megamind', 'Ofoq Consulting', 'Pentagram', 'Sowaan', 'Wajda Group', 'Wide Horizon', 'BraunAbility', 'Emplifi', 'Femispace', 'Homie.ca', 'Rawcaster', 'Smart Cloud Solution', 'Blue Arrow Latam', 'Crofti Innovation Consulting', 'Sanofi', 'Xyno Tech Ltd', 'Zadel Property Education'];
export const PARTNERS = [
  ['Alibaba Cloud Academy', 'ALIBABA-CLOUD-ACADEMY'], ['CompTIA Authorized Partner', 'comptia-authorize'], ['P@SHA', 'pasha'], ['Garranto Academy', 'garranto-malaysia-logo-150x150-1'], ['Sharjah', 'Sharjah-1'],
];

/* ---------------------------------------------------------------- FAQs (official FAQ page) */
export const FAQS = [
  ['Courses', 'What is the difference between an individual cloud course and a Multi-Cloud course?', 'Individual cloud training prepares you to work on one cloud vendor of your choice. Multi-Cloud training builds skills across Microsoft Azure, AWS, Google Cloud and Alibaba Cloud.'],
  ['Courses', 'What makes Sherdil IT Academy different?', 'Sherdil focuses only on Multi-Cloud and DevOps. Every instructor has real working experience, and each student gets individual support and their own lab account.'],
  ['Courses', 'Which course fits me: AWS, Google Cloud, Azure or Alibaba Cloud?', 'AWS is growing fastest, Microsoft and Google are strong in enterprise cloud, and Alibaba Cloud suits start-ups and small businesses. Because you cannot know which cloud your future employer or client uses, we recommend becoming a market-ready Multi-Cloud professional.'],
  ['Courses', 'I am a Network or System Administrator. What career options do I have?', 'Administrators can secure, scale and automate company systems in the cloud. After a 6 to 8 month Multi-Cloud course you can work with Multi-Cloud, including freelancing on Fiverr and Upwork. Azure is included in the 8-month programme.'],
  ['Getting started', 'I am new to IT. Can I join?', 'Yes. There is no eligibility requirement. If you are completely new, first cover Network & IT fundamentals, CCNA (training only) and server administration. MCSA and Linux+ / RHCSA are recommended alongside the Multi-Cloud course.'],
  ['Getting started', 'Who is the right fit for these courses?', 'There are no eligibility rules. A basic understanding of computers and networking is enough, and non-technical people can join too.'],
  ['Getting started', 'I am already an admin or developer but new to cloud. Is this for me?', 'Yes, and now is a good time. Companies are moving to Multi-Cloud, and cloud skills protect your job. Remote work during COVID-19 showed how much businesses rely on cloud infrastructure.'],
  ['Getting started', 'Who are these courses not suitable for?', 'Technical sales, sales and marketing, CTOs, directors, project managers and anyone not involved in day-to-day operations. For them we recommend AWS Cloud Practitioner instead.'],
  ['Classes & labs', 'How are online lectures delivered?', 'Live, instructor-led training on Google Meet. Every session is recorded and available on the LMS.'],
  ['Classes & labs', 'Can I ask questions after class hours?', 'Yes. You can reach the team through several contact channels after class.'],
  ['Classes & labs', 'What course material do I get?', 'Slides, videos, audio, practice questions, deployment scenarios and more.'],
  ['Classes & labs', 'Do I get hands-on labs and cloud accounts?', 'Yes. Each student gets a cloud account user, with access during the class and for two more days afterwards. Labs are on the academy account, so you do not need your own account until training is complete.'],
  ['Classes & labs', 'Is there an extra charge for AWS, Google Cloud or Azure labs?', 'No. Lab access is included in the course fee.'],
  ['Classes & labs', 'What if I miss a session?', 'Recorded videos and audio on the LMS cover any missed class or lab.'],
  ['Fees & policies', 'What are the payment terms?', 'You can pay in one lump sum or in monthly instalments: 3 for 4-month courses, 5 for 6-month programmes and 6 to 7 for 8-month programmes.'],
  ['Fees & policies', 'Is the certification exam fee included?', 'No. Exam fees are separate and paid to the exam provider. International exams are taken at any Pearson VUE testing centre.'],
  ['Fees & policies', 'What if I leave or pause in the middle of a course?', 'After payment, the academy deducts the fee for classes attended and refunds the rest. Instalment payers whose payments do not exceed the attended classes are not refunded. See the Student Terms & Conditions.'],
  ['Fees & policies', 'Can I put my course on hold?', 'If an emergency stops a student who has paid in full, they can transfer once to an upcoming batch, with LMS access paused until it starts. Absent students with outstanding fees are not eligible for a hold or refund.'],
  ['Fees & policies', 'Does the training guarantee a job?', 'No. The training prepares you for certification exams. With your consent, graduate profiles may be shared with companies that approach the academy.'],
  ['Fees & policies', 'How long are the programmes?', 'Single cloud and DevOps (AWS, Azure): 4 months. Google Cloud and Alibaba Cloud: 1.5 months. Multi-Cloud (AWS, GCP, Alibaba): 6 months. Multi-Cloud with Azure AZ-104: 8 months, when offered.'],
];

/* ---------------------------------------------------------------- case studies (paraphrased) */
export const CASES = [
  ['i-users', 'Multi-Cloud & DevOps consultation', 'A mid-sized IT company had slow deployments and weak collaboration between teams.', 'A complimentary 8-hour consultation to plan their multi-cloud and DevOps practices.'],
  ['i-target', 'AIOps & MLOps consultation', 'The team needed faster cloud troubleshooting and alert investigation.', 'AI-assisted analysis of observability data to find root causes sooner.'],
  ['i-terminal', 'DevOps consultation & troubleshooting', 'A four-tier social media application had to move from Amazon EKS to Amazon ECS.', 'Moved from a Network Load Balancer to an Application Load Balancer with host-based routing and deployed on ECS.'],
  ['i-cloud', 'Multi-cloud migration', 'An e-commerce business faced downtime and scalability limits.', 'End-to-end migration across AWS, Microsoft Azure, Google Cloud, Alibaba Cloud and Huawei Cloud.'],
  ['i-shield', 'Multi-cloud infrastructure for healthcare', 'A healthcare institution had to secure patient data under compliance rules.', 'Deployment across providers with provisioning, scaling, monitoring and automation.'],
  ['i-shield', 'Security audit', 'A financial services firm had outdated security controls.', 'An AWS security assessment by certified AWS security professionals.'],
  ['i-trend', 'Cost optimisation', 'A growing start-up had high cloud spend.', 'Usage analysis, auto scaling, reserved instances, cost allocation tags and data-transfer optimisation.'],
  ['i-clock', 'Day-to-day maintenance', 'A multinational company faced frequent downtime.', 'Monitoring, performance and security work, backup and disaster recovery, cost optimisation and 24/7 support.'],
  ['i-user', 'Single Sign-On integration', 'Logins were complex and time-consuming.', 'SSO for centralised, simpler access control.'],
  ['i-layers', 'Hybrid deployment', 'A company wanted to move to the cloud gradually while keeping control of sensitive data.', 'A blend of on-premises and cloud infrastructure.'],
  ['i-building', 'SAP on AWS', 'SAP processes were inefficient.', 'AWS infrastructure for SAP workloads.'],
  ['i-rocket', 'Lift & shift', 'An e-commerce business could not scale its infrastructure.', 'Migrated applications and data with minimal disruption.'],
  ['i-cap', 'Corporate training programmes', 'Teams needed current cloud skills.', 'Programmes in cloud security, DevOps and automation, multi-cloud certification and big data.'],
];
export const CASE_CLIENTS = [
  ['BraunAbility', 'An app for their truck drivers across Canada, built on Microsoft Hyper-V, AWS, RDS and a pfSense firewall.'],
  ['Code Creators', 'A dedicated virtual server and SharePoint environment for 100+ remote software developers.'],
  ['The Soft Pak Software Solutions', 'An AWS cloud security audit with recommendations, using Cognito, Config, Trusted Advisor, Detective and AWS Firewall.'],
  ["Indigo Computer's", 'AWS infrastructure migration and re-architecture with EC2, CloudFormation and Elastic Beanstalk.'],
  ['Safepay', 'Migration of a microservice architecture from Google Cloud to AWS (EKS, VPC, VPN gateway, ECS) with minimal downtime.'],
];

/* ---------------------------------------------------------------- updates (blog, page 1) */
export const UPDATES = [
  ['Multi-Cloud Certification Path 2026: AWS, Google Cloud and Alibaba Cloud Roadmap for Pakistani Engineers', '2026-10-27', 'multi-cloud-certification-path', 'Certifications'],
  ['Online IT Courses in Pakistan 2026: Certified Programs with Live Classes & Fees', '2026-10-21', 'online-it-courses-in-pakistan', 'IT Courses & Training'],
  ['Cyber Security Courses in Karachi 2026: Fees, Duration & Which One to Choose', '2026-10-17', 'cyber-security-courses-in-karachi', 'IT Courses & Training'],
  ['CISA Certification in Pakistan 2026: Fees, Eligibility & Training in Karachi', '2026-10-13', 'cisa-certification-in-pakistan', 'Certifications'],
  ['5 Best Cloud Security Certifications in Pakistan for 2026', '2026-08-15', '5-best-cloud-security-certifications-in-pakistan-for-2026', 'Certifications'],
  ['How to Choose the Best DevOps Course in Karachi in 2026', '2026-08-08', '7-best-devops-courses-in-karachi-with-proven-2026-pay', 'DevOps & Kubernetes'],
  ['How to Easily Pass the AWS Solutions Architect Associate in Pakistan (2026)', '2026-08-03', 'how-to-easily-pass-the-aws-solutions-architect-associate-in-pakistan-2026', 'Certifications'],
  ['CKA vs CKAD: Everything You Need to Know Before Getting Kubernetes Certified', '2026-07-29', 'kubernetes-certification-pakistan-cka-vs-ckad', 'DevOps & Kubernetes'],
  ['Free IT courses in Karachi 2026: 15 genuine options that actually teach you something', '2026-07-24', 'free-it-courses-in-karachi', 'IT Courses & Training'],
];

/* ---------------------------------------------------------------- gallery albums (local photos) */
export const ALBUMS = [
  ['ITCN Asia 2024, Lahore', 2024, ['itcn-2024-a', 'itcn-2024-b', 'itcn-2024-c']],
  ['7th Anniversary & Annual Students Meetup 2024', 2024, ['anniv7-group', 'anniv7-award', 'anniv7-award-b']],
  ['Annual Lunch & Award Distribution 2024', 2024, ['award-lunch-2024-a', 'award-lunch-2024-b', 'award-plaques']],
  ['6th Anniversary & Annual Students Meetup 2023', 2023, ['anniv6-stage', 'anniv6-award', 'anniv6-meet', 'anniv6-speaker']],
  ['GITEX Dubai 2022', 2022, ['gitex-2022-a', 'gitex-2022-b']],
  ['MOU with Sherdil Cloud 2022', 2022, ['mou-2022-a', 'mou-2022-b']],
  ['1st Annual Students Meetup, October 2020', 2020, ['meetup-2020']],
  ['AWS Session at 10Pearls, July 2019', 2019, ['training-10pearls-a', 'training-10pearls-b', 'training-10pearls-c']],
  ['AWS Meetup at Habib University 2019', 2019, ['aws-meetup-habib-2019', 'panel-habib-2019']],
  ['How it started, 2017', 2017, ['campus-2017', 'lab-2017-a', 'lab-2017-b', 'class-whiteboard-2017']],
];

/* ---------------------------------------------------------------- co-learning packages */
export const PACKAGES = [
  { name: 'Bronze', track: 'Self-learning track', price: 20000, min: '6 months', items: ['Full e-learning platform access', 'AWS & Google Cloud accounts', 'Self-assigned co-learning tasks', 'Senior mentorship & guidance', 'Google Cloud fair-use limit: $40', 'Certificate of completion', 'Internship letter after 6 months', 'Dubai company certificate after 6 months*'] },
  { name: 'Silver', track: 'Training & learning track', price: 25000, min: '4 months', items: ['AWS & Google Cloud live training', 'Full e-learning platform access', 'Cloud accounts during class hours', 'Senior mentorship & guidance', 'Google Cloud fair-use limit: $30', 'Certificate of completion', 'Dubai company certificate after 6 months*'] },
  { name: 'Golden', track: 'Internship track', price: 30000, min: '6 months', featured: true, items: ['Full e-learning platform access', 'AWS & Google Cloud accounts', 'Self-assigned co-learning tasks', 'Project-aligned practical tasks', 'Senior mentorship & guidance', 'Google Cloud fair-use limit: $60', 'Certificate of completion', 'Internship letter after 6 months', 'Dubai company certificate after 6 months*'] },
  { name: 'Online', track: 'Labs only', price: 25000, min: null, items: ['24-hour cloud lab access', 'AWS lab account for practice', 'One cloud account at a time (switch AWS / GCP)', 'Full e-learning platform access', 'Online mentorship, up to 30 minutes twice a week'] },
];
