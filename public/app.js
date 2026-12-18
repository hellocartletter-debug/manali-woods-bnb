const form = document.querySelector("#enquiryForm");
const statusBox = document.querySelector("#formStatus");
const checkIn = form.querySelector('[name="checkIn"]');
const checkOut = form.querySelector('[name="checkOut"]');
const today = new Date();
const localToday = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0,10);
checkIn.min = localToday;
checkOut.min = localToday;
checkIn.addEventListener("change", () => { checkOut.min = checkIn.value || localToday; if (checkOut.value && checkOut.value <= checkIn.value) checkOut.value = ""; });
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  statusBox.textContent = "Sending your enquiry…";
  statusBox.className = "form-status";
  const data = Object.fromEntries(new FormData(form).entries());
  try {
    const response = await fetch("/api/enquiries", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Something went wrong.");
    statusBox.textContent = `Enquiry received. Reference #${result.reference}. The property team will contact you to confirm availability.`;
    statusBox.className = "form-status success";
    form.reset();
    checkIn.min = localToday; checkOut.min = localToday;
  } catch (error) {
    statusBox.textContent = error.message + " You can also contact the property directly on WhatsApp.";
    statusBox.className = "form-status error";
  }
});
