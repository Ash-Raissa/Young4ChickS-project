
// login button functionality
document.getElementById("loginBtn").addEventListener("click", function (event) {
    event.preventDefault();

    const username = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const errorMsg = document.getElementById("errorMsg");

    if (username && password) {
        // Redirect to the home page
        window.location.href = "/index.html";
    } else {
        errorMsg.textContent = "Please fill out both email and password fields.";
    }
});





 


