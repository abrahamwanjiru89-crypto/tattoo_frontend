const adminBtn = document.getElementById("adminBtn");
const adminTabs = document.querySelectorAll(".admin-tab");
const adminTabContents = document.querySelectorAll(".admin-tab-content");
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");


hamburger?.addEventListener("click", () => {
  navMenu.classList.toggle("active");
});

const successModal = document.getElementById("successModal");
const adminModal = document.getElementById("adminModal");
const printConfirmation = document.getElementById("printConfirmation");

document.querySelectorAll(".modal .close, #closeModalBtn").forEach(btn => {
  btn?.addEventListener("click", () => {
    successModal.style.display = "none";
    adminModal.style.display = "none";
  });
});


window.onclick = e => {
  if (e.target === successModal) successModal.style.display = "none";
  if (e.target === adminModal) adminModal.style.display = "none";
};


//
// ======================
// CUSTOMER BOOKING FORM
// ======================
// Saves booking data into browser localStorage
//
const bookingForm = document.getElementById("bookingForm");

if (bookingForm) {
  bookingForm.addEventListener("submit", e => {
    e.preventDefault();

    // User enters optional deposit amount
    const depositInput = prompt("Enter deposit amount (optional):", "");
    const deposit = parseFloat(depositInput) || 0;

    // Collect information from form
    const booking = {
      id: Date.now(),
      name: bookingForm.name.value.trim(),
      email: bookingForm.email.value.trim(),
      phone: bookingForm.phone.value.trim(),
      date: bookingForm.date.value,
      time: bookingForm.time.value,
      size: bookingForm.size.value,
      placement: bookingForm.placement.value,
      design: bookingForm.design.value.trim(),
      deposit,
      createdAt: new Date().toLocaleString(),
      status: "Pending"
    };

    // // Save locally
    const bookings = JSON.parse(localStorage.getItem("bookings")) || [];
    bookings.push(booking);
    localStorage.setItem("bookings", JSON.stringify(bookings));

    // Show success message
    successModal.style.display = "block";
    bookingForm.reset();
  });
}
adminBtn?.addEventListener("click", () => {
  const pass = prompt("Enter Admin Password:");
  if (pass === "admin123") {
    adminModal.style.display = "block";
    setTimeout(() => {
      loadBookings();
      loadAdminGallery();
    }, 150);
  } else {
    alert("Incorrect password!");
  }
});


// Switch between “Bookings” and “Gallery” tabs
adminTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    adminTabs.forEach(t => t.classList.remove("active"));
    adminTabContents.forEach(c => c.classList.remove("active"));

    tab.classList.add("active");
    document.getElementById(`${tab.dataset.tab}Tab`)?.classList.add("active");

    if (tab.dataset.tab === "bookings") loadBookings();
  });
});


//
// ======================
// BOOKINGS LIST + ACTIONS
// ======================
// Admin views, accepts, reschedules, deletes, etc.
//
function loadBookings() {
  const container = document.getElementById("bookingsList");
  const noData = document.getElementById("noBookings");
  const bookings = JSON.parse(localStorage.getItem("bookings")) || [];

  if (!container || !noData) return;

  if (bookings.length === 0) {
    noData.style.display = "block";
    container.innerHTML = "";
    return;
  }

  noData.style.display = "none";

  container.innerHTML = bookings.map(b => `
    <div class="booking-card" data-id="${b.id}">
      <h4>${b.name}</h4>
      <p><strong>Email:</strong> ${b.email}</p>
      <p><strong>Phone:</strong> ${b.phone}</p>
      <p><strong>Date:</strong> ${b.date} @ ${b.time}</p>
      <p><strong>Design:</strong> ${b.design}</p>
      <p><strong>Status:</strong> 
        <span class="status ${b.status.toLowerCase()}">${b.status}</span>
      </p>
      <div class="booking-actions">
        <button class="btn btn-success accept" data-id="${b.id}">Accept</button>
        <button class="btn btn-warning reschedule" data-id="${b.id}">Reschedule</button>
        <button class="btn btn-danger decline" data-id="${b.id}">Decline</button>
        <button class="btn btn-secondary delete-booking" data-id="${b.id}">Delete</button>
      </div>
    </div>
  `).join("");}



  // Assign button actions
  container.querySelectorAll(".accept").forEach(btn =>
    btn.addEventListener("click", () => updateBookingStatus(btn.dataset.id, "Accepted"))
  );
  container.querySelectorAll(".decline").forEach(btn =>
    btn.addEventListener("click", () => updateBookingStatus(btn.dataset.id, "Declined"))
  );
  container.querySelectorAll(".reschedule").forEach(btn =>
    btn.addEventListener("click", () => rescheduleBooking(btn.dataset.id))
  );
  container.querySelectorAll(".delete-booking").forEach(btn =>
    btn.addEventListener("click", () => deleteBooking(btn.dataset.id))
  );


