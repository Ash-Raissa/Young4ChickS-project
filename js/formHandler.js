
// Listen for the submit event on the form with id "chickRequestForm"
document.getElementById("chickRequestForm").addEventListener("submit", function (event) {
  // Prevent the form from submitting normally (which reloads the page)
  event.preventDefault();

  // Get the trimmed values from the input fields to remove extra spaces
  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  
  // Get the farmer type value and convert it to lowercase for consistent comparison
  const farmerType = document.getElementById("farmerType").value.toLowerCase();
  
  const farmerAge = document.getElementById("farmerAge").value.trim();

  // Parse the number of chicks as an integer from the input value
  const numberOfChicks = parseInt(document.getElementById("numChicks").value);
  
  const chickType = document.getElementById("chickType").value;
  const phone = document.getElementById("phoneNum").value.trim();
  const email = document.getElementById("email").value.trim();
  const address = document.getElementById("address").value.trim();

  // Basic validation: check if required fields are filled correctly
  if (!farmerType || !chickType || isNaN(numberOfChicks)) {
    alert("Please fill out all required fields correctly.");
    return; // Stop processing if validation fails
  }

  // Set chick order limits based on the type of farmer
  let limit = 0;
  if (farmerType === "starter") {
    limit = 100; // Starter farmers can order up to 100 chicks
  } else if (farmerType === "returning") {
    limit = 500; // Returning farmers can order up to 500 chicks
  } else {
    // If farmer type is not recognized, show error and stop
    alert("Invalid farmer type selected.");
    return;
  }

  // Check if the requested number of chicks exceeds the allowed limit
  if (numberOfChicks > limit) {
    alert(`As a ${farmerType} farmer, you can only request up to ${limit} chicks.`);
    return; // Stop processing if over the limit
  }

  // If all validations pass, log the form data to the console
  console.log("Chick Request Submitted:");
  console.log("First Name:", firstName);
  console.log("Last Name:", lastName);
  console.log("Type of Farmer:", farmerType);
  console.log("Age of Farmer:", farmerAge);
  console.log("Number of Chicks:", numberOfChicks);
  console.log("Type of Chicks:", chickType);
  console.log("Phone:", phone);
  console.log("Email:", email);
  console.log("Address:", address);

  // Show success message to user
  alert("Request submitted successfully!");

  // Clear the form fields after submission
  event.target.reset();
});



// // Chick request form submission handler
// // This function handles the chick request form submission, validates inputs, and logs the data
// document.getElementById("chickRequestForm").addEventListener("submit", function (event) {
//   event.preventDefault(); // Prevent the form from submitting normally (which reloads the page)

//   // Get the trimmed values from the input fields to remove extra space
//   const firstName = document.getElementById("firstName").value.trim();
//   const lastName = document.getElementById("lastName").value.trim();

//     // Get the farmer type value and convert it to lowercase for consistent comparison
//   const farmerType = document.getElementById("farmerType").value.toLowerCase(); 
//   const farmerAge = document.getElementById("farmerAge").value.trim();

//    // Parse the number of chicks as an integer from the input value
//   const numberOfChicks = parseInt(document.getElementById("numChicks").value);
//   const chickType = document.getElementById("chickType").value;
//   const phone = document.getElementById("phoneNum").value.trim();
//   const email = document.getElementById("email").value.trim();
//   const address = document.getElementById("address").value.trim();

// // Set chick order limits based on the type of farmer
//   let limit = 0;
//   if (farmerType === "starter") {
//     limit = 100;     // Starter farmers can order up to 100 chick
//   } else if (farmerType === "returning") {
//     limit = 500;   // Returning farmers can order up to 500 chicks
//   } else {
//     alert("Invalid farmer type selected.");      // If farmer type is not recognized, show error and stop
//     return;
//   }
//  // Check if the requested number of chicks exceeds the allowed limit
//   if (numberOfChicks > limit) {
//     alert(`As a ${farmerType} farmer, you can only request up to ${limit} chicks.`);
//     return;
//   }
//   // If all validations pass, log the form data to the console
//   console.log("Chick Request Submitted:");
//   console.log("First Name:", firstName);
//   console.log("Last Name:", lastName);
//   console.log("Type of Farmer:", farmerType);
//   console.log("Age of Farmer:", farmerAge);
//   console.log("Number of Chicks:", numberOfChicks);
//   console.log("Type of Chicks:", chickType);
//   console.log("Phone:", phone);
//   console.log("Email:", email);
//   console.log("Address:", address);

//   alert("Request submitted successfully!");   // Show success message to user
//   event.target.reset();   // Clear the form fields after submission

// });




