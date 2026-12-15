
const API_BASE =
    "https://s39luft5ob.execute-api.us-east-1.amazonaws.com/dev";

const REQUEST_STATUSES = [
    "Open", "Pending", "Resolved", "Closed"
];

document.addEventListener("DOMContentLoaded", async () => {
    const auth = window.PortfolioAuth;
    const loginButton = document.getElementById("login-btn");
    const logoutButton = document.getElementById("logout-btn");
    const authStatus = document.getElementById("auth-status");
    const dashboard = document.getElementById("service-desk-dashboard");
    const authError = document.getElementById("auth-error");
    const requestForm = document.getElementById("request-form");
    const requestList = document.getElementById("request-list");
    const deskMessage = document.getElementById("desk-message");
    const refreshButton = document.getElementById("refresh-requests");

    let busy = false;

    function showMessage(message, error = false) {
        deskMessage.textContent = message;
        deskMessage.classList.toggle("desk-error", error);
    }

    function showAuthError(message) {
        authError.textContent = message;
        authError.hidden = false;
    }

    function updateAuthInterface() {
        const authenticated = auth.isAuthenticated();

        loginButton.hidden = authenticated;
        logoutButton.hidden = !authenticated;
        dashboard.hidden = !authenticated;

        authStatus.textContent = authenticated
            ? "Authenticated — Secure session active"
            : "Not authenticated — Sign in to continue";

        authStatus.classList.toggle(
            "authenticated", authenticated
        );

        if (!authenticated) {
            requestList.replaceChildren();
            updateMetrics([]);
            deskMessage.textContent = "";
            requestForm.reset();
        }
    }

    async function apiRequest(path, method = "GET", body) {
        const token = auth.getIdToken();

        if (!token) {
            updateAuthInterface();
            throw new Error("Session expired. Please sign in again.");
        }

        const headers = {
            Authorization: token
        };

        if (body !== undefined) {
            headers["Content-Type"] = "application/json";
        }

        const response = await fetch(`${API_BASE}${path}`, {
            method,
            headers,
            body: body === undefined
                ? undefined
                : JSON.stringify(body)
        });

        if (response.status === 401) {
            sessionStorage.removeItem("portfolio_auth_tokens");
            updateAuthInterface();
            showAuthError("Session rejected. Please sign in again.");
            throw new Error("Authentication required.");
        }

        if (response.status === 429) {
            throw new Error(
                "Too many requests. Please wait and try again."
            );
        }

        if (!response.ok) {
            throw new Error(`API request failed (${response.status}).`);
        }

        if (response.status === 204) return null;

        const text = await response.text();
        return text ? JSON.parse(text) : null;
    }

    function updateMetrics(items) {
        document.getElementById("total-requests").textContent =
            items.length;

        document.getElementById("open-requests").textContent =
            items.filter(item =>
                item.status === "Open" ||
                item.status === "Pending"
            ).length;

        document.getElementById("resolved-requests").textContent =
            items.filter(item =>
                item.status === "Resolved" ||
                item.status === "Closed"
            ).length;
    }

    function createElement(tag, text, className) {
        const element = document.createElement(tag);

        if (text !== undefined) {
            element.textContent = text;
        }

        if (className) {
            element.className = className;
        }

        return element;
    }

    function renderRequests(items) {
        requestList.replaceChildren();
        updateMetrics(items);

        if (!items.length) {
            requestList.append(
                createElement("p", "No service requests found.")
            );
            return;
        }

        items.sort((a, b) =>
            String(b.createdAt || "").localeCompare(
                String(a.createdAt || "")
            )
        );

        for (const item of items) {
            const card = createElement(
                "article", undefined, "desk-request-card"
            );

            const title = createElement("h4", item.title);

            const details = createElement(
                "p",
                `${item.customer} | Priority: ${item.priority}`,
                "desk-request-meta"
            );

            const description = createElement(
                "p", item.description
            );

            const requestId = createElement(
                "small", item.requestId
            );

            const actions = createElement(
                "div", undefined, "desk-actions"
            );

            const status = document.createElement("select");
            status.setAttribute("aria-label", "Request status");

            for (const value of REQUEST_STATUSES) {
                const option = createElement("option", value);
                option.value = value;
                option.selected = item.status === value;
                status.append(option);
            }

            const updateButton = createElement(
                "button", "Update Status"
            );
            updateButton.type = "button";

            updateButton.addEventListener("click", () =>
                runAction(async () => {
                    await apiRequest(
                        `/requests/${encodeURIComponent(item.requestId)}`,
                        "PATCH",
                        { status: status.value }
                    );

                    await loadRequests();
                    showMessage("Request status updated.");
                })
            );

            const viewButton = createElement("button", "View");
            viewButton.type = "button";

            viewButton.addEventListener("click", () =>
                runAction(async () => {
                    const result = await apiRequest(
                        `/requests/${encodeURIComponent(item.requestId)}`
                    );

                    description.textContent = result.description;
                    status.value = result.status;
                    showMessage("Request details retrieved from AWS.");
                })
            );

            const deleteButton = createElement(
                "button", "Delete", "desk-delete"
            );
            deleteButton.type = "button";

            deleteButton.addEventListener("click", () => {
                if (!window.confirm("Delete this service request?")) {
                    return;
                }

                runAction(async () => {
                    await apiRequest(
                        `/requests/${encodeURIComponent(item.requestId)}`,
                        "DELETE"
                    );

                    await loadRequests();
                    showMessage("Service request deleted.");
                });
            });

            actions.append(
                status, updateButton, viewButton, deleteButton
            );

            card.append(
                title, details, description, requestId, actions
            );

            requestList.append(card);
        }
    }

    async function loadRequests() {
        const result = await apiRequest("/requests");

        if (!result || !Array.isArray(result.items)) {
            throw new Error("Unexpected API response format.");
        }

        if (!auth.isAuthenticated()) return;

        renderRequests(result.items);

        showMessage(result.hasMore
            ? "Showing the first batch of requests."
            : "Service requests loaded from AWS."
        );
    }

    async function runAction(action) {
        if (busy) return;

        busy = true;
        dashboard.setAttribute("aria-busy", "true");

        try {
            showMessage("Communicating with AWS...");
            await action();
        } catch (error) {
            showMessage(error.message, true);
        } finally {
            busy = false;
            dashboard.setAttribute("aria-busy", "false");
        }
    }

    requestForm.addEventListener("submit", event => {
        event.preventDefault();

        runAction(async () => {
            const request = {
                title: document.getElementById("request-title").value.trim(),
                customer: document.getElementById("request-customer").value.trim(),
                description: document.getElementById("request-description").value.trim(),
                priority: document.getElementById("request-priority").value
            };

            if (!request.title ||
                !request.customer ||
                !request.description) {
                throw new Error("Please complete all required fields.");
            }

            await apiRequest("/requests", "POST", request);

            requestForm.reset();
            await loadRequests();

            showMessage("Service request created successfully.");
        });
    });

    refreshButton.addEventListener("click", () =>
        runAction(loadRequests)
    );

    loginButton.addEventListener("click", async () => {
        try {
            authError.hidden = true;
            await auth.login();
        } catch {
            showAuthError("Unable to start authentication.");
        }
    });

    logoutButton.addEventListener("click", () => {
        auth.logout();
    });

    try {
        await auth.handleAuthCallback();
    } catch {
        showAuthError("Authentication failed. Please sign in again.");
    }

    updateAuthInterface();

    if (auth.isAuthenticated()) {
        await runAction(loadRequests);
    }

    setInterval(updateAuthInterface, 1000);
});
