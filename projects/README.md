# AWS Serverless Service Desk

## Project Status

In Development

## Business Problem

Small and medium-sized IT service providers need a
centralized system for managing customer service requests
without maintaining dedicated application servers.

Traditional server-based applications can introduce
unnecessary infrastructure costs, maintenance requirements
and operational complexity.

## Proposed Solution

Design and implement a serverless service request
management application using AWS managed services.

The application will support creating, retrieving,
updating and deleting service requests.

## Business Objectives

- Minimize infrastructure management.
- Support variable customer demand.
- Reduce idle compute costs.
- Protect application data.
- Provide operational visibility.
- Simplify application maintenance.

## Functional Requirements

- Create service requests.
- Retrieve existing service requests.
- Update request status.
- Delete service requests.
- Assign request priority.
- Record creation and modification timestamps.

## Non-Functional Requirements

- HTTPS communication.
- Least-privilege IAM permissions.
- Persistent data storage.
- Input validation and error handling.
- Application logging and monitoring.
- Controlled infrastructure costs.
- Authentication before public write access.

## Proposed AWS Services

| Service | Purpose |
|---|---|
| Amazon API Gateway | REST API routing |
| AWS Lambda | Application logic |
| Amazon DynamoDB | Persistent storage |
| AWS IAM | Access control |
| Amazon CloudWatch | Monitoring and logging |

## Architecture Decisions

### Serverless Compute

AWS Lambda is selected to reduce server management
and support event-driven execution.

### NoSQL Database

Amazon DynamoDB is selected because the initial
application uses simple request-based access patterns
without requiring relational joins.

### API Management

Amazon API Gateway is selected to provide a managed
interface between clients and backend services.

## Security Strategy

- Use a dedicated Lambda execution role.
- Restrict permissions to required resources.
- Do not store AWS credentials in source code.
- Validate incoming application data.
- Do not expose unrestricted public write endpoints.
- Use synthetic demonstration data only.

## Cost Management

- Verify service pricing before deployment.
- Minimize requests and execution duration.
- Configure appropriate log retention.
- Monitor AWS billing and budget notifications.
- Remove unused infrastructure.
- Document resource cleanup procedures.

## Implementation Progress

- [ ] Architecture planning
- [ ] Pricing and security review
- [ ] DynamoDB table
- [ ] IAM execution role
- [ ] Lambda function
- [ ] Database integration testing
- [ ] API Gateway integration
- [ ] Authentication and usage controls
- [ ] Frontend integration
- [ ] End-to-end testing
- [ ] Architecture diagram
- [ ] Video demonstration
- [ ] Resource cleanup verification

## Explain It Simply

### Business Perspective

This application allows IT service providers to manage
customer requests without purchasing or maintaining
dedicated application servers.

### Technical Perspective

API Gateway routes HTTPS requests to Lambda functions,
which execute application logic and interact with
DynamoDB for persistent storage. IAM controls access
to resources, while CloudWatch provides operational
visibility.

## Results

Pending implementation and testing.