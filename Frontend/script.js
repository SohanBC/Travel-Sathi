// FINAL SCRIPT.JS — Complete working version
document.addEventListener("DOMContentLoaded", () => {
  const backBtn = document.getElementById("btnGoBack");
  const loginBtn = document.getElementById("btnGoLogin");

  // safety check
  console.log("Back btn:", backBtn);
  console.log("Login btn:", loginBtn);

  // force visible
  backBtn.style.display = "inline-flex";
  loginBtn.style.display = "inline-flex";

  // ===== REQUIRED ELEMENT REFERENCES =====
  const signupForm = document.getElementById("signupForm");
  const signupBtn = document.getElementById("signupBtn");

  const suName = document.getElementById("suName");
  const suEmail = document.getElementById("suEmail");
  const suPhone = document.getElementById("suPhone");
  const suPass = document.getElementById("suPass");
  const suPass2 = document.getElementById("suPass2");

  function resetSignupForm() {
    signupForm.reset();
    document.getElementById("otpGroup").style.display = "none";
    signupBtn.innerText = "Get OTP";

    otpStep = false;
    generatedOtp = null;
    pendingSignupUser = null;
  }

  function getTimeSlot(time) {
    if (!time) return "";

    const hour = parseInt(time.split(":")[0], 10);

    if (hour >= 5 && hour < 12) return "Morning";
    if (hour >= 12 && hour < 17) return "Afternoon";
    if (hour >= 17 && hour < 21) return "Evening";
    return "Night";
  }

  // 👇 everything else continues normally

  async function loadCities() {
    const res = await fetch("http://localhost:5000/api/cities");
    const cities = await res.json();

    const src = document.getElementById("src");
    const dst = document.getElementById("dst");

    src.innerHTML = `<option value="">Source</option>`;
    dst.innerHTML = `<option value="">Destination</option>`;

    cities.forEach((city) => {
      src.innerHTML += `<option value="${city.name}">${city.name}</option>`;
      dst.innerHTML += `<option value="${city.name}">${city.name}</option>`;
    });
  }
  loadCities();

  /* ------------------------------------
        HELPER FUNCTIONS
------------------------------------ */

  function getClassLabel(type, item) {
    type = type.toLowerCase();

    if (type === "train") {
      return `🚆 Class: ${item.class || item.coach || "General"}`;
    }

    if (type === "bus") {
      return `🚌 Type: ${item.type || "Standard"}`;
    }

    if (type === "flight") {
      return `✈️ Cabin: ${item.cabin || item.class || "Economy"}`;
    }

    return "";
  }

  function formatDateDMY(dateStr) {
    const d = new Date(dateStr);
    return `${String(d.getDate()).padStart(2, "0")}-${String(
      d.getMonth() + 1,
    ).padStart(2, "0")}-${d.getFullYear()}`;
  }

  function cleanText(str) {
    return str
      .replace(/\s+/g, " ")
      .replace(/[^\w\s.,-]/g, "")
      .trim();
  }

  const $ = (s) => document.querySelector(s);
  const $all = (s) => Array.from(document.querySelectorAll(s));

  /* ------------------------------------
        GLOBAL VARIABLES (important)
  ------------------------------------ */
  window.chosenVehicle = null; // required for inline onclick in HTML
  let currentUser = null;
  let lastBooking = null;
  let generatedOtp = null;
  let pendingSignupUser = null;
  let filterInitialized = false;

  // --- helper: update header buttons visibility based on currentUser ---
  function updateHeader() {
    const isLoggedIn =
      !!currentUser && currentUser.name && currentUser.name !== "Guest";

    // show/hide header buttons
    $("#hdrMyBookings").style.display = isLoggedIn ? "inline-block" : "none";
    $("#hdrLogout").style.display = isLoggedIn ? "inline-block" : "none";
  }
  // LOGIN submit
  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = $("#loginEmail").value.trim();
    const password = $("#loginPass").value;

    try {
      const res = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || "Invalid email or password");
        return;
      }

      // ✅ LOGIN SUCCESS
      currentUser = {
        name: data.user.name,
        email: data.user.email,
      };

      updateHeader();
      show("screen-vehicle");
    } catch (err) {
      alert("Server error during login");
    }
  });

  // GUEST LOGIN
  $("#btnLoginGuest").onclick = () => {
    currentUser = { name: "Guest" };
    updateHeader();
    show("screen-vehicle");
  };

  // HEADER: Logout
  $("#hdrLogout").onclick = () => {
    if (confirm("Logout now?")) {
      currentUser = null;

      // 🔥 CLEAR ALL AUTH INPUTS
      clearLoginAndSignupInputs();

      updateHeader();
      show("screen-login");
    }
  };

  // header My Bookings opens the bookings screen (only visible when logged in)
  $("#hdrMyBookings").onclick = () => {
    if (!currentUser || currentUser.name === "Guest") {
      // fallback (shouldn't happen because button hidden), but safe:
      alert("Please login to view your bookings.");
      show("screen-login");
      return;
    }
    show("screen-bookings");
    renderMyBookingsForCurrentUser();
  };

  /* ------------------------------------
        SCREEN REGISTRY
  ------------------------------------ */
  const screens = {
    "screen-login": $("#screen-login"),
    "screen-signup": $("#screen-signup"),
    "screen-vehicle": $("#screen-vehicle"),
    "screen-details": $("#screen-details"),
    "screen-results": $("#screen-results"),
    "screen-summary": $("#screen-summary"),
    "screen-passengers": $("#screen-passengers"),
    "screen-payment": $("#screen-payment"),
    "screen-final": $("#screen-final"),
    "screen-bookings": $("#screen-bookings"),
  };

  /* ------------------------------
   FIXED SCREEN NAVIGATION SYSTEM
------------------------------ */

  let screenStack = [];
  let currentScreen = null;

  let isBackNav = false;

  function setupFilterUI() {
    const openBtn = document.getElementById("btnFilterOpen");
    const modal = document.getElementById("filterModal");
    const backdrop = document.getElementById("filterModalBackdrop");
    const closeBtn = document.getElementById("filterClose");
    const content = document.getElementById("filterContent");
    const applyBtn = document.getElementById("filterApply");
    const clearBtn = document.getElementById("filterClear");

    // 🔐 SAFETY GUARD — prevents crash
    if (!openBtn || !modal || !backdrop || !closeBtn || !content || !applyBtn) {
      console.warn("Filter UI not ready yet");
      return;
    }

    /* ---------- RENDER FILTER CONTENT ---------- */

    function renderBusFilters() {
      content.innerHTML = `
      <div class="filter-section">
        <h4>Bus Type</h4>
        <div class="filter-chips">
          <div class="chip" data-val="ac">AC</div>
          <div class="chip" data-val="nonac">Non-AC</div>
          <div class="chip" data-val="sleeper">Sleeper</div>
          <div class="chip" data-val="seater">Seater</div>
        </div>
      </div>

      <div class="filter-section">
        <h4>Departure Time</h4>
        <div class="filter-chips">
          <div class="chip" data-val="morning">Morning</div>
          <div class="chip" data-val="afternoon">Afternoon</div>
          <div class="chip" data-val="evening">Evening</div>
          <div class="chip" data-val="night">Night</div>
        </div>
      </div>

      <div class="filter-section">
        <h4>Custom Price</h4>
        <div style="display:flex;gap:8px;">
          <input type="number" id="priceMin" placeholder="Min ₹" style="width:50%;">
          <input type="number" id="priceMax" placeholder="Max ₹" style="width:50%;">
        </div>
      </div>
    `;
    }

    function renderTrainFilters() {
      content.innerHTML = `
      <div class="filter-section">
        <h4>Coach Class</h4>
        <div class="filter-chips">
          <div class="chip" data-val="1a">1A</div>
          <div class="chip" data-val="2a">2A</div>
          <div class="chip" data-val="3a">3A</div>
          <div class="chip" data-val="sl">Sleeper</div>
          <div class="chip" data-val="general">General</div>
        </div>
      </div>

      <div class="filter-section">
        <h4>Departure Time</h4>
        <div class="filter-chips">
          <div class="chip" data-val="morning">Morning</div>
          <div class="chip" data-val="afternoon">Afternoon</div>
          <div class="chip" data-val="evening">Evening</div>
          <div class="chip" data-val="night">Night</div>
        </div>
      </div>

      <div class="filter-section">
        <h4>Custom Fare</h4>
        <div style="display:flex;gap:8px;">
          <input type="number" id="priceMin" placeholder="Min ₹" style="width:50%;">
          <input type="number" id="priceMax" placeholder="Max ₹" style="width:50%;">
        </div>
      </div>
    `;
    }

    function renderFlightFilters() {
      content.innerHTML = `
      <div class="filter-section">
        <h4>Stops</h4>
        <div class="filter-chips">
          <div class="chip" data-val="nonstop">Non-stop</div>
          <div class="chip" data-val="onestop">1 Stop</div>
          <div class="chip" data-val="twostop">2+ Stops</div>
        </div>
      </div>

      <div class="filter-section">
        <h4>Cabin Class</h4>
        <div class="filter-chips">
          <div class="chip" data-val="eco">Economy</div>
          <div class="chip" data-val="premium">Premium Economy</div>
          <div class="chip" data-val="business">Business</div>
        </div>
      </div>

      <div class="filter-section">
        <h4>Departure Time</h4>
        <div class="filter-chips">
          <div class="chip" data-val="morning">Morning</div>
          <div class="chip" data-val="afternoon">Afternoon</div>
          <div class="chip" data-val="evening">Evening</div>
          <div class="chip" data-val="night">Night</div>
        </div>
      </div>

      <div class="filter-section">
        <h4>Custom Price</h4>
        <div style="display:flex;gap:8px;">
          <input type="number" id="priceMin" placeholder="Min ₹" style="width:50%;">
          <input type="number" id="priceMax" placeholder="Max ₹" style="width:50%;">
        </div>
      </div>
    `;
    }

    function attachChipHandlers() {
      content.querySelectorAll(".chip").forEach((chip) => {
        chip.onclick = () => chip.classList.toggle("active");
      });
    }

    function openModal() {
      if (!window.chosenVehicle) {
        alert("Select a vehicle first");
        return;
      }

      const v = window.chosenVehicle.toLowerCase();
      if (v === "bus") renderBusFilters();
      else if (v === "train") renderTrainFilters();
      else renderFlightFilters();

      attachChipHandlers();
      modal.style.display = "block";
    }

    openBtn.onclick = openModal;
    closeBtn.onclick = () => (modal.style.display = "none");
    backdrop.onclick = () => (modal.style.display = "none");

    applyBtn.onclick = () => {
      const selected = [...content.querySelectorAll(".chip.active")].map(
        (c) => c.dataset.val,
      );

      const minPrice = document.getElementById("priceMin")?.value || null;
      const maxPrice = document.getElementById("priceMax")?.value || null;

      document.querySelectorAll(".ticket-card").forEach((card) => {
        let show = true;

        selected.forEach((f) => {
          if (card.dataset[f] !== "true") show = false;
        });

        const price = Number(card.dataset.price);
        if (minPrice && price < minPrice) show = false;
        if (maxPrice && price > maxPrice) show = false;

        card.style.display = show ? "flex" : "none";
      });

      modal.style.display = "none";
    };

    if (clearBtn) {
      clearBtn.onclick = () => {
        content
          .querySelectorAll(".chip.active")
          .forEach((c) => c.classList.remove("active"));
      };
    }
  }

  function clearLoginAndSignupInputs() {
    // Login inputs
    const loginEmail = document.getElementById("loginEmail");
    const loginPass = document.getElementById("loginPass");

    if (loginEmail) loginEmail.value = "";
    if (loginPass) loginPass.value = "";

    // Signup inputs
    const signupInputs = document.querySelectorAll("#screen-signup input");
    signupInputs.forEach((inp) => {
      inp.value = "";
    });
  }

  function hardResetInputs(screenId) {
    const screen = document.getElementById(screenId);
    if (!screen) return;

    screen.querySelectorAll("input").forEach((oldInput) => {
      const newInput = oldInput.cloneNode(true);

      // clear values completely
      newInput.value = "";
      newInput.defaultValue = "";

      // remove focus & autofill state
      newInput.blur();

      // replace in DOM
      oldInput.parentNode.replaceChild(newInput, oldInput);
    });
  }

  window.show = function (id) {
    const footer = document.getElementById("appFooter");

    /* ------------------------------------
     FOOTER VISIBILITY
  ------------------------------------ */
    if (id === "screen-login" && !currentUser) {
      footer.style.display = "block";
    } else {
      footer.style.display = "none";
    }

    /* ------------------------------------
     RESET SIGNUP FORM WHEN LEAVING
  ------------------------------------ */
    if (currentScreen === "screen-signup" && id !== "screen-signup") {
      resetSignupForm();
    }

    /* ------------------------------------
     SCREEN STACK (BACK NAV)
  ------------------------------------ */
    if (!isBackNav && currentScreen && currentScreen !== id) {
      screenStack.push(currentScreen);
    }

    isBackNav = false;
    currentScreen = id;

    /* ------------------------------------
     ACTIVATE SCREEN
  ------------------------------------ */
    Object.values(screens).forEach((s) => s.classList.remove("active"));
    screens[id]?.classList.add("active");

    /* ------------------------------------
     GLOBAL NAV VISIBILITY (FINAL RULES)
  ------------------------------------ */
    const backBtn = document.getElementById("btnGoBack");
    const loginBtn = document.getElementById("btnGoLogin");

    // default
    backBtn.style.display = "inline-flex";
    loginBtn.style.display = "inline-flex";

    // FIRST PAGE: LOGIN → no back, no login
    if (id === "screen-login") {
      backBtn.style.display = "none";
      loginBtn.style.display = "none";
    }

    // LAST PAGE: FINAL → no back
    if (id === "screen-final") {
      backBtn.style.display = "none";
    }

    /* ------------------------------------
     🔒 INPUT COLOR FIX (THIS WAS MISSING)
    ------------------------------------ */

    // 🔒 Ensure login form is clean when shown
    if (id === "screen-login" && !currentUser) {
      clearLoginAndSignupInputs();
    }

    /* ------------------------------------
     FILTER UI (RESULTS PAGE)
     ------------------------------------ */
    if (id === "screen-results" && !filterInitialized) {
      setupFilterUI();
      filterInitialized = true;
    }

    // close filter modal if open
    const filterModal = document.getElementById("filterModal");
    if (filterModal) filterModal.style.display = "none";

    window.scrollTo(0, 0);
  };

  // INITIAL SCREEN
  show("screen-login");

  // BACK BUTTON HANDLER
  $("#btnGoBack").onclick = () => {
    if (screenStack.length === 0) {
      isBackNav = true;
      show("screen-vehicle");
      return;
    }
    isBackNav = true;
    show(screenStack.pop());
  };

  // LOGIN BUTTON ALWAYS GOES TO LOGIN PAGE
  $("#btnGoLogin").onclick = () => {
    screenStack = [];
    show("screen-login");
  };

  function validateUsername(u, password) {
    // No spaces
    if (/\s/.test(u)) return "Username cannot contain spaces.";

    // Allowed characters → letters + numbers
    if (!/^[A-Za-z0-9]+$/.test(u))
      return "Username must contain only letters and numbers.";

    // Length 3–15
    if (u.length < 3 || u.length > 15)
      return "Username must be 3 to 15 characters.";

    // Must start with a letter
    if (!/^[A-Za-z]/.test(u)) return "Username must start with a letter.";

    // Cannot be all numbers
    if (/^[0-9]+$/.test(u)) return "Username cannot be only numbers.";

    // No triple repeating characters (aaa, 111)
    if (/(.)\1\1/.test(u))
      return "Username cannot contain repeating characters like aaa or 111.";

    // Username MUST NOT equal password
    if (u.toLowerCase() === password.toLowerCase())
      return "Username and password cannot be the same.";

    return null; // VALID
  }

  /* ------------------------------------
      SIGNUP + OTP (IRCTC STYLE)
------------------------------------ */

  let otpStep = false;

  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    console.log("Signup form submitted");

    // STEP 2 → VERIFY OTP
    if (otpStep) {
      const enteredOtp = $("#otpInput").value.trim();

      if (enteredOtp !== generatedOtp) {
        alert("Invalid OTP");
        return;
      }

      // ✅ SEND TO BACKEND DATABASE
      fetch("http://localhost:5000/api/auth/signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: pendingSignupUser.name,
          email: pendingSignupUser.email,
          phone: pendingSignupUser.phone,
          password: pendingSignupUser.password,
        }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (!data.success) {
            alert(data.message || "Signup failed");
            return;
          }

          // ✅ AUTO LOGIN AFTER SIGNUP
          currentUser = {
            name: pendingSignupUser.name,
            email: pendingSignupUser.email,
          };

          otpStep = false;
          pendingSignupUser = null;
          generatedOtp = null;

          updateHeader();
          resetSignupForm();
          show("screen-vehicle");
        })
        .catch(() => {
          alert("Server error during signup");
        });

      return;
    }

    // STEP 1 → VALIDATION
    const name = suName.value.trim();
    const email = suEmail.value.trim();
    const phone = suPhone.value.trim();
    const p1 = suPass.value;
    const p2 = suPass2.value;

    if (!/^[A-Za-z][A-Za-z0-9]{2,14}$/.test(name)) return alert("Invalid name");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      return alert("Invalid email");

    if (!/^\d{10}$/.test(phone)) return alert("Invalid phone");

    if (p1 !== p2 || p1.length > 15)
      return alert("Password mismatch / too long");

    // GENERATE OTP
    generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log("OTP (demo):", generatedOtp);

    pendingSignupUser = {
      name,
      email,
      phone,
      password: p1, // 🔥 plain password
    };
    otpStep = true;

    $("#otpGroup").style.display = "block";
    signupBtn.innerText = "Verify & Continue";
  });

  function showError(input, message) {
    const group = input.parentElement;
    const msg = group.querySelector(".error-msg");
    msg.innerText = message;
    msg.style.color = "rgb(255,120,120)";
  }

  function clearError(input) {
    const msg = input.parentElement.querySelector(".error-msg");
    msg.innerText = "";
  }

  /* ------------------------------------
        TRIP DETAILS (BACKEND CONNECTED)
------------------------------------ */

  const today = new Date();
  const maxDate = new Date();
  maxDate.setDate(today.getDate() + 60);

  const minStr = today.toISOString().split("T")[0];
  const maxStr = maxDate.toISOString().split("T")[0];

  const dateInput = $("#tripDate");
  dateInput.setAttribute("min", minStr);
  dateInput.setAttribute("max", maxStr);

  $("#detailsForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!window.chosenVehicle) return alert("Choose vehicle first");

    const src = $("#src").value.trim().replace(/\s+/g, " ");
    const dst = $("#dst").value.trim().replace(/\s+/g, " ");

    const date = $("#tripDate").value;
    const pax = Number($("#passCount").value);

    if (!src || !dst || !date) {
      alert("Fill all details");
      return;
    }

    const ticketInfo = $("#ticketInfo");
    ticketInfo.innerHTML = "<p class='muted'>Loading options...</p>";

    try {
      // 🔥 CALL BACKEND SEARCH API
      const res = await fetch(
        `http://localhost:5000/api/search?from=${encodeURIComponent(
          src,
        )}&to=${encodeURIComponent(
          dst,
        )}&type=${window.chosenVehicle.toLowerCase()}`,
      );

      const results = await res.json();

      ticketInfo.innerHTML = "";

      if (!results || results.length === 0) {
        ticketInfo.innerHTML = "<p>No options available.</p>";
        show("screen-results");
        return;
      }

      // 🔁 RENDER RESULTS
      results.forEach((item, index) => {
        const pnr = "TS" + Math.floor(100000 + Math.random() * 900000);

        const card = document.createElement("div");
        card.className = "ticket-card";
        card.dataset.price = item.fare;

        // 🔹 detect operator name correctly
        const title = item.title || window.chosenVehicle.toUpperCase();

        card.innerHTML = `
  <div class="ticket-left">
    <div class="ticket-title">${title}</div>

    <!-- ✅ ADD THIS LINE -->
    <div class="ticket-sub">
      ${getClassLabel(window.chosenVehicle, item)}
    </div>

    <div class="ticket-route">
      ${src} → ${dst} • ${formatDateDMY(date)}
    </div>

    <div class="ticket-time">
      🕒 ${item.departure} → ${item.arrival}
    </div>

    <div class="ticket-pnr">PNR: ${pnr}</div>
  </div>

  <div class="ticket-right">
    <div class="ticket-price">INR ${item.fare}</div>
    <button class="btn primary book-btn">Book</button>
  </div>
`;

        // ✅ BOOK BUTTON
        card.querySelector(".book-btn").onclick = () => {
          if (!currentUser || currentUser.name === "Guest") {
            alert("Guests cannot book. Please login.");
            show("screen-login");
            return;
          }

          confirmBooking(
            window.chosenVehicle,
            src,
            dst,
            formatDateDMY(date),
            pnr,
            item.fare,
            pax,
          );
        };

        /* ---------- FILTER META (WORKING) ---------- */

        const slot = getTimeSlot(item.departure);

        const meta = {
          // BUS FEATURES
          ac: item.type?.includes("AC") || false,
          nonac: item.type?.includes("Non-AC") || false,
          sleeper: item.type?.includes("Sleeper") || false,
          seater: item.type?.includes("Seater") || false,

          // TIME FILTER
          morning: slot === "Morning",
          afternoon: slot === "Afternoon",
          evening: slot === "Evening",
          night: slot === "Night",

          // PRICE FILTER
          pr_low: item.fare < 800,
          pr_mid: item.fare >= 800 && item.fare <= 1500,
          pr_high: item.fare > 1500,
        };

        Object.keys(meta).forEach((k) => {
          card.dataset[k] = meta[k] ? "true" : "false";
        });

        ticketInfo.appendChild(card);
      });

      show("screen-results");
    } catch (err) {
      console.error(err);
      ticketInfo.innerHTML = "<p>Error loading options.</p>";
    }
  });

  /* ------------------------------------
        BOOKING SUMMARY
  ------------------------------------ */
  function randomSeats(n) {
    let s = [];
    while (s.length < n) {
      let seat = Math.floor(Math.random() * 60) + 1;
      if (!s.includes(seat)) s.push(seat);
    }
    return s.sort((a, b) => a - b);
  }

  function confirmBooking(type, f, t, d, pnr, price, pax) {
    // CLEAN SOURCE AND DESTINATION
    f = cleanText(f);
    t = cleanText(t);

    lastBooking = {
      type,
      from: f,
      to: t,
      date: d,
      pnr,
      price,
      pax,
      seats: randomSeats(pax),
      user: currentUser.name,
    };

    document.getElementById("summaryDetails").innerHTML = `
      <p><b>Mode:</b> ${type}</p>
      <p><b>Route:</b> ${f} -> ${t}</p>
      <p><b>Date:</b> ${d}</p>
      <p><b>Passengers:</b> ${pax}</p>
      <p><b>Fare:</b> INR ${price}</p>
      <p><b>PNR:</b> ${pnr}</p>
      <p><b>Seats:</b> ${lastBooking.seats.join(", ")}</p>
    `;

    document.getElementById("payAmount").innerText = "INR " + price * pax;
    $("#passengerFields").innerHTML = "";
    show("screen-summary");
  }

  /* ------------------------------------
        PASSENGERS
  ------------------------------------ */
  $("#passengerForm").addEventListener("submit", (e) => {
    e.preventDefault();

    lastBooking.passengers = $all(".pname").map((el, i) => ({
      name: el.value,
      age: $all(".page")[i].value,
      gender: $all(".pgender")[i].value,
    }));

    show("screen-payment");
  });

  // open passenger fields when clicking the button (delegated to any element that triggers screen-passengers)
  document.body.addEventListener("click", (e) => {
    if (e.target.closest('[onclick*="screen-passengers"]')) {
      const fields = $("#passengerFields");
      fields.innerHTML = "";

      for (let i = 1; i <= lastBooking.pax; i++) {
        fields.innerHTML += `
          <div class="pass-row">
            <input class="pname" placeholder="Name ${i}" required>
<input class="page"
       type="number"
       placeholder="Age"
       min="0"
       max="150"
       required>
            <select class="pgender">
              <option>Male</option>
              <option>Female</option>
              <option>Other</option>
            </select>
          </div>`;
      }
    }
  });

  /* ------------------------------------
        PAYMENT
  ------------------------------------ */
  window.simulatePayment = (method) => {
    if (!currentUser || currentUser.name === "Guest") {
      alert("Please login to complete payment.");
      show("screen-login");
      return;
    }

    lastBooking.payment = method;

    fetch("http://localhost:5000/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userName: currentUser.name,
        email: currentUser.email,
        vehicleType: lastBooking.type,
        from: lastBooking.from,
        to: lastBooking.to,
        date: lastBooking.date,
        pnr: lastBooking.pnr,
        seats: lastBooking.seats,
        passengers: lastBooking.passengers,
        price: lastBooking.price,
        paymentMode: method,
      }),
    });

    renderFinal();
    show("screen-final");
  };

  function renderFinal() {
    $("#finalUser").innerText = lastBooking.user;

    $("#finalTicket").innerHTML = `
      <div class="final-ticket" style="padding:20px;border-radius:14px;background:white;color:#222;">
        <h3 style="margin-bottom:10px;">${lastBooking.type} Ticket (${
          lastBooking.pnr
        })</h3>

        <div class="row">
          <b>Route:</b> <span>${lastBooking.from} → ${lastBooking.to}</span>
        </div>

        <div class="row">
          <b>Date:</b> <span>${lastBooking.date}</span>
        </div>

        <div class="row">
          <b>Seats:</b> <span>${lastBooking.seats.join(", ")}</span>
        </div>

        <div class="row">
          <b>Total Fare:</b> <span>INR ${
            lastBooking.price * lastBooking.pax
          }</span>
        </div>

        <h4 style="margin-top:15px;">Passengers</h4>
        ${lastBooking.passengers
          .map(
            (p, i) => `<p>${i + 1}. ${p.name} (${p.age} yrs, ${p.gender})</p>`,
          )
          .join("")}
      </div>
    `;
  }

  /* ------------------------------------
        PDF GENERATOR (with QR)
  ------------------------------------ */
  $("#downloadPdf").addEventListener("click", async () => {
    if (!lastBooking) return alert("No booking found.");

    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF("p", "pt", "a4");
    let y = 50;

    // Header bar
    pdf.setFillColor(70, 115, 255);
    pdf.rect(0, 0, 595, 70, "F");

    pdf.setFont("Helvetica", "bold");
    pdf.setFontSize(26);
    pdf.setTextColor(255, 255, 255);
    pdf.text("Travel Sathi", 40, 45);

    pdf.setFontSize(11);
    pdf.text("Indian Transport Ticketing", 40, 62);

    // Content
    y = 110;
    pdf.setFontSize(20);
    pdf.setTextColor(0, 0, 0);
    pdf.text(`${lastBooking.type} Ticket`, 40, y);
    y += 25;

    pdf.setFontSize(14);
    pdf.text(`PNR: ${lastBooking.pnr}`, 40, y);
    y += 18;
    pdf.text(`Name: ${lastBooking.user}`, 40, y);
    y += 18;
    pdf.text(`Route: ${lastBooking.from} → ${lastBooking.to}`, 40, y, {
      charSpace: 0,
    });
    y += 18;
    pdf.text(`Date: ${lastBooking.date}`, 40, y);
    y += 18;
    pdf.text(`Seats: ${lastBooking.seats.join(", ")}`, 40, y);
    y += 18;
    pdf.text(`Total Fare: INR ${lastBooking.price * lastBooking.pax}`, 40, y);

    let pY = y + 35;
    pdf.setFontSize(16);
    pdf.text("Passengers", 40, pY);
    pY += 20;
    pdf.setFontSize(13);
    lastBooking.passengers.forEach((p, i) => {
      pdf.text(`${i + 1}. ${p.name} - ${p.age} yrs - ${p.gender}`, 40, pY);
      pY += 16;
    });

    // Build the text we want encoded in QR
    const passengerText = lastBooking.passengers
      .map((p, i) => `${i + 1}. ${p.name} (${p.age}, ${p.gender})`)
      .join("\n");

    const qrTicketText =
      `PNR: ${lastBooking.pnr}\n` +
      `Name: ${lastBooking.user}\n` +
      `Route: ${lastBooking.from} -> ${lastBooking.to}\n` +
      `Date: ${lastBooking.date}\n` +
      `Seats: ${lastBooking.seats.join(", ")}\n` +
      `Passengers:\n${passengerText}\n` +
      `Fare: INR ${lastBooking.price * lastBooking.pax}`;

    const qrData = await QRCode.toDataURL(qrTicketText, {
      errorCorrectionLevel: "H",
    });

    // Place QR inside PDF on the right
    pdf.addImage(qrData, "PNG", 400, 120, 150, 150);
    pdf.setFontSize(12);
    pdf.text("Scan for ticket details", 400, 285);

    // Journey guidelines
    let gY = pY + 40;
    pdf.setFontSize(16);
    pdf.text("Journey Guidelines", 40, gY);
    gY += 20;
    pdf.setFontSize(12);
    const rules = [
      "• Keep your vehicle clean.",
      "• Maintain silence inside transport.",
      "• Luggage is passenger's responsibility.",
      "• Follow staff instructions.",
      "• Reach the boarding point 15 mins early.",
      "• Do not litter inside the vehicle.",
      "• Respect co-passengers.",
      "• Have a safe and happy journey.",
    ];
    rules.forEach((r) => {
      pdf.text(r, 40, gY);
      gY += 16;
    });

    // Save PDF as blob so we can optionally upload or create a blob URL
    const pdfBlob = pdf.output("blob");

    //create blob URL and open locally (works only on this device)
    const blobUrl = URL.createObjectURL(pdfBlob);

    const tmpName = `${lastBooking.pnr}_ticket.pdf`;
    const a = document.createElement("a");
    a.href = blobUrl;
    a.download = tmpName;
    document.body.appendChild(a);
    a.click();
    a.remove();

    // Show blob URL in console for debugging
    console.log("Local blob URL (valid in this browser session):", blobUrl);
  });

  /* ------------------------------------
        MY BOOKINGS (IRCTC style)
  ------------------------------------ */
  function renderMyBookingsForCurrentUser() {
    if (!currentUser || !currentUser.email) {
      $("#bookingList").innerHTML = "<p>Please login to view bookings.</p>";
      return;
    }

    $("#bookingList").innerHTML = "<p class='muted'>Loading bookings...</p>";

    fetch(`http://localhost:5000/api/bookings/${currentUser.email}`)
      .then((res) => res.json())
      .then((bookings) => {
        if (!bookings || bookings.length === 0) {
          $("#bookingList").innerHTML = "<p>No bookings found.</p>";
          return;
        }

        // ✅ TODAY (00:00 time)
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // ✅ FILTER OUT EXPIRED BOOKINGS
        const validBookings = bookings.filter((b) => {
          if (!b.date) return false;

          // convert DD-MM-YYYY → Date
          const [dd, mm, yyyy] = b.date.split("-");
          const bookingDate = new Date(yyyy, mm - 1, dd);
          bookingDate.setHours(0, 0, 0, 0);

          return bookingDate >= today;
        });

        if (validBookings.length === 0) {
          $("#bookingList").innerHTML =
            "<p class='muted'>No active bookings found.</p>";
          return;
        }

        $("#bookingList").innerHTML = validBookings
          .map(
            (b) => `
      <div class="ticket-card" style="margin-bottom:12px;">
        <div class="ticket-left">
          <div class="ticket-title">${b.vehicleType}</div>
          <div class="ticket-route">${b.from} → ${b.to}</div>
          <div class="ticket-pnr">PNR: ${b.pnr}</div>
          <div class="ticket-route">Date: ${b.date}</div>

          <div class="ticket-route">
            Status:
            <b style="color:${b.status === "Cancelled" ? "red" : "green"}">
              ${b.status}
            </b>
          </div>
        </div>

        <div class="ticket-right">
          <div class="ticket-price">₹${b.price}</div>

          ${
            b.status !== "Cancelled"
              ? `<button class="btn ghost" onclick="openBookingFromDB('${b._id}')">
                   Open
                 </button>`
              : `<span style="color:red;font-weight:600;">Cancelled</span>`
          }
        </div>
      </div>
    `,
          )
          .join("");
      })
      .catch(() => {
        $("#bookingList").innerHTML = "<p>Error loading bookings.</p>";
      });
  }
  window.openBookingFromDB = function (id) {
    fetch(`http://localhost:5000/api/bookings/${currentUser.email}`)
      .then((res) => res.json())
      .then((bookings) => {
        const b = bookings.find((x) => x._id === id);
        if (!b) return;

        lastBooking = {
          type: b.vehicleType,
          from: b.from,
          to: b.to,
          date: b.date,
          pnr: b.pnr,
          seats: b.seats,
          passengers: b.passengers,
          price: b.price,
          pax: b.passengers.length,
          user: b.userName,
        };

        renderFinal();
        show("screen-final");
      });
  };

  // CANCEL BOOKING (FINAL)
  const cancelBtn = document.getElementById("cancelBooking");

  if (cancelBtn) {
    cancelBtn.onclick = async () => {
      if (!lastBooking) {
        alert("No booking to cancel.");
        return;
      }

      const ok = confirm(`Cancel booking with PNR ${lastBooking.pnr}?`);
      if (!ok) return;

      try {
        // ✅ IMPORTANT: await fetch and store response
        const res = await fetch(
          `http://localhost:5000/api/bookings/pnr/${lastBooking.pnr}/cancel`,
          { method: "PUT" },
        );

        const data = await res.json();

        if (!data.success) {
          alert(data.message || "Cancel failed");
          return;
        }

        alert("Booking cancelled successfully");

        // optional: refresh bookings list
        renderMyBookingsForCurrentUser();

        // clear local state
        lastBooking = null;
        window.chosenVehicle = null;
        show("screen-vehicle");
      } catch (err) {
        alert("Server error while cancelling");
      }
    };
  }

  /* RETURN TICKET: go to choose vehicle (as requested) */
  $("#btnReturn").onclick = () => {
    window.chosenVehicle = null;
    show("screen-vehicle");
  };
});
