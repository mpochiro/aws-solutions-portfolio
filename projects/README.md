
# AWS Serverless Service Desk

## Project Status

Backend deployed and validated.
API and frontend integration in development.

## Business Problem

Small and medium-sized IT service providers need a
centralized system for managing customer service requests
without maintaining dedicated application servers.

Traditional server-based applications can introduce
unnecessary infrastructure costs, maintenance requirements,
and operational complexity.

## Proposed Solution

A serverless service request management application
using AWS managed services, supporting persistent
create, read, update, and delete operations.

## Business Objectives

- Minimize infrastructure management.
- Support variable customer demand.
- Reduce idle compute costs.
- Protect application data.
- Provide operational visibility.
- Simplify application maintenance.

## AWS Services

| Service | Purpose | Status |
|---|---|---|
| Amazon DynamoDB | Persistent storage | Deployed |
| AWS Lambda | Python application logic | Deployed |
| AWS IAM | Access control | Configured |
| Amazon CloudWatch | Monitoring and logging | Configured |
| Amazon API Gateway | REST API routing | Planned |

## Backend Source Code

[View Python implementation](serverless-service-desk/lambda_function.py)

## Architecture

```mermaid
flowchart TD
    A[Private Lambda Test Invocation] --> B[AWS Lambda]
    B --> C[Amazon DynamoDB]
    D[IAM Execution Role] -. Authorization .-> B
    B --> E[Amazon CloudWatch]
    F[Portfolio Website - Planned] -.-> G[API Gateway - Planned]
    G -.-> B
```

## Infrastructure Configuration

| Component | Configuration |
|---|---|
| AWS Region | us-east-1 |
| DynamoDB table | PortfolioServiceRequests |
| Partition key | requestId - String |
| Database capacity | On-demand |
| Lambda function | PortfolioServiceDesk |
| Runtime | Python 3.13 |
| Memory | 128 MB |
| Timeout | 10 seconds |
| CloudWatch retention | 7 days |
| Lambda concurrency | Unreserved account concurrency |
| Environment variable | TABLE_NAME |

## Application Features

- Create service requests with unique identifiers.
- Retrieve individual service requests.
- List existing service requests.
- Update service request status.
- Delete service requests.
- Assign request priority during creation.
- Record UTC creation and modification timestamps.
- Validate incoming application data.
- Handle invalid and nonexistent requests.
- Prevent unintended record creation during updates.
- Generate operational logs.

## Architecture Decisions

### Serverless Compute

AWS Lambda reduces server management requirements
and supports event-driven execution.

### NoSQL Database

DynamoDB supports the application's key-based
access patterns without requiring relational joins.

On-demand capacity was selected to accommodate
variable demand without manual capacity provisioning.

### Identity and Access Management

A dedicated Lambda execution role restricts database
permissions to the application's DynamoDB table.

The AWS-managed basic execution policy enables
CloudWatch logging.

### Observability

CloudWatch captures application execution logs,
errors, duration, and memory utilization.

A seven-day retention policy limits unnecessary
log storage in the demonstration environment.

## Security Strategy

- Dedicated IAM execution role.
- Resource-specific DynamoDB permissions.
- Temporary credentials managed by AWS.
- No embedded AWS credentials.
- Input validation and conditional database writes.
- Synthetic demonstration data only.
- No public Lambda function URL.
- Authentication required before public write access.

## Cost Management

- DynamoDB on-demand capacity.
- Lambda consumption-based execution.
- Seven-day CloudWatch log retention.
- Monthly AWS budget of $5 with notifications.
- No dedicated EC2 instances or NAT gateways.
- Resource cleanup procedures planned.

AWS budget notifications are not hard spending caps.

## Integration Test Results

| Test | Expected | Result |
|---|---|---|
| Create request | 201 | Passed |
| List requests | 200 | Passed |
| Retrieve request | 200 | Passed |
| Update request | 200 | Passed |
| Verify updated status | 200 | Passed |
| Delete request | 200 | Passed |
| Verify deletion | 404 | Passed |
| Invalid input | 400 | Passed |

All eight backend integration tests passed.

## Observed Performance

One successful create-request invocation recorded:

- Execution duration: 323.74 ms
- Billed duration: 324 ms
- Configured memory: 128 MB
- Maximum memory used: 91 MB

These measurements represent a single test invocation
and are not a comprehensive performance benchmark.

## Known Limitations

- Listing is limited to 50 evaluated items per call.
- Full database pagination is not implemented.
- Updates currently support request status only.
- Deletion permanently removes records.
- API Gateway and frontend integration are pending.
- Public authentication is not yet implemented.
- Account concurrency restrictions prevented setting
  a function-specific reserved concurrency limit.

## Implementation Progress

- [x] Architecture planning
- [x] Pricing and security review
- [x] DynamoDB table
- [x] IAM execution role
- [x] Lambda function
- [x] Database integration testing
- [x] Full CRUD implementation
- [x] CloudWatch log retention
- [ ] API Gateway integration
- [ ] Authentication and usage controls
- [ ] Frontend integration
- [ ] End-to-end testing
- [ ] Final architecture diagram
- [ ] Resource cleanup verification

## Explain It Simply

### Business Perspective

This application allows IT service providers to manage
customer requests without purchasing or maintaining
dedicated application servers.

### Technical Perspective

AWS Lambda executes Python application logic and
interacts with DynamoDB for persistent storage.

IAM controls resource access, while CloudWatch
provides operational visibility.

API Gateway will provide an authenticated HTTPS
interface between the portfolio frontend and backend.

## Results

The private serverless backend has been successfully
deployed and validated through eight integration tests.

Public API and frontend integration remain in development.
