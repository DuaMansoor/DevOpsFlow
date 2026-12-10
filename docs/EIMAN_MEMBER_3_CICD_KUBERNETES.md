# DevOpsFlow — CI/CD and Kubernetes Integration

**Prepared by:** Eiman

**Team Member:** Member 3

**Role:** CI/CD Automation and Kubernetes Integration

**Project:** DevOpsFlow

---

# 1. Project Overview

DevOpsFlow is a DevOps automation and monitoring
platform that integrates GitHub, Jenkins, Docker,
and Kubernetes into a centralized web dashboard.

The project demonstrates automated software testing,
building, deployment, and infrastructure monitoring.

## 2. Member 3 Responsibilities

- Jenkins installation and configuration.
- CI/CD pipeline development.
- Automatic GitHub-based build triggering.
- Frontend and backend testing automation.
- Docker image building and container deployment.
- Kubernetes cluster configuration.
- Automated Kubernetes deployment.
- Kubernetes scaling and self-healing.
- Live Jenkins API integration.
- Live Kubernetes API integration.
- Secure authentication and credential management.
- Frontend infrastructure monitoring.
- Integration testing and documentation.

## 3. Technologies Used

| Technology | Purpose |
|---|---|
| GitHub | Source code management |
| Jenkins | CI/CD automation |
| Docker | Application containerization |
| Docker Compose | Multi-container deployment |
| Kubernetes | Container orchestration |
| Minikube | Local Kubernetes cluster |
| React | Frontend dashboard |
| Vite | Frontend build tool |
| Node.js | Backend runtime |
| Express.js | Backend REST APIs |
| MongoDB | Database |
| Nginx | Demo application web server |
| PowerShell | Windows automation |
| Windows Task Scheduler | Credential renewal |

## 4. System Architecture

GitHub
  |
  v
Jenkins CI/CD Pipeline
  |
  v
Automated Testing and Building
  |
  v
Docker Images
  |
  +---------------------+
  |                     |
  v                     v
Docker Compose       Kubernetes
  |                     |
  v                     v
DevOpsFlow Website   Demo Application

The DevOpsFlow backend communicates with the
Jenkins and Kubernetes APIs to retrieve live
monitoring information.

## 5. Jenkins CI/CD Pipeline

Pipeline name: DevOpsFlow-CICD

Jenkins URL:
http://localhost:9090

Development branch:
feature/jenkins-setup

Pipeline configuration file:
Jenkinsfile

### Automatic Build Trigger

Jenkins uses Poll SCM to detect new commits
pushed to GitHub.

Polling schedule:

H/2 * * * *

Jenkins checks for repository changes approximately
every two minutes and automatically starts a build
when a new revision is detected.

### Pipeline Stages

1. Checkout
   Retrieves the latest source code from GitHub.

2. Check Tools
   Verifies that required development tools
   are available.

3. Install Dependencies
   Installs frontend and backend dependencies.

4. Test Frontend
   Checks frontend code using ESLint.

5. Test Backend
   Performs JavaScript syntax validation.

6. Build Frontend
   Creates the production frontend build.

7. Build Docker Images
   Builds the application Docker images.

8. Deploy Containers
   Refreshes Kubernetes credentials and deploys
   the Docker Compose services.

9. Verify Deployment
   Checks application and backend availability.

10. Deploy to Kubernetes
    Builds the demo application image, loads it
    into Minikube, updates the Kubernetes
    deployment, and verifies the rollout.

11. Post Actions
    Reports the final pipeline result.

If a testing stage fails, the subsequent deployment
stages are skipped.

Backend testing currently consists of syntax
validation rather than a comprehensive automated
unit testing suite.

## 6. Docker Integration

The main application runs using three containers:

- devopsflow-frontend
- devopsflow-backend
- devopsflow-mongodb

Docker Compose manages the application services.

Configuration files:

- compose.yaml
- compose.kubernetes.yaml

The additional Kubernetes Compose file provides
the backend with read-only access to Kubernetes
authentication credentials.

To check the containers:

    docker compose -p devopsflow -f compose.yaml -f compose.kubernetes.yaml ps

## 7. Kubernetes Integration

Minikube is used to provide a local Kubernetes
cluster through Docker Desktop.

Start Minikube:

    minikube start --driver=docker

Check cluster status:

    minikube status

Check Kubernetes nodes:

    kubectl --context=minikube get nodes

### Demo Application

The demo application is a lightweight HTML
website served using Nginx.

Files:

- demo-app/index.html
- demo-app/Dockerfile

Jenkins creates a unique Docker image tag for
each build.

Example:

    devopsflow-demo:build-15

