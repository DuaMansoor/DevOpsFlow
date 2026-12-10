
# DevOpsFlow

## Project Overview

DevOpsFlow is a DevOps automation and monitoring
platform that integrates CI/CD, Docker and Kubernetes
into a centralized web dashboard.

The project demonstrates modern software development
practices, automated testing, continuous integration,
continuous delivery, containerization and live
infrastructure monitoring.

## Key Features

- User authentication and session management
- Centralized and responsive web dashboard
- Backend REST API integration
- MongoDB database integration
- Automated CI/CD pipeline using Jenkins
- Automatic GitHub-based build triggering
- Frontend and backend code validation
- Automated Docker image building and deployment
- Automated Kubernetes deployment
- Kubernetes scaling and self-healing
- Live Jenkins build history
- Live Jenkins monitoring
- Live Kubernetes monitoring
- Secure read-only Kubernetes access
- Automatic Kubernetes credential renewal

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Frontend build tool |
| Tailwind CSS | User interface styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB | Database management |
| GitHub | Version control and collaboration |
| Jenkins | CI/CD automation |
| Docker | Application containerization |
| Docker Compose | Multi-container deployment |
| Kubernetes | Container orchestration |
| Minikube | Local Kubernetes cluster |
| Nginx | Web server |
| PowerShell | Automation scripting |

## Team Members and Responsibilities

DevOpsFlow is a collaborative academic group project.
The development responsibilities are divided among
three team members.

### Member 1 — Dua

Frontend Development 

Responsibilities:

- Frontend development using React and Vite
- Dashboard design and implementation
- User interface and responsive design
- Sidebar navigation and page management
- Frontend component development
- Frontend and backend integration
- Team coordination and project integration
- Code review and collaboration

Development branch:

    feature/frontend-dashboard

### Member 2 — Tasbiha

Backend and Database Development

Responsibilities:

- Backend development using Node.js and Express.js
- REST API development
- MongoDB database configuration and integration
- User registration and authentication
- Login and logout functionality
- Session management and authentication middleware
- Backend application logic
- Backend error handling and API integration

Development branch:

    feature/backend-setup

### Member 3 — Eiman

CI/CD Automation and Kubernetes Integration

Responsibilities:

- Jenkins installation and configuration
- CI/CD pipeline development
- Automatic GitHub-based build triggering
- Automated frontend and backend code validation
- Docker image building and deployment automation
- Kubernetes cluster configuration
- Automated Kubernetes application deployment
- Kubernetes scaling and self-healing
- Live Jenkins monitoring integration
- Live Kubernetes monitoring integration
- Secure credential management and renewal
- Integration testing and technical documentation

Development branch:

    feature/jenkins-setup

## Project Structure

    DevOpsFlow/
    ├── backend/
    ├── frontend/
    ├── demo-app/
    ├── docker/
    ├── jenkins/
    ├── kubernetes/
    ├── docs/
    ├── compose.yaml
    ├── compose.kubernetes.yaml
    ├── Jenkinsfile
    └── README.md

## System Architecture

    Frontend Dashboard
            |
            v
      Express Backend
            |
      +-----+-----+
      |     |     |
      v     v     v
    MongoDB Jenkins Kubernetes

The frontend communicates with the backend
to retrieve application and monitoring information.

The backend handles authentication, database
operations and communication with the Jenkins
and Kubernetes APIs.

## CI/CD Workflow

    GitHub
       |
       v
    Jenkins
       |
       v
    Automated Testing
       |
       v
    Docker Image Building
       |
       +---------------------+
       |                     |
       v                     v
    Docker Compose       Kubernetes
       |                     |
       v                     v
    DevOpsFlow Website   Demo Application

Jenkins automatically detects new code changes,
performs code validation, builds Docker images
and deploys the applications.

The DevOpsFlow dashboard retrieves live Jenkins
and Kubernetes monitoring information through
authenticated backend APIs.

## Application URLs

| Application | URL |
|---|---|
| DevOpsFlow Website | http://localhost:8080 |
| Backend | http://localhost:5000 |
| Jenkins | http://localhost:9090 |
| Backend Health | http://localhost:5000/api/health |
| Jenkins API | http://localhost:8080/api/jenkins/builds |
| Kubernetes API | http://localhost:8080/api/kubernetes/overview |

The Kubernetes demo application URL is generated
using the following command:

    minikube service devopsflow-demo-service --url

## Required Software

- Git
- Node.js and npm
- Java
- Jenkins
- Docker Desktop
- kubectl
- Minikube
- Windows PowerShell

## Technical Documentation

Detailed documentation is available in the
docs directory.

### CI/CD and Kubernetes Integration

Prepared by Eiman — Member 3.

[CI/CD and Kubernetes Integration Documentation](docs/EIMAN_MEMBER_3_CICD_KUBERNETES.md)


## Security

The project implements security measures including:

- User authentication
- Protected backend API endpoints
- Dedicated read-only Jenkins access
- Kubernetes Role-Based Access Control (RBAC)
- HTTPS certificate verification
- Secure credential storage
- Temporary Kubernetes authentication tokens
- Automatic credential renewal

Passwords, authentication tokens, environment
secrets and generated credentials must never
be committed to the repository.

## Testing

The project demonstrates the following tests:

- User authentication testing
- Frontend functionality testing
- Backend API testing
- Frontend ESLint validation
- Backend JavaScript syntax validation
- Frontend production build testing
- Jenkins pipeline execution
- Automatic GitHub build triggering
- Pipeline failure handling
- Docker deployment testing
- Kubernetes deployment testing
- Automatic application version updates
- Kubernetes scaling and self-healing
- Live dashboard monitoring
- Kubernetes permission validation
- Secure API connectivity
- Automatic credential renewal

## Current Limitations

- The project is designed for a local development
  environment.
- Kubernetes monitoring provides read-only access.
- Some existing Pipelines and Containers
  functionality remains simulated.
- Jenkins, Docker Desktop and Minikube must
  be running for complete functionality.
- Kubernetes monitoring focuses on the demo
  application resources.
- Backend automated pipeline testing currently
  focuses on JavaScript syntax validation.
- The project has not been validated in a
  production cloud environment.

## Future Improvements

- Cloud-based application deployment
- GitHub webhook integration
- Live Docker container monitoring
- Comprehensive automated unit testing
- Real-time infrastructure alerts
- Prometheus and Grafana integration
- Advanced role-based access management
- Production Kubernetes deployment

## Project Status

The project integrates frontend development,
backend development, database management,
CI/CD automation, Docker containerization,
Kubernetes orchestration and live infrastructure
monitoring.

Core application functionality and CI/CD
integration have been implemented and locally
tested.

## Acknowledgements

DevOpsFlow is developed as a collaborative
academic group project.

Each team member contributes to a different
area of development, and the final application
represents the combined efforts of all three
members.
