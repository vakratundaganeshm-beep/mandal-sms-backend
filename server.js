// Vakratunda Ganesh Mandal - SMS backend
// This tiny server holds the MSG91 API key SAFELY (never in the website's
// public HTML/JS) and sends the actual thank-you SMS to donors.

const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// The MSG91 Auth Key lives ONLY here, as an environment variable set on
// your hosting provider (Render/Railway). It is never written into this
// file and never sent to the browser.
const MSG91_AUTH_KEY = process.env.MSG91_AUTH_KEY;

// Your MSG91 Sender ID (6 characters, approved during DLT/Sender ID setup).
// Example: "VKGNSH". Set this as an env variable too, or hardcode once you
// have it approved.
const MSG91_SENDER_ID = process.env.MSG91_SENDER_ID || "MSGIND";

// Your approved DLT Template ID from MSG91 (required for India).
const MSG91_TEMPLATE_ID = process.env.MSG91_TEMPLATE_ID || "";

app.get("/", (req, res) => {
  res.send("Vakratunda Ganesh Mandal SMS backend is running.");
});

app.post("/send-thank-you", async (req, res) => {
  try {
    const { name, amount, mobile } = req.body;

    if (!name || !amount || !mobile) {
      return res.status(400).json({ ok: false, error: "Missing name, amount, or mobile." });
    }

    if (!MSG91_AUTH_KEY) {
      return res.status(500).json({
        ok: false,
        error: "Server is missing MSG91_AUTH_KEY. Set it in your hosting provider's Environment Variables.",
      });
    }

    const message =
      "Ganpati Bappa Morya! Dear " + name +
      ", thank you for your generous Vargani of Rs " + amount +
      " to Vakratunda Ganesh Mandal. - Mandal Committee";

    const payload = {
      template_id: MSG91_TEMPLATE_ID,
      short_url: "0",
      recipients: [
        {
          mobiles: "91" + mobile,
          NAME: name,
          AMOUNT: String(amount),
        },
      ],
    };

    const response = await fetch("https://control.msg91.com/api/v5/flow/", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        authkey: MSG91_AUTH_KEY,
      },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({ ok: false, error: data });
    }

    return res.json({ ok: true, message: "SMS sent!", data });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ ok: false, error: "Server error sending SMS." });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log("Server running on port " + PORT);
});
