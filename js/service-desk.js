
document.addEventListener("DOMContentLoaded", async () => {
    const loginButton = document.getElementById("login-btn");
    const logoutButton = document.getElementById("logout-btn");
    const authStatus = document.getElementById("auth-status");
    const dashboard = document.getElementById(
        "service-desk-dashboard"
    );
    const authError = document.getElementById("auth-error");

    function showError(message) {
        authError.textContent = message;
        authError.hidden = false;
    }

    function updateAuthInterface() {
        const authenticated =
            window.PortfolioAuth.isAuthenticated();

        loginButton.hidden = authenticated;
        logoutButton.hidden = !authenticated;
        dashboard.hidden = !authenticated;

        authStatus.textContent = authenticated
            ? "Authenticated — Secure session active"
            : "Not authenticated — Sign in to continue";

        authStatus.classList.toggle(
            "authenticated",
            authenticated
        );
    }

    loginButton.addEventListener("click", async () => {
        try {
            authError.hidden = true;
            await window.PortfolioAuth.login();
        } catch (error) {
            showError("Unable to start authentication.");
        }
    });

    logoutButton.addEventListener("click", () => {
        window.PortfolioAuth.logout();
    });

    try {
        await window.PortfolioAuth.handleAuthCallback();
    } catch (error) {
        showError(
            "Authentication failed. Please sign in again."
        );
    }

    updateAuthInterface();

    setInterval(updateAuthInterface, 1000);
});
