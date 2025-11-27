document.getElementById("signupForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = document.getElementById("username").value;
  const email = document.getElementById("email").value;
  const password = document.getElementById("password").value;

  try {
    const res = await fetch("http://localhost:5000/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, email })
    });

    const data = await res.json();
  
    if (res.ok) {
      // ✅ Save user ID to localStorage
      localStorage.setItem("userId", data.userId);

      alert("✅ Signup Successful! Redirecting...");
      console.log(data);
      window.location.href = "menu.html"; // Redirect to menu
    } else {
      alert("❌ " + data.error);
    }
  } catch (err) {
    console.error("Error:", err);
    alert("Something went wrong");
  }
});
