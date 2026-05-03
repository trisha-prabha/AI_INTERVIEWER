/**
 * Question bank keyed by exact role labels used in the app (Dashboard / Profile).
 * Each role has easy / medium / hard buckets with EXACTLY 5 strings so sessions
 * can request up to 5 questions per difficulty without running short.
 */
export const QUESTION_BANK = {
  "MERN Stack Developer": {
    easy: [
      "What are the main parts of the MERN stack and what is each responsible for?",
      "What is the difference between SQL and MongoDB for a MERN app?",
      "How does Express.js relate to Node.js in a typical API?",
      "What is CORS and why does it matter for a React app calling an API?",
      "What is environment configuration (.env) used for in Node backends?",
    ],
    medium: [
      "How would you structure routes and controllers in a medium-sized Express API?",
      "Explain JWT-based auth at a high level in MERN.",
      "How do you handle validation for API requests in Express?",
      "What strategies do you use to avoid prop-drilling in a large React app?",
      "How would you deploy a MERN application with separate frontend and API?",
    ],
    hard: [
      "Design a scalable folder structure for a MERN monorepo serving web and mobile clients.",
      "How would you implement real-time features (e.g. notifications) in MERN?",
      "Explain trade-offs between server-side rendering (e.g. Next) vs CRA/Vite SPA for MERN.",
      "How do you secure a MERN API against common web vulnerabilities (OWASP top concerns)?",
      "Walk through how you would debug a production memory leak in a Node API.",
    ],
  },

  "MEAN Stack Developer": {
    easy: [
      "What does MEAN stand for and what is each layer’s role?",
      "What is Angular’s main building block compared to a React component?",
      "What is MongoDB and why is it often paired with Node?",
      "What is npm and how is it used in a MEAN workflow?",
      "What is a RESTful resource in the context of Express?",
    ],
    medium: [
      "How does dependency injection in Angular help large applications?",
      "Compare RxJS Observables to Promises for HTTP calls in Angular.",
      "How would you organize Angular modules and lazy loading for performance?",
      "What is Mongoose and how does it relate to MongoDB schemas?",
      "How do you handle errors consistently across an Express API used by Angular?",
    ],
    hard: [
      "Design an end-to-end auth flow (login, refresh, roles) for MEAN with secure cookies or tokens.",
      "How would you migrate a MEAN app from a monolith API to a more service-oriented layout?",
      "Explain change detection in Angular and how you optimize it in complex views.",
      "How do you test a MEAN stack: unit vs e2e strategy?",
      "Describe scaling MongoDB and Node together under increased read load.",
    ],
  },

  "Full Stack Python": {
    easy: [
      "What is the difference between a list and a tuple in Python?",
      "What is a virtual environment and why use it?",
      "What is Django ORM at a high level?",
      "What is Flask compared to Django?",
      "What is pip used for?",
    ],
    medium: [
      "How would you structure a Django project with apps, settings, and URLs?",
      "Explain middleware in Django or Flask extensions and when you use them.",
      "How do you connect a Python backend to a PostgreSQL database?",
      "What is REST and how do you expose resources from Python?",
      "How do you handle background jobs (e.g. emails) in a Python web stack?",
    ],
    hard: [
      "Design a multi-tenant SaaS API in Python with tenant isolation.",
      "Compare async Python (FastAPI) vs threaded WSGI for I/O-heavy workloads.",
      "How would you optimize a slow ORM query path in production?",
      "Explain deployment patterns for Python web apps (containers, reverse proxy, workers).",
      "How do you secure secrets and configuration across dev/staging/prod in Python?",
    ],
  },

  "Full Stack Java": {
    easy: [
      "What is the JVM and why does Java use it?",
      "What is Spring Boot and what problem does it solve?",
      "Difference between JDK and JRE?",
      "What is Maven or Gradle used for?",
      "What is a servlet container (e.g. Tomcat) in simple terms?",
    ],
    medium: [
      "Explain dependency injection in Spring.",
      "What are Spring annotations like @RestController and @Service?",
      "How does JPA/Hibernate map Java objects to relational tables?",
      "What is a DTO and why use it in API layers?",
      "How do you handle exceptions globally in a Spring REST API?",
    ],
    hard: [
      "Design a layered architecture for a large Spring Boot monolith.",
      "How do you implement JWT or OAuth2 resource-server patterns in Spring Security?",
      "Discuss JVM tuning when you see high GC pause times in production.",
      "How would you introduce caching (Redis) in a Java full-stack app?",
      "Explain transaction boundaries and isolation levels in a service handling payments.",
    ],
  },

  "Frontend Developer": {
    easy: [
      "What is React?",
      "What is the DOM?",
      "What is the difference between let and const in JavaScript?",
      "What are components in UI frameworks?",
      "What is npm and what is package.json?",
    ],
    medium: [
      "Explain React state and props.",
      "What is the useEffect hook used for?",
      "What is the virtual DOM and why is it discussed with React?",
      "How does React decide when to re-render?",
      "What is client-side routing and name a common library?",
    ],
    hard: [
      "Explain the React reconciliation algorithm at a high level.",
      "How would you systematically optimize a slow React application?",
      "Design an accessible modal dialog: focus trap, ARIA, and keyboard support.",
      "How do you share state across a large app without excessive coupling?",
      "Compare SSR, SSG, and CSR trade-offs for a content-heavy site.",
    ],
  },

  "Backend Developer": {
    easy: [
      "What is a REST API?",
      "What is Node.js?",
      "What is Express.js?",
      "What is a relational database vs a document database?",
      "What is HTTP status code 404 vs 500?",
    ],
    medium: [
      "What is middleware in Express?",
      "Explain authentication vs authorization.",
      "What is JWT and when is it appropriate?",
      "How does HTTP caching work at a basic level?",
      "What is database indexing and why does it matter?",
    ],
    hard: [
      "Sketch a scalable backend architecture for a read-heavy API.",
      "How do you handle high traffic spikes on a stateless API?",
      "Explain microservices vs modular monolith trade-offs.",
      "How would you design idempotent payment webhooks?",
      "Discuss strategies for zero-downtime database migrations.",
    ],
  },

  "Data Scientist": {
    easy: [
      "What is supervised vs unsupervised learning?",
      "What is a training set vs a test set?",
      "What is overfitting in simple terms?",
      "What is a confusion matrix?",
      "What is pandas used for in Python?",
    ],
    medium: [
      "How do you handle missing values in a tabular dataset?",
      "Explain cross-validation and why you use it.",
      "What is feature scaling and when is it important?",
      "Compare linear regression vs logistic regression use cases.",
      "How do you communicate uncertainty in model results to stakeholders?",
    ],
    hard: [
      "How would you design an experiment to measure model lift in production?",
      "Explain bias–variance trade-off with examples.",
      "How do you detect and mitigate data leakage in model training?",
      "What is your approach to monitoring model drift over time?",
      "How would you productionize a batch scoring pipeline with quality checks?",
    ],
  },

  "Data Analyst": {
    easy: [
      "What is SQL used for?",
      "What is a primary key?",
      "What is a JOIN in SQL?",
      "What is a dashboard and who uses it?",
      "What is the difference between a metric and a dimension?",
    ],
    medium: [
      "How do you write a query to compute month-over-month revenue?",
      "What are common pitfalls when aggregating data (double counting)?",
      "How do you validate data quality before reporting?",
      "Explain cohort analysis in one paragraph.",
      "How do you visualize trends vs distributions effectively?",
    ],
    hard: [
      "How would you investigate a sudden drop in a core KPI?",
      "Design a self-serve analytics model that avoids inconsistent definitions.",
      "How do you balance statistical significance with business urgency?",
      "Explain how you’d audit an executive dashboard for correctness.",
      "How do you work with analysts and engineers on a canonical data model?",
    ],
  },

  "Machine Learning Engineer": {
    easy: [
      "What is a model artifact?",
      "What is training vs inference?",
      "What is a feature store at a high level?",
      "What is Docker used for in ML workflows?",
      "What is latency vs throughput for an ML API?",
    ],
    medium: [
      "How would you version datasets and models for reproducibility?",
      "What is CI/CD for ML and what differs from traditional software?",
      "How do you monitor predictions and inputs in production?",
      "Explain batch vs online inference trade-offs.",
      "How do you optimize model size vs accuracy for edge deployment?",
    ],
    hard: [
      "Design a safe rollout for a new model (canary, shadow, rollback).",
      "How do you handle skew between training data and live traffic?",
      "Explain GPU vs CPU serving considerations for transformers.",
      "How would you structure a multi-team ML platform (training, serving, governance)?",
      "What is your approach to explaining model decisions for regulated domains?",
    ],
  },

  "DevOps Engineer": {
    easy: [
      "What is CI/CD?",
      "What is a container?",
      "What is Git used for in DevOps?",
      "What is infrastructure as code?",
      "What is uptime and how is it measured?",
    ],
    medium: [
      "How do blue/green deployments reduce risk?",
      "What are health checks in orchestration platforms?",
      "How do secrets differ from configuration in production?",
      "Explain log aggregation and why teams centralize logs.",
      "What is a reverse proxy and a common example?",
    ],
    hard: [
      "Design a multi-region failover strategy for a stateful service.",
      "How do you approach incident response and postmortems?",
      "Compare Kubernetes networking models at a practical level.",
      "How would you secure a build pipeline against supply-chain attacks?",
      "Explain capacity planning when traffic grows 10× in a week.",
    ],
  },

  "Cloud Engineer (AWS/Azure/GCP)": {
    easy: [
      "What is an availability zone?",
      "What is object storage vs block storage?",
      "What is IAM at a high level?",
      "What is a VPC in simple terms?",
      "What is a managed database service?",
    ],
    medium: [
      "How do you design a three-tier architecture in the cloud?",
      "What is auto-scaling and what signals trigger it?",
      "Compare serverless functions vs containers for an API.",
      "How do you estimate cloud costs for a new service?",
      "What is CDN and when do you use it?",
    ],
    hard: [
      "Design a disaster recovery plan with RPO/RTO targets on a major cloud.",
      "How do you implement least-privilege across many microservices?",
      "Explain hybrid cloud networking challenges.",
      "How would you migrate an on-prem database to the cloud with minimal downtime?",
      "What is your approach to multi-cloud vs single-cloud strategy?",
    ],
  },

  "Cybersecurity Engineer": {
    easy: [
      "What is phishing?",
      "What is MFA and why is it important?",
      "What is encryption at rest vs in transit?",
      "What is a firewall?",
      "What is OWASP Top 10 at a high level?",
    ],
    medium: [
      "Explain the difference between vulnerability, threat, and risk.",
      "What is SSO and SAML or OIDC in simple terms?",
      "How do you segment a corporate network?",
      "What is a SIEM used for?",
      "How do you respond to a suspected credential leak?",
    ],
    hard: [
      "Walk through securing a public API against abuse and credential stuffing.",
      "How do you design a zero-trust architecture for remote employees?",
      "Explain supply-chain security for software builds.",
      "How would you run a tabletop exercise for ransomware?",
      "Compare detection vs prevention controls in a modern SOC.",
    ],
  },

  "Blockchain Developer": {
    easy: [
      "What is a blockchain at a conceptual level?",
      "What is a smart contract?",
      "What is Ethereum’s mainnet vs testnet?",
      "What is a wallet address?",
      "What is gas in Ethereum?",
    ],
    medium: [
      "What are common Solidity vulnerabilities (e.g. reentrancy)?",
      "How do you upgrade smart contracts safely?",
      "Explain consensus at a high level (PoW vs PoS).",
      "What is Layer 2 and why does it exist?",
      "How do you test smart contracts before mainnet?",
    ],
    hard: [
      "Design a token vesting contract and discuss edge cases.",
      "How do you minimize gas costs in a complex contract?",
      "Explain oracle risks when contracts use off-chain data.",
      "How would you audit an unfamiliar DeFi protocol?",
      "Discuss privacy vs transparency trade-offs on public chains.",
    ],
  },

  "Mobile Developer (iOS/Android)": {
    easy: [
      "What is the difference between native and cross-platform mobile apps?",
      "What is the app lifecycle at a high level?",
      "What is AsyncStorage or UserDefaults used for?",
      "What is an API a mobile app typically calls?",
      "What is deep linking?",
    ],
    medium: [
      "How do you handle offline mode and sync conflicts?",
      "Explain navigation patterns (stack, tab) in mobile apps.",
      "How do you reduce battery and network usage?",
      "What is push notification flow from server to device?",
      "How do you manage app state in a medium-sized React Native or Flutter app?",
    ],
    hard: [
      "Design a secure local storage strategy for sensitive tokens.",
      "How do you profile and fix jank on low-end Android devices?",
      "Explain app store review pitfalls and how you avoid them.",
      "How would you modularize a large mobile codebase for multiple teams?",
      "Compare Flutter/Dart vs native Swift/Kotlin for a greenfield product.",
    ],
  },

  "Game Developer": {
    easy: [
      "What is a game loop?",
      "What is a sprite?",
      "What is FPS and why does it matter?",
      "What is Unity or Unreal at a high level?",
      "What is collision detection in simple terms?",
    ],
    medium: [
      "How do you optimize draw calls or batching in a 3D scene?",
      "Explain object pooling for frequently spawned entities.",
      "What is LOD (level of detail)?",
      "How do you structure gameplay code vs engine code?",
      "What is networking lag compensation in multiplayer games?",
    ],
    hard: [
      "Design a deterministic lockstep netcode approach vs client prediction.",
      "How do you profile and fix memory fragmentation in a long-running game session?",
      "Explain content pipeline challenges for large open worlds.",
      "How would you implement an anti-cheat strategy for a competitive title?",
      "Discuss trade-offs between ECS and OOP for gameplay systems.",
    ],
  },

  "UI/UX Designer": {
    easy: [
      "What is user-centered design?",
      "Explain the difference between UI and UX.",
      "What is wireframing?",
      "What tools do you use for design and why?",
      "What is a design system and what does it typically include?",
    ],
    medium: [
      "How do you conduct user research for a new feature?",
      "Explain the design thinking process briefly.",
      "How do you improve usability of an existing product?",
      "What is accessibility in design and give two concrete examples?",
      "How do you prioritize UX issues when resources are limited?",
    ],
    hard: [
      "Design a full onboarding flow for a fintech app and justify key decisions.",
      "How would you redesign a well-known app’s core flow to reduce friction?",
      "How do you validate design decisions with qualitative and quantitative data?",
      "How do you collaborate with engineering when designs meet technical constraints?",
      "Explain how you measure success after a major UX change.",
    ],
  },

  "QA Automation Engineer": {
    easy: [
      "What is manual vs automated testing?",
      "What is a test case?",
      "What is regression testing?",
      "What is Selenium or Playwright used for?",
      "What is CI in relation to tests?",
    ],
    medium: [
      "How do you choose what to automate first?",
      "Explain page object model in UI automation.",
      "How do you handle flaky tests?",
      "What is API testing vs UI testing?",
      "How do you report and triage test failures in a pipeline?",
    ],
    hard: [
      "Design a test strategy for a microservices system with many integrations.",
      "How do you test non-functional requirements (performance, load)?",
      "Explain contract testing between services.",
      "How would you parallelize a large e2e suite safely?",
      "How do you balance coverage with execution time in CI?",
    ],
  },

  "Product Manager": {
    easy: [
      "What is a product roadmap?",
      "Who are primary stakeholders for a PM?",
      "What is an MVP?",
      "What is a user story?",
      "What is prioritization and why is it hard?",
    ],
    medium: [
      "How do you decide between build, buy, or partner?",
      "Explain OKRs vs KPIs in product work.",
      "How do you run a discovery process before committing engineering time?",
      "What frameworks do you use for prioritization (e.g. RICE) and why?",
      "How do you handle conflicting feedback from sales vs users?",
    ],
    hard: [
      "Tell me about a time you sunset a feature: data, comms, and risks.",
      "How do you align multiple teams on a single north-star metric?",
      "Design a rollout plan for a risky change affecting revenue.",
      "How do you balance tech debt requests with feature delivery?",
      "Explain how you’d validate product–market fit for a B2B tool.",
    ],
  },
};