Unique image tags allow Kubernetes to deploy
updated application versions.

### Kubernetes Configuration

Deployment:

    devopsflow-demo

Service:

    devopsflow-demo-service

Namespace:

    default

Default replicas:

    2

Service type:

    NodePort

Application port:

    80

NodePort:

    30080

Configuration files:

- kubernetes/deployment.yaml
- kubernetes/service.yaml
- kubernetes/dashboard-rbac.yaml

### Verify the Deployment

    kubectl --context=minikube -n default get deployment devopsflow-demo

### Verify the Pods

    kubectl --context=minikube -n default get pods -l app=devopsflow-demo

### Verify the Service

    kubectl --context=minikube -n default get service devopsflow-demo-service

### Open the Demo Application

    minikube service devopsflow-demo-service --url

Open the URL generated by Minikube in a browser.

On Windows, keep the service terminal running
while accessing the generated URL.

## 8. Automatic Kubernetes Deployment

When new code is pushed to GitHub:

1. Jenkins detects the new commit.
2. Jenkins retrieves the updated source code.
3. Automated code checks are performed.
4. A new Docker image is created.
5. The image is loaded into Minikube.
6. Kubernetes updates the deployment.
7. Kubernetes creates updated application pods.
8. The rollout is verified automatically.

This process was demonstrated by updating the
demo application from Version 1.0 to Version 2.0.

No manual Docker image build or Kubernetes
deployment was required for the version update.

## 9. Kubernetes Scaling

Kubernetes supports increasing or decreasing
the number of application replicas.

Scale up to four replicas:

    kubectl --context=minikube -n default scale deployment devopsflow-demo --replicas=4

Verify the pods:

    kubectl --context=minikube -n default get pods -l app=devopsflow-demo

Scale back to two replicas:

    kubectl --context=minikube -n default scale deployment devopsflow-demo --replicas=2

The DevOpsFlow dashboard automatically reflects
changes in the number of pods and ready replicas.

Scaling through the website itself is not enabled.

## 10. Kubernetes Self-Healing

Kubernetes automatically maintains the desired
number of application replicas.

When an application pod is manually deleted,
Kubernetes creates a replacement pod.

To demonstrate self-healing:

    kubectl --context=minikube -n default get pods -l app=devopsflow-demo

Select one demo application pod and delete it:

    kubectl --context=minikube -n default delete pod POD_NAME

Replace POD_NAME with an actual demo pod name.

Monitor recovery:

    kubectl --context=minikube -n default get pods -l app=devopsflow-demo -w

Kubernetes automatically restores the deployment
to its desired replica count.

## 11. Live Jenkins Monitoring

The DevOpsFlow website retrieves real Jenkins
build information through its backend API.

API endpoint:

    /api/jenkins/builds

The website displays:

- Build numbers.
- Build results.
- Build status.
- Build duration.
- Recent build activity.
- Build success rate.
- Links to Jenkins console output.

The Jenkins Overview and Build History pages
retrieve real build information automatically.

## 12. Live Kubernetes Monitoring

API endpoint:

    /api/kubernetes/overview

The backend retrieves Kubernetes information
using authenticated HTTPS requests.

The website displays:

- Cluster name.
- Namespace.
- Connection status.
- Total pods.
- Running pods.
- Ready replicas.
- Pod names.
- Pod status.
- Restart counts.
- Deployment names.
- Docker image versions.
- Available replicas.
- Kubernetes services.
- Service ports.
- Last updated time.

The Kubernetes Overview component refreshes
approximately every 10 seconds after each request
completes.

Live Kubernetes monitoring is available on both
the Dashboard and Deployments pages.

Monitoring is limited to the DevOpsFlow demo
application resources.

## 13. Security Implementation

### Jenkins Security

A dedicated read-only Jenkins account is used
for retrieving build information.

Jenkins credentials store sensitive values
required during deployment.

Credential IDs:

- devopsflow-mongo-password
- devopsflow-jwt-secret
- devopsflow-jenkins-api-token

Actual passwords and API tokens must never
be committed to GitHub.

### Kubernetes Security

Kubernetes Role-Based Access Control (RBAC)
is used to restrict monitoring permissions.

Service account:

    devopsflow-reader

Allowed permissions:

- Read pods.
- Read deployments.
- Read services.
- Read replica sets.

Restricted permissions:

- Delete pods.
- Modify deployments.
- Create Kubernetes resources.
- Access Kubernetes secrets.

The backend verifies Kubernetes HTTPS certificates
using the cluster CA certificate.

HTTPS certificate verification remains enabled.

### Website Security

The Jenkins and Kubernetes monitoring APIs
use the existing authentication middleware.

