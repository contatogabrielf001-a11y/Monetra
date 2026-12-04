
const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");
const loginButton = document.getElementById("loginButton");

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value;

    loginMessage.textContent = "";
    loginButton.disabled = true;
    loginButton.textContent = "Entrando...";

    try {
        const response = await fetch("/auth/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                senha: senha
            })
        });

        if (!response.ok) {
            if (response.status === 401) {
                throw new Error("E-mail ou senha inválidos.");
            }

            throw new Error("Não foi possível realizar o login. Tente novamente.");
        }

        const data = await response.json();

        if (!data.accessToken) {
            throw new Error("A API não retornou o token de autenticação.");
        }

        sessionStorage.setItem("monetraToken", data.accessToken);

        window.location.href = "/index.html";

    } catch (error) {
        loginMessage.textContent = error.message;
    } finally {
        loginButton.disabled = false;
        loginButton.textContent = "Entrar";
    }
});
