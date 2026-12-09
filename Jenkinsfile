
pipeline {
    agent any

    options {
        skipDefaultCheckout(true)
        disableConcurrentBuilds()
    }

    triggers {
        pollSCM('H/2 * * * *')
    }

    stages {

        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Check Tools') {
            steps {
                bat 'git --version'
                bat 'node --version'
                bat 'npm.cmd --version'
                bat 'docker --version'
                bat 'docker compose version'
                bat 'docker info'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('frontend') {
                    bat 'npm.cmd ci'
                }

                dir('backend') {
                    bat 'npm.cmd ci'
                }
            }
        }

        stage('Test Frontend') {
            steps {
                dir('frontend') {
                    bat 'npm.cmd run lint'
                    bat 'npm.cmd run test --if-present'
                }
            }
        }

        stage('Test Backend') {
            steps {
                dir('backend') {
                    powershell '''
                        $ErrorActionPreference = 'Stop'

                        Get-ChildItem -Path src -Recurse -File -Filter '*.js' |
                        ForEach-Object {
                            node --check $_.FullName

                            if ($LASTEXITCODE -ne 0) {
                                throw "JavaScript syntax check failed."
                            }
                        }

                        Write-Host "Backend syntax checks passed."
                    '''

                    bat 'npm.cmd run test --if-present'
                }
            }
        }

        stage('Build Frontend') {
            steps {
                dir('frontend') {
                    bat 'npm.cmd run build'
                }
            }
        }

        stage('Build Docker Images') {
            environment {
                MONGO_ROOT_PASSWORD = credentials('devopsflow-mongo-password')
                JWT_SECRET = credentials('devopsflow-jwt-secret')
            }

            steps {
                bat 'docker compose -p devopsflow -f compose.yaml config --quiet'
                bat 'docker compose -p devopsflow -f compose.yaml build'
            }
        }

        
        
        stage('Deploy Containers') {
            environment {
                MONGO_ROOT_PASSWORD = credentials('devopsflow-mongo-password')
                JWT_SECRET = credentials('devopsflow-jwt-secret')
                JENKINS_API_TOKEN = credentials('devopsflow-jenkins-api-token')
            }

            steps {
                bat 'kubectl --context=minikube apply -f kubernetes/dashboard-rbac.yaml'

                bat 'powershell.exe -NoProfile -ExecutionPolicy Bypass -File kubernetes/refresh-dashboard-credentials.ps1'

                bat 'docker compose -p devopsflow -f compose.yaml -f compose.kubernetes.yaml config --quiet'

                bat 'docker compose -p devopsflow -f compose.yaml -f compose.kubernetes.yaml up -d --no-build'

                bat 'docker compose -p devopsflow -f compose.yaml -f compose.kubernetes.yaml ps'

                bat 'docker exec devopsflow-backend node -e "require(\'fs\').accessSync(\'/run/devopsflow-kubernetes/config.json\'); console.log(\'Kubernetes credentials accessible\')"'
            }
        }


        stage('Verify Deployment') {
            steps {
                powershell '''
                    $ErrorActionPreference = 'Stop'

                    for ($i = 1; $i -le 12; $i++) {

                        try {
                            $backend = Invoke-RestMethod `
                                -Uri "http://127.0.0.1:5000/api/health" `
                                -TimeoutSec 5

                            $frontend = Invoke-WebRequest `
                                -Uri "http://127.0.0.1:8080/" `
                                -UseBasicParsing `
                                -TimeoutSec 5

                            if (
                                $backend.status -eq "ok" -and
                                $backend.database -eq "connected" -and
                                $frontend.StatusCode -eq 200
                            ) {
                                Write-Host "Frontend is running."
                                Write-Host "Backend is running."
                                Write-Host "MongoDB is connected."
                                Write-Host "Deployment verified successfully."
                                return
                            }
                        }
                        catch {
                            Write-Host "Waiting for application startup..."
                        }

                        Start-Sleep -Seconds 5
                    }

                    throw "Deployment health verification failed."
                '''
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                powershell '''
                    $ErrorActionPreference = "Stop"

                    $image = "devopsflow-demo:build-$env:BUILD_NUMBER"

                    Write-Host "Checking Kubernetes cluster..."
                    kubectl --context=minikube get nodes
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    Write-Host "Building demo Docker image..."
                    docker build -t $image ./demo-app
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    Write-Host "Loading image into Minikube..."
                    minikube -p minikube image load $image
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    Write-Host "Deploying application to Kubernetes..."
                    $manifest = kubectl --context=minikube set image -f kubernetes/deployment.yaml "demo-app=$image" --local -o yaml
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    $manifest | kubectl --context=minikube -n default apply -f -
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    kubectl --context=minikube -n default apply -f kubernetes/service.yaml
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    Write-Host "Verifying Kubernetes deployment..."
                    kubectl --context=minikube -n default rollout status deployment/devopsflow-demo --timeout=180s
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    kubectl --context=minikube -n default get pods -l app=devopsflow-demo
                    if ($LASTEXITCODE -ne 0) { exit 1 }

                    Write-Host "Kubernetes deployment successful!"
                '''
            }
        }
    }

    post {
        success {
            echo 'CI/CD Pipeline completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Check the console output.'
        }

        always {
            echo 'DevOpsFlow pipeline execution finished.'
        }
    }
}