Only authenticated website users can access
monitoring information.

## 14. Automatic Credential Renewal

Kubernetes authentication uses temporary
service account tokens.

The credential renewal script is located at:

    kubernetes/refresh-dashboard-credentials.ps1

The script performs the following operations:

- Generates a temporary authentication token.
- Retrieves the Kubernetes CA certificate.
- Detects the Kubernetes API port.
- Updates the local credentials file.

The credentials are stored outside the repository:

    %USERPROFILE%\.devopsflow-kubernetes\config.json

The directory is mounted inside the backend
container with read-only access.

To renew credentials manually:

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\kubernetes\refresh-dashboard-credentials.ps1

Windows Task Scheduler is configured to execute
the script every 20 minutes.

Scheduled task name:

    DevOpsFlow-Kubernetes-Credentials

Verify the scheduled task:

    Get-ScheduledTaskInfo -TaskName "DevOpsFlow-Kubernetes-Credentials"

A LastTaskResult value of 0 indicates successful
execution.

The scheduled task must be configured separately
on each Windows development machine.

The computer, logged-in Windows account, and
Minikube cluster must remain available for
scheduled renewal to succeed.

## 15. Testing and Results

| Test | Reported Result |
|---|---|
| Jenkins pipeline execution | Passed |
| Automatic GitHub triggering | Passed |
| Frontend lint testing | Passed |
| Backend syntax validation | Passed |
| Frontend production build | Passed |
| Docker container deployment | Passed |
| Intentional pipeline failure | Passed |
| Automatic Kubernetes deployment | Passed |
| Application version update | Passed |
| Kubernetes scaling | Passed |
| Kubernetes self-healing | Passed |
| Read-only permission validation | Passed |
| Secure Kubernetes API access | Passed |
| Automatic credential renewal | Passed |
| Live Jenkins dashboard | Passed |
| Live Build History | Passed |
| Live Kubernetes dashboard | Passed |
| Live Deployments page | Passed |
| Automatic website refresh | Passed |

These results are based on local development
testing and manual verification.

## 16. Running the Complete Project

Required software:

- Git
- Node.js and npm
- Java
- Jenkins
- Docker Desktop
- kubectl
- Minikube
- Windows PowerShell

Before running the project:

1. Clone the repository.
2. Select the branch containing the integration.
3. Configure the required environment variables.
4. Start Docker Desktop.
5. Start Jenkins on port 9090.
6. Start Minikube using the Docker driver.
7. Configure the Jenkins pipeline and credentials.
8. Apply the Kubernetes RBAC configuration.
9. Generate Kubernetes credentials.
10. Configure scheduled credential renewal.
11. Run the Jenkins pipeline.
12. Open the DevOpsFlow website.

Do not commit local environment files, passwords,
tokens, or generated authentication credentials.

## 17. Application URLs

| Service | URL |
|---|---|
| DevOpsFlow Website | http://localhost:8080 |
| Backend | http://localhost:5000 |
| Backend Health | http://localhost:5000/api/health |
| Jenkins | http://localhost:9090 |
| Jenkins Build API | http://localhost:8080/api/jenkins/builds |
| Kubernetes API | http://localhost:8080/api/kubernetes/overview |
| Demo Application | URL generated by Minikube |

## 18. Current Limitations

- The system is designed for a local Windows
  development environment.
- Jenkins and Minikube must be running.
- Kubernetes monitoring provides read-only access.
- Kubernetes scaling is performed through kubectl.
- Some existing Pipelines and Containers page
  functionality remains simulated.
- Monitoring focuses on the demo application,
  not every resource in the Kubernetes cluster.
- Credential renewal requires local Windows
  Task Scheduler configuration.
- Automatic GitHub triggering uses polling
  rather than public webhook integration.
- The system has not been validated as a
  production cloud deployment.

## 19. Future Improvements

- GitHub webhook integration.
- Cloud-based Jenkins deployment.
- Production Kubernetes cluster deployment.
- Prometheus and Grafana monitoring.
- Real-time notifications.
- Comprehensive automated unit testing.
- Live Docker container monitoring.
- Persistent pipeline configuration.
- Secure role-based infrastructure management.

## 20. Conclusion

The DevOpsFlow project demonstrates the integration
of continuous integration, continuous delivery,
containerization, container orchestration,
infrastructure monitoring, and security.

Jenkins automates the build, testing, and deployment
process, while Docker and Kubernetes provide
application deployment and management.

The DevOpsFlow dashboard provides live Jenkins and
Kubernetes monitoring through authenticated APIs.

The implemented system demonstrates automatic
deployment, scaling, self-healing, and infrastructure
monitoring within a local development environment.