function updateBookingStatus(id, status) {
  const bookings = JSON.parse(localStorage.getItem("bookings")) || [];
  const index = bookings.findIndex(b => b.id == id);
  if (index === -1) return;

  bookings[index].status = status;
  localStorage.setItem("bookings", JSON.stringify(bookings));
  loadBookings();

  sendEmailNotification(bookings[index], status);
}

function rescheduleBooking(id) {
  const newDate = prompt("Enter new date (YYYY-MM-DD):");
  const newTime = prompt("Enter new time (HH:MM):");
  if (!newDate || !newTime) return;

  const bookings = JSON.parse(localStorage.getItem("bookings")) || [];
  const index = bookings.findIndex(b => b.id == id);
  if (index === -1) return;

  bookings[index].date = newDate;
  bookings[index].time = newTime;
  bookings[index].status = "Rescheduled";

  localStorage.setItem("bookings", JSON.stringify(bookings));
  loadBookings();

  sendEmailNotification(bookings[index], "Rescheduled");
}

function deleteBooking(id) {
  if (!confirm("Delete this booking?")) return;

  let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
  bookings = bookings.filter(b => b.id != id);
  localStorage.setItem("bookings", JSON.stringify(bookings));
  loadBookings();
}



// GALLERY MANAGEMENT

const addPhotoBtn = document.getElementById("addPhotoBtn");
const addPhotoForm = document.getElementById("addPhotoForm");
const savePhotoBtn = document.getElementById("savePhoto");
const cancelAddBtn = document.getElementById("cancelAdd");
const adminGallery = document.getElementById("adminGallery");

// Add “choose file” input if not present
let fileInput = document.getElementById("photoFile");
if (!fileInput && addPhotoForm) {
  fileInput = document.createElement("input");
  fileInput.type = "file";
  fileInput.accept = "image/*";
  fileInput.id = "photoFile";
  fileInput.style.marginBottom = "10px";
  addPhotoForm.insertBefore(fileInput, addPhotoForm.firstChild);
}

addPhotoBtn?.addEventListener("click", () => {
  addPhotoForm.style.display = "block";
  addPhotoBtn.style.display = "none";
});

cancelAddBtn?.addEventListener("click", () => {
  addPhotoForm.style.display = "none";
  addPhotoBtn.style.display = "inline-block";
});

// Save new image to localStorage
savePhotoBtn?.addEventListener("click", () => {
  const title = document.getElementById("photoTitle").value.trim();
  const desc = document.getElementById("photoDesc").value.trim();
  const file = fileInput?.files[0];
  if (!title || !file) return alert("Please choose an image and add a title.");

  const reader = new FileReader();
  reader.onload = e => {
    const gallery = JSON.parse(localStorage.getItem("gallery")) || [];
    gallery.push({ id: Date.now(), title, desc, url: e.target.result });
    localStorage.setItem("gallery", JSON.stringify(gallery));

    // Refresh gallery
    document.getElementById("photoTitle").value = "";
    document.getElementById("photoDesc").value = "";
    fileInput.value = "";
    addPhotoForm.style.display = "none";
    addPhotoBtn.style.display = "inline-block";
    loadAdminGallery();
  };
  reader.readAsDataURL(file);
});

function loadAdminGallery() {
  if (!adminGallery) return;

  const gallery = JSON.parse(localStorage.getItem("gallery")) || [];
  adminGallery.innerHTML =
    gallery.length === 0
      ? `<p class="no-data">No photos added yet.</p>`
      : gallery.map(photo => `
        <div class="admin-photo" data-id="${photo.id}">
          <img src="${photo.url}" alt="${photo.title}">
          <h4>${photo.title}</h4>
          <p>${photo.desc || ""}</p>
          <button class="btn btn-secondary delete-photo" data-id="${photo.id}">Delete</button>
        </div>
      `).join("");

  adminGallery.querySelectorAll(".delete-photo").forEach(btn =>
    btn.addEventListener("click", () => deletePhoto(btn.dataset.id))
  );
}

function deletePhoto(id) {
  const gallery = JSON.parse(localStorage.getItem("gallery")) || [];
  const updated = gallery.filter(p => String(p.id) !== String(id));
  localStorage.setItem("gallery", JSON.stringify(updated));
  loadAdminGallery();
}