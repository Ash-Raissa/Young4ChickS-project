 document.getElementById("registrationForm").addEventListener("submit", function (event) {
    event.preventDefault(); // Prevents the page from reloading

    // Collect input values
    const firstName = document.getElementById("fName").value;
    const lastName = document.getElementById("lName").value;
    const age = document.getElementById("age").value;
    const gender = document.getElementById("gender").value;
    const nin = document.getElementById("nin").value;
    const recommenderName = document.getElementById("recName").value;
    const recommenderNIN = document.getElementById("recNin").value;
    const phoneNumber = document.getElementById("phoneNumber").value;
    const email = document.getElementById("email").value;
    const address = document.getElementById("address").value;
    // Log the values to the console
    console.log("First Name:", firstName);
    console.log("Last Name:", lastName);
    console.log("Age:", age);
    console.log("Gender:", gender);
    console.log("NIN:", nin);
    console.log("Recommender Name:", recommenderName);
    console.log("Recommender NIN:", recommenderNIN);
    console.log("Phone Number:", phoneNumber);
    console.log("Email:", email);
    console.log("Address:", address);

    // Display an alert or handle the form submission as needed
    alert("Form submitted!");
    this.reset(); // Reset the form fields after submission
  });