import "./Landing.css";

// placeholder until authentication exists
function Login() {
    return (
        <main className="login-placeholder">
            <img src="/logo.png" alt="" width="96" height="96" />
            <h1>Login is coming soon</h1>
            <p>Accounts are not available yet. You can use THE SHIELD without one.</p>
            <div className="actions">
                <a className="btn btn-primary" href="#/dashboard">Open the app</a>
                <a className="btn" href="#/">Back to home</a>
            </div>
        </main>
    );
}

export default Login;
