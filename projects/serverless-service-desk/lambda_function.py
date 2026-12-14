
import json
import os
import logging
import uuid
import boto3

from datetime import datetime, timezone
from botocore.exceptions import ClientError

logger = logging.getLogger()
logger.setLevel(logging.INFO)

dynamodb = boto3.resource("dynamodb")
table = dynamodb.Table(os.environ["TABLE_NAME"])

VALID_PRIORITIES = {"Low", "Medium", "High", "Critical"}
VALID_STATUSES = {"Open", "Pending", "Resolved", "Closed"}


def respond(status_code, data):
    return {
        "statusCode": status_code,
        "headers": {
            "Content-Type": "application/json"
        },
        "body": json.dumps(data)
    }


def timestamp():
    return datetime.now(timezone.utc).isoformat()


def valid_text(value, max_length):
    return (
        isinstance(value, str)
        and bool(value.strip())
        and len(value) <= max_length
    )


def lambda_handler(event, context):
    method = None

    try:
        if not isinstance(event, dict):
            return respond(400, {"message": "Invalid event"})

        method = event.get("httpMethod", "GET")
        params = event.get("pathParameters") or {}

        request_id = params.get(
            "requestId", event.get("requestId")
        )

        body = event.get("body")

        if body is None:
            body = {}
        elif isinstance(body, str):
            body = json.loads(body)

        if not isinstance(body, dict):
            return respond(400, {"message": "Invalid body"})

        if request_id is not None and not valid_text(
            request_id, 100
        ):
            return respond(400, {"message": "Invalid request ID"})

        logger.info("Processing operation: %s", method)

        # CREATE
        if method == "POST":
            title = body.get("title")
            description = body.get("description", "")
            customer = body.get("customer", "Demo Customer")
            priority = body.get("priority", "Medium")

            if not valid_text(title, 200):
                return respond(400, {"message": "Invalid title"})

            if not isinstance(description, str) or len(description) > 2000:
                return respond(400, {"message": "Invalid description"})

            if not valid_text(customer, 200):
                return respond(400, {"message": "Invalid customer"})

            if not isinstance(priority, str) or priority not in VALID_PRIORITIES:
                return respond(400, {"message": "Invalid priority"})

            now = timestamp()

            item = {
                "requestId": "REQ-" + str(uuid.uuid4()),
                "title": title.strip(),
                "description": description.strip(),
                "customer": customer.strip(),
                "priority": priority,
                "status": "Open",
                "createdAt": now,
                "updatedAt": now
            }

            table.put_item(
                Item=item,
                ConditionExpression="attribute_not_exists(requestId)"
            )

            return respond(201, item)

        # READ
        elif method == "GET":
            if request_id is not None:
                result = table.get_item(
                    Key={"requestId": request_id},
                    ConsistentRead=True
                )

                item = result.get("Item")

                if not item:
                    return respond(404, {
                        "message": "Service request not found"
                    })

                return respond(200, item)

            result = table.scan(
                Limit=50,
                ConsistentRead=True
            )

            return respond(200, {
                "items": result.get("Items", []),
                "count": result.get("Count", 0),
                "hasMore": "LastEvaluatedKey" in result
            })

        # UPDATE
        elif method == "PATCH":
            if not request_id:
                return respond(400, {
                    "message": "Request ID is required"
                })

            status = body.get("status")

            if not isinstance(status, str) or status not in VALID_STATUSES:
                return respond(400, {
                    "message": "Invalid status"
                })

            result = table.update_item(
                Key={"requestId": request_id},
                UpdateExpression=(
                    "SET #s = :status, updatedAt = :updated"
                ),
                ExpressionAttributeNames={
                    "#s": "status"
                },
                ExpressionAttributeValues={
                    ":status": status,
                    ":updated": timestamp()
                },
                ConditionExpression="attribute_exists(requestId)",
                ReturnValues="ALL_NEW"
            )

            return respond(200, result["Attributes"])

        # DELETE
        elif method == "DELETE":
            if not request_id:
                return respond(400, {
                    "message": "Request ID is required"
                })

            table.delete_item(
                Key={"requestId": request_id},
                ConditionExpression="attribute_exists(requestId)"
            )

            return respond(200, {
                "message": "Service request deleted",
                "requestId": request_id
            })

        return respond(405, {
            "message": "Method not allowed"
        })

    except json.JSONDecodeError:
        return respond(400, {
            "message": "Invalid JSON"
        })

    except ClientError as error:
        code = error.response["Error"]["Code"]

        if code == "ConditionalCheckFailedException":
            if method == "POST":
                return respond(409, {
                    "message": "Request already exists"
                })

            return respond(404, {
                "message": "Service request not found"
            })

        logger.exception("AWS service operation failed")

        return respond(500, {
            "message": "Internal server error"
        })

    except Exception:
        logger.exception("Unexpected application error")

        return respond(500, {
            "message": "Internal server error"
        })
