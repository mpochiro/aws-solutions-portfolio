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

// ========================================
// AWS AUTO SCALING AND RESILIENCE SIMULATOR
// ========================================

const scalingConfig = {
    minInstances: 2,
    maxInstances: 12,
    maxInstancesPerZone: 6,
    capacityPerInstance: 250,
    targetUtilization: 0.70,
    hourlyInstanceCost: 0.02
};

// Infrastructure state

let failedZone = null;
let recoveryActive = false;

// Connect interface controls

const trafficSlider = document.getElementById("traffic-slider");

const failZoneA = document.getElementById("fail-zone-a");
const failZoneB = document.getElementById("fail-zone-b");

const recoverCapacity = document.getElementById("recover-capacity");
const restoreZones = document.getElementById("restore-zones");


// ========================================
// RENDER AVAILABILITY ZONES
// ========================================

function renderAvailabilityZone(
    zoneId,
    activeInstances,
    offlineInstances = 0
) {

    const zone = document.getElementById(zoneId);

    zone.replaceChildren();

    for (let i = 0; i < scalingConfig.maxInstancesPerZone; i++) {

        const instance = document.createElement("div");

        let state = "inactive";
        let label = "Inactive";

        if (i < activeInstances) {

            state = "running";
            label = "Running";

        } else if (i < activeInstances + offlineInstances) {

            state = "offline";
            label = "Offline";

        }

        instance.className = `ec2-instance ${state}`;

        instance.innerHTML = `
            <span class="instance-indicator"></span>
            <strong>EC2</strong>
            <small>${label}</small>
        `;

        zone.appendChild(instance);
    }
}


// ========================================
// UPDATE SIMULATOR
// ========================================

