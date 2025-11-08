// addAdmin.js

// Wait until the DOM is fully loaded
document.addEventListener("DOMContentLoaded", function () {
  // ===== Add a new tab button for "Add Admin" =====
  const header = document.querySelector(".header");
  const addAdminTabButton = document.createElement("button");
  addAdminTabButton.id = "add-admin-tab-button";
  addAdminTabButton.textContent = "Add Admin";
  addAdminTabButton.onclick = addAdminTab;
  header.appendChild(addAdminTabButton);

  // ===== Create the Add Admin container =====
  // This container will be hidden by default and styled similarly to the other pages.
  const addAdminContainer = document.createElement("div");
  addAdminContainer.id = "add-admin";
  addAdminContainer.style.display = "none";
  addAdminContainer.style.maxWidth = "400px";
  addAdminContainer.style.margin = "20px auto";
  addAdminContainer.style.textAlign = "left";

  // Insert a simple form with email, password, and username fields.
  addAdminContainer.innerHTML = `
    <h1>Add New Admin</h1>
    <form id="add-admin-form">
      <label for="admin-email">Email:</label>
      <input type="email" id="admin-email" placeholder="Enter email" required>
      
      <label for="admin-password">Password:</label>
      <input type="password" id="admin-password" placeholder="Enter password" required>
      
      <label for="admin-username">Username:</label>
      <input type="text" id="admin-username" placeholder="Enter username" required>
      
      <button type="submit">Add Admin</button>
    </form>
    <p id="add-admin-message"></p>
  `;
  
  // Append the new container to the body (below the existing containers)
  document.body.appendChild(addAdminContainer);

  // ===== Attach the form submission event listener =====
  const addAdminForm = document.getElementById("add-admin-form");
  addAdminForm.addEventListener("submit", createAdmin);
});


// ===== Tab switching function for "Add Admin" =====
function addAdminTab() {
  // Remove the "selected-tab" class from all header buttons
  const tabButtons = document.querySelectorAll(".header button");
  tabButtons.forEach((button) => button.classList.remove("selected-tab"));

  // Add "selected-tab" to the Add Admin button
  const addAdminTabButton = document.getElementById("add-admin-tab-button");
  addAdminTabButton.classList.add("selected-tab");

  // Hide the other containers
  if (document.getElementById("create-question")) {
    document.getElementById("create-question").style.display = "none";
  }
  if (document.getElementById("edit-questions")) {
    document.getElementById("edit-questions").style.display = "none";
  }
  // Show the Add Admin container
  document.getElementById("add-admin").style.display = "block";
}


// ===== Wrap (or extend) the existing tab functions to hide the Add Admin container and remove its selection =====
// (This avoids interfering with the original logic. If your original functions are global,
// we override them to also hide the add-admin container and remove the selected style.)
if (window.createQuestionTab) {
  const originalCreateQuestionTab = window.createQuestionTab;
  window.createQuestionTab = function () {
    originalCreateQuestionTab();
    const addAdminContainer = document.getElementById("add-admin");
    if (addAdminContainer) {
      addAdminContainer.style.display = "none";
    }
    const addAdminTabButton = document.getElementById("add-admin-tab-button");
    if (addAdminTabButton) {
      addAdminTabButton.classList.remove("selected-tab");
    }
  };
}

if (window.editQuestionsTab) {
  const originalEditQuestionsTab = window.editQuestionsTab;
  window.editQuestionsTab = function () {
    originalEditQuestionsTab();
    const addAdminContainer = document.getElementById("add-admin");
    if (addAdminContainer) {
      addAdminContainer.style.display = "none";
    }
    const addAdminTabButton = document.getElementById("add-admin-tab-button");
    if (addAdminTabButton) {
      addAdminTabButton.classList.remove("selected-tab");
    }
  };
}


// ===== Function to create a new admin account =====
function createAdmin(event) {
  event.preventDefault(); // Prevent the default form submission

  // Retrieve form field values
  const email = document.getElementById("admin-email").value;
  const password = document.getElementById("admin-password").value;
  const username = document.getElementById("admin-username").value;
  const messageElem = document.getElementById("add-admin-message");
  messageElem.textContent = "";

  // Create a new user with Firebase Auth.
  // WARNING: This will automatically sign in the new user.
  firebase.auth()
    .createUserWithEmailAndPassword(email, password)
    .then((userCredential) => {
      const newUser = userCredential.user;
      // Save additional admin details in Firestore.
      return firebase.firestore().collection("users").doc(newUser.uid).set({
        email: email,
        username: username,
        isAdmin: true,
        lastLogin: firebase.firestore.FieldValue.serverTimestamp(),
      });
    })
    .then(() => {
      // Inform the user that the admin was created successfully.
      messageElem.style.color = "green";
      messageElem.textContent =
        "Admin created successfully. Note: You are now signed in as the new admin. If this was not intended, please sign out and sign in with your original credentials.";
    })
    .catch((error) => {
      console.error("Error creating admin:", error);
      messageElem.style.color = "red";
      messageElem.textContent = "Error: " + error.message;
    });
}
