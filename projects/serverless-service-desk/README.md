
# AWS Serverless Service Desk

## Project Overview

The AWS Serverless Service Desk is a functional,
cloud-native application designed to demonstrate
serverless architecture, secure API integration,
identity management, persistent data storage,
and operational monitoring.

The application allows authenticated users to create,
retrieve, update, and delete service requests through
a browser-based dashboard.

## Live Demonstration

https://mpochiro.github.io/aws-solutions-portfolio/

The portfolio is publicly accessible. Live service
desk operations require an authorized demonstration
account.

## Business Scenario

A small or growing organization requires a centralized
service request management platform without the
operational overhead of maintaining traditional
application servers.

The solution must provide:

- Secure user authentication
- Persistent service request storage
- On-demand application execution
- RESTful API access
- Operational visibility
- Low infrastructure management overhead

## Architecture

GitHub Pages hosts the HTML, CSS, and JavaScript
frontend.

Amazon Cognito provides user authentication using
OAuth 2.0 authorization code flow with PKCE.

Amazon API Gateway exposes REST endpoints and
validates authentication tokens through a Cognito
user pool authorizer.

AWS Lambda executes Python application logic,
validates incoming requests, and communicates
with Amazon DynamoDB.

Amazon DynamoDB provides persistent NoSQL storage
for service requests.

AWS IAM controls resource access for the Lambda
execution role.

Amazon CloudWatch provides application logging
with configured log retention.

## AWS Services

| Service | Responsibility |
| --- | --- |
| Amazon Cognito | Authentication and identity |
| Amazon API Gateway | REST API and authorization |
| AWS Lambda | Serverless application logic |
| Amazon DynamoDB | Persistent NoSQL storage |
| AWS IAM | Resource permissions |
| Amazon CloudWatch | Logging and observability |

## API Endpoints

| Method | Endpoint | Operation |
| --- | --- | --- |
| POST | /requests | Create a service request |
| GET | /requests | Retrieve service requests |
| GET | /requests/{requestId} | Retrieve one request |
| PATCH | /requests/{requestId} | Update request status |
| DELETE | /requests/{requestId} | Delete a request |

## Security Architecture

The application implements:

- HTTPS communication
- Cognito user pool authentication
- OAuth 2.0 authorization code flow with PKCE
- Token-based API authorization
- Restricted user registration
- Resource-scoped IAM permissions
- API Gateway throttling
- Restricted CORS configuration
- Backend input validation
- Safe frontend rendering of user-provided content
- Explicit CloudWatch log retention

Application credentials and authentication tokens
are not intended to be stored in source control.

## Architectural Decisions

### Serverless Compute

AWS Lambda was selected instead of EC2 to eliminate
server provisioning and operating system maintenance.

### NoSQL Storage

DynamoDB was selected because the application uses
straightforward request-based data access patterns
and does not require relational joins.

### Managed Authentication

Amazon Cognito was selected to avoid implementing
and maintaining a custom password and identity system.

### REST API

API Gateway provides a managed interface between
the frontend and backend, including authorization
and request throttling.

### Static Frontend Hosting

GitHub Pages provides a lightweight hosting solution
for the portfolio without requiring a dedicated
application server.

## AWS Well-Architected Considerations

### Operational Excellence

CloudWatch logging supports troubleshooting and
operational visibility.

### Security

Managed authentication, IAM permissions, encrypted
transport, and API authorization protect application
resources.

### Reliability

Managed AWS services reduce infrastructure management
requirements and provide built-in service resilience.

### Performance Efficiency

Lambda and DynamoDB support variable application
demand without manually provisioning application
servers.

### Cost Optimization

Serverless compute, disabled API caching, request
throttling, and configured log retention help
control unnecessary infrastructure expenses.

### Sustainability

On-demand application execution reduces the need
for continuously running application servers.

## Validation

The project was tested for:

- Backend CRUD operations
- Persistent database storage
- Authentication and sign-out
- API Gateway integration
- Browser-based CRUD operations
- Unauthorized API access rejection
- Invalid token rejection
- CORS behavior
- IAM configuration
- Logging configuration

## Current Limitations

This application is a controlled demonstration,
not a production multi-tenant service desk.

Authenticated demonstration users share access
to the demonstration request dataset.

The frontend currently displays the initial
batch of service requests.

Infrastructure was configured manually rather
than through infrastructure as code.

Only synthetic demonstration data should be used.

## Future Enhancements

- Infrastructure as code using AWS CDK or Terraform
- Role-based access control
- Per-user or per-tenant data isolation
- Automated CI/CD testing
- Full API pagination
- CloudWatch dashboards and alarms
- Automated backup and recovery validation
- Additional API abuse protection
- Automated security testing

## Technologies

- Python
- JavaScript
- HTML5
- CSS3
- REST APIs
- OAuth 2.0
- Git
- GitHub Pages
- Amazon Web Services

## Author

Michael Pochiro

AWS Certified Solutions Architect - Associate
AWS Certified Cloud Practitioner

Built as part of an AWS Solutions Architecture
portfolio demonstrating practical cloud design,
implementation, security, and troubleshooting.
