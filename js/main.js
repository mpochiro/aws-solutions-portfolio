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
// ========================================
// AWS AUTO SCALING SIMULATOR
// ========================================

const scalingConfig = {
    minInstances: 2,
    maxInstances: 12,
    capacityPerInstance: 250,
    targetUtilization: 0.70,
    hourlyInstanceCost: 0.02
};

const trafficSlider = document.getElementById("traffic-slider");

function renderAvailabilityZone(zoneId, activeInstances) {

    const zone = document.getElementById(zoneId);

    zone.replaceChildren();

    for (let i = 0; i < 6; i++) {

        const instance = document.createElement("div");

        const isActive = i < activeInstances;

        instance.className = isActive
            ? "ec2-instance running"
            : "ec2-instance inactive";

        instance.innerHTML = `
            <span class="instance-indicator"></span>
            <strong>EC2</strong>
            <small>${isActive ? "Running" : "Inactive"}</small>
        `;

        zone.appendChild(instance);
    }
}


function updateSimulator() {

    const traffic = Number(trafficSlider.value);

    const targetCapacity =
        scalingConfig.capacityPerInstance *
        scalingConfig.targetUtilization;

    const requiredInstances = Math.ceil(
        traffic / targetCapacity
    );

    const activeInstances = Math.min(
        scalingConfig.maxInstances,
        Math.max(
            scalingConfig.minInstances,
            requiredInstances
        )
    );

    const totalCapacity =
        activeInstances *
        scalingConfig.capacityPerInstance;

    const utilization =
        (traffic / totalCapacity) * 100;

    const hourlyCost =
        activeInstances *
        scalingConfig.hourlyInstanceCost;

    // Distribute instances across two Availability Zones.

    const zoneA = Math.ceil(activeInstances / 2);
    const zoneB = Math.floor(activeInstances / 2);

    renderAvailabilityZone("zone-a", zoneA);
    renderAvailabilityZone("zone-b", zoneB);

    // Update dashboard metrics.

    document.getElementById("traffic-value").textContent =
        traffic.toLocaleString();

    document.getElementById("instance-count").textContent =
        activeInstances;

    document.getElementById("total-capacity").textContent =
        totalCapacity.toLocaleString();

    document.getElementById("utilization").textContent =
        utilization.toFixed(1) + "%";

    document.getElementById("hourly-cost").textContent =
        "$" + hourlyCost.toFixed(2);

    // Explain the architecture's response.

    let insight;

    if (requiredInstances > scalingConfig.maxInstances) {

        insight =
            "The scaling group has reached its maximum " +
            "instance limit. Additional demand may exceed " +
            "the target utilization.";

    } else if (activeInstances === scalingConfig.minInstances) {

        insight =
            "Customer demand is low. The scaling group " +
            "maintains its minimum of two instances across " +
            "two Availability Zones to support availability.";

    } else {

        insight =
            `At ${traffic.toLocaleString()} requests per second, ` +
            `the model requires ${activeInstances} EC2 instances ` +
            `to maintain utilization at or below the 70% target. ` +
            `Instances are distributed across two Availability ` +
            `Zones to reduce exposure to localized failures.`;
    }

    document.getElementById("scaling-insight").textContent =
        insight;
}


// Initialize simulator and respond to traffic changes.

if (trafficSlider) {

    trafficSlider.addEventListener("input", updateSimulator);

    updateSimulator();
}