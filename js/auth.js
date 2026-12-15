
const AUTH_CONFIG = {
    domain: "https://us-east-1mzgvf0gvn.auth.us-east-1.amazoncognito.com",
    clientId: "47pjslbh48b8avnrovgg75b2kc",
    redirectUri: "https://mpochiro.github.io/aws-solutions-portfolio/",
    logoutUri: "https://mpochiro.github.io/aws-solutions-portfolio/",
    scope: "openid email"
};

const TOKEN_KEY = "portfolio_auth_tokens";

function base64UrlEncode(bytes) {
    return btoa(String.fromCharCode(...bytes))
        .replace(/\+/g, "-")
        .replace(/\//g, "_")
        .replace(/=+$/, "");
}

function generateRandomString() {
    return base64UrlEncode(
        crypto.getRandomValues(new Uint8Array(32))
    );
}

async function generateCodeChallenge(verifier) {
    const data = new TextEncoder().encode(verifier);
    const digest = await crypto.subtle.digest("SHA-256", data);
    return base64UrlEncode(new Uint8Array(digest));
}

async function login() {
    const verifier = generateRandomString();
    const challenge = await generateCodeChallenge(verifier);
    const state = generateRandomString();

    sessionStorage.setItem("pkce_verifier", verifier);
    sessionStorage.setItem("oauth_state", state);

    const params = new URLSearchParams({
        client_id: AUTH_CONFIG.clientId,
        response_type: "code",
        scope: AUTH_CONFIG.scope,
        redirect_uri: AUTH_CONFIG.redirectUri,
        code_challenge_method: "S256",
        code_challenge: challenge,
        state: state
    });

    window.location.assign(
        `${AUTH_CONFIG.domain}/oauth2/authorize?${params}`
    );
}

async function handleAuthCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const returnedState = params.get("state");

    if (params.has("error")) {
        throw new Error("Cognito authentication failed.");
    }

    if (!code) return false;

    const savedState = sessionStorage.getItem("oauth_state");
    const verifier = sessionStorage.getItem("pkce_verifier");

    sessionStorage.removeItem("oauth_state");
    sessionStorage.removeItem("pkce_verifier");

    window.history.replaceState(
        {},
        document.title,
        AUTH_CONFIG.redirectUri
    );

    if (!savedState || returnedState !== savedState || !verifier) {
        throw new Error("Invalid OAuth session.");
    }

    const response = await fetch(
        `${AUTH_CONFIG.domain}/oauth2/token`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                grant_type: "authorization_code",
                client_id: AUTH_CONFIG.clientId,
                code: code,
                redirect_uri: AUTH_CONFIG.redirectUri,
                code_verifier: verifier
            })
        }
    );

    if (!response.ok) {
        throw new Error("Token exchange failed.");
    }

    const tokens = await response.json();

    sessionStorage.setItem(
        TOKEN_KEY,
        JSON.stringify({
            id_token: tokens.id_token,
            expires_at: Date.now() + tokens.expires_in * 1000
        })
    );

    return true;
}

function getIdToken() {
    try {
        const tokens = JSON.parse(
            sessionStorage.getItem(TOKEN_KEY)
        );

        if (!tokens || Date.now() >= tokens.expires_at) {
            sessionStorage.removeItem(TOKEN_KEY);
            return null;
        }

        return tokens.id_token || null;
    } catch {
        sessionStorage.removeItem(TOKEN_KEY);
        return null;
    }
}

function isAuthenticated() {
    return Boolean(getIdToken());
}

function logout() {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem("pkce_verifier");
    sessionStorage.removeItem("oauth_state");

    const params = new URLSearchParams({
        client_id: AUTH_CONFIG.clientId,
        logout_uri: AUTH_CONFIG.logoutUri
    });

    window.location.assign(
        `${AUTH_CONFIG.domain}/logout?${params}`
    );
}

window.PortfolioAuth = {
    login,
    logout,
    handleAuthCallback,
    getIdToken,
    isAuthenticated
};