function updateSimulator() {

    const traffic = Number(trafficSlider.value);

    const targetCapacity =
        scalingConfig.capacityPerInstance *
        scalingConfig.targetUtilization;

    const requiredInstances = Math.ceil(
        traffic / targetCapacity
    );

    const desiredInstances = Math.min(
        scalingConfig.maxInstances,
        Math.max(
            scalingConfig.minInstances,
            requiredInstances
        )
    );

    // Normal distribution across two Availability Zones

    const normalZoneA = Math.ceil(desiredInstances / 2);
    const normalZoneB = Math.floor(desiredInstances / 2);

    let healthyZoneA = normalZoneA;
    let healthyZoneB = normalZoneB;

    let offlineZoneA = 0;
    let offlineZoneB = 0;


    // ========================================
    // FAILURE AND RECOVERY LOGIC
    // ========================================

    if (failedZone === "A") {

        offlineZoneA = normalZoneA;
        healthyZoneA = 0;

        if (recoveryActive) {

            healthyZoneB = Math.min(
                scalingConfig.maxInstancesPerZone,
                desiredInstances
            );

        }

    } else if (failedZone === "B") {

        offlineZoneB = normalZoneB;
        healthyZoneB = 0;

        if (recoveryActive) {

            healthyZoneA = Math.min(
                scalingConfig.maxInstancesPerZone,
                desiredInstances
            );

        }

    }


    // ========================================
    // CAPACITY AND PERFORMANCE METRICS
    // ========================================

    const healthyInstances =
        healthyZoneA + healthyZoneB;

    const modeledInstances =
        healthyInstances + offlineZoneA + offlineZoneB;

    const plannedCapacity =
        desiredInstances *
        scalingConfig.capacityPerInstance;

    const remainingCapacity =
        healthyInstances *
        scalingConfig.capacityPerInstance;

    const servedDemand = Math.min(
        traffic,
        remainingCapacity
    );

    const unservedDemand = Math.max(
        0,
        traffic - remainingCapacity
    );

    const demandServedPercentage =
        traffic === 0
            ? 100
            : (servedDemand / traffic) * 100;

    const utilization =
        remainingCapacity === 0
            ? 0
            : (servedDemand / remainingCapacity) * 100;

    const hourlyCost =
        modeledInstances *
        scalingConfig.hourlyInstanceCost;


    // ========================================
    // RENDER INFRASTRUCTURE
    // ========================================

    renderAvailabilityZone(
        "zone-a",
        healthyZoneA,
        offlineZoneA
    );

    renderAvailabilityZone(
        "zone-b",
        healthyZoneB,
        offlineZoneB
    );

    document.getElementById("az-a")
        .classList.toggle("failed", failedZone === "A");

    document.getElementById("az-b")
        .classList.toggle("failed", failedZone === "B");

    document.getElementById("zone-a-status").textContent =
        failedZone === "A" ? "Unavailable" : "Operational";

    document.getElementById("zone-b-status").textContent =
        failedZone === "B" ? "Unavailable" : "Operational";


    // ========================================
    // UPDATE SCALING METRICS
    // ========================================

    document.getElementById("traffic-value").textContent =
        traffic.toLocaleString();

    document.getElementById("instance-count").textContent =
        desiredInstances;

    document.getElementById("total-capacity").textContent =
        plannedCapacity.toLocaleString();

    document.getElementById("utilization").textContent =
        utilization.toFixed(1) + "%";

    document.getElementById("hourly-cost").textContent =
        "$" + hourlyCost.toFixed(2);


    // ========================================
    // UPDATE RESILIENCE METRICS
    // ========================================

    document.getElementById("healthy-instances").textContent =
        healthyInstances;

    document.getElementById("remaining-capacity").textContent =
        remainingCapacity.toLocaleString();

    document.getElementById("demand-served").textContent =
        demandServedPercentage.toFixed(1) + "%";

    document.getElementById("unserved-demand").textContent =
        unservedDemand.toLocaleString();


    // ========================================
    // SYSTEM STATUS
    // ========================================

    const systemStatus =
        document.getElementById("system-status");

    if (failedZone === null) {

        systemStatus.className =
            "system-status operational";

        systemStatus.textContent =
            "System Operational";

    } else if (unservedDemand > 0) {

        systemStatus.className =
            "system-status critical";

        systemStatus.textContent =
            "Critical: Insufficient Capacity";

    } else {

        systemStatus.className =
            "system-status degraded";

        systemStatus.textContent =
            "Degraded: Redundancy Lost";

    }


    // ========================================
    // ARCHITECTURE INSIGHTS
    // ========================================

    let scalingInsight =
        `At ${traffic.toLocaleString()} requests per second, ` +
        `the scaling model targets ${desiredInstances} EC2 ` +
        `instances to balance performance and compute costs.`;

    if (requiredInstances > scalingConfig.maxInstances) {

        scalingInsight +=
            " The maximum instance limit has been reached.";

    }

    document.getElementById("scaling-insight").textContent =
        scalingInsight;


    let resilienceInsight;

    if (failedZone === null) {

        resilienceInsight =
            "Both Availability Zones are operational. " +
            "Compute capacity is distributed across independent " +
            "failure domains to reduce infrastructure risk.";

    } else if (recoveryActive) {

        resilienceInsight =
            `Replacement capacity has been simulated in ` +
            `Availability Zone ${failedZone === "A" ? "B" : "A"}. ` +
            `The surviving zone supports a maximum of ` +
            `${scalingConfig.maxInstancesPerZone} instances ` +
            `in this model. Multi-AZ redundancy remains unavailable.`;

    } else {

        resilienceInsight =
            `Availability Zone ${failedZone} is unavailable. ` +
            `Traffic is redirected to healthy instances ` +
            `after simulated failure detection.`;

    }

    if (unservedDemand > 0) {

        resilienceInsight +=
            ` Current capacity cannot serve approximately ` +
            `${unservedDemand.toLocaleString()} requests per second.`;

    } else if (failedZone !== null) {

        resilienceInsight +=
            " Remaining capacity can serve current demand, " +
            "but the architecture has lost its redundancy.";

    }

    document.getElementById("resilience-description").textContent =
        resilienceInsight;


    // ========================================
    // BUTTON STATES
    // ========================================

    failZoneA.disabled = failedZone !== null;
    failZoneB.disabled = failedZone !== null;

    recoverCapacity.disabled =
        failedZone === null || recoveryActive;

    restoreZones.disabled = failedZone === null;
}


// ========================================
// EVENT LISTENERS
// ========================================

if (trafficSlider) {

    trafficSlider.addEventListener("input", () => {

        recoveryActive = false;
        updateSimulator();

    });

    failZoneA.addEventListener("click", () => {

        failedZone = "A";
        recoveryActive = false;
        updateSimulator();

    });

    failZoneB.addEventListener("click", () => {

        failedZone = "B";
        recoveryActive = false;
        updateSimulator();

    });

    recoverCapacity.addEventListener("click", () => {

        recoveryActive = true;
        updateSimulator();

    });

    restoreZones.addEventListener("click", () => {

        failedZone = null;
        recoveryActive = false;
        updateSimulator();

    });

    updateSimulator();
}