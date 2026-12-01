// Explain It Simply: AWS concept library

const concepts = {
    scaling: {
        title: "Auto Scaling",

        business:
            "Imagine a retail store that automatically opens additional checkout lanes when customers arrive and closes them when demand decreases. AWS can adjust computing capacity in a similar way, helping businesses manage demand without paying for unnecessary infrastructure.",

        technical:
            "An EC2 Auto Scaling group uses scaling policies and CloudWatch metrics to adjust the desired number of EC2 instances. An Application Load Balancer distributes requests across healthy targets.",

        value:
            "Cost efficiency and consistent performance."
    },

    availability: {
        title: "High Availability",

        business:
            "Imagine a business with two operational locations. If one location loses power, the other can continue serving customers. High availability reduces the impact of individual infrastructure failures.",

        technical:
            "Deploy application instances across multiple Availability Zones behind an Application Load Balancer. Use health checks, Auto Scaling and appropriate database failover mechanisms to reduce single points of failure.",

        value:
            "Business continuity and reduced downtime."
    },

    serverless: {
        title: "Serverless Computing",

        business:
            "Instead of maintaining a commercial kitchen all day, imagine paying for a kitchen service only when an order arrives. Serverless computing reduces infrastructure management and can align costs with actual usage.",

        technical:
            "API Gateway receives HTTP requests and invokes AWS Lambda functions. Lambda executes application logic without requiring you to manage servers. DynamoDB can provide managed data persistence.",

        value:
            "Reduced operational overhead and faster development."
    }
};


// Current perspective

let currentPerspective = "business";


// Connect JavaScript to HTML elements

const conceptSelect = document.getElementById("concept-select");
const businessButton = document.getElementById("business-btn");
const technicalButton = document.getElementById("technical-btn");

const conceptTitle = document.getElementById("concept-title");
const conceptDescription = document.getElementById("concept-description");
const conceptValue = document.getElementById("concept-value");


// Update displayed content

function updateExplanation() {

    const selectedConcept = concepts[conceptSelect.value];

    conceptTitle.textContent = selectedConcept.title;

    conceptDescription.textContent =
        selectedConcept[currentPerspective];

    conceptValue.textContent = selectedConcept.value;

    const isBusiness = currentPerspective === "business";

    businessButton.classList.toggle("active", isBusiness);
    technicalButton.classList.toggle("active", !isBusiness);

    businessButton.setAttribute("aria-pressed", String(isBusiness));
    technicalButton.setAttribute("aria-pressed", String(!isBusiness));

}


// Respond to visitor interactions

conceptSelect.addEventListener("change", updateExplanation);

businessButton.addEventListener("click", function () {

    currentPerspective = "business";
    updateExplanation();

});

technicalButton.addEventListener("click", function () {

    currentPerspective = "technical";
    updateExplanation();

});


// Initialize the demonstration

updateExplanation();