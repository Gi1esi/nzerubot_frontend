const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");
const twilio = require("twilio");

const app = express();
app.use(bodyParser.urlencoded({ extended: false }));

app.post("/sms", async (req, res) => {
  const incomingMsg = req.body.Body; // SMS text from user
  const from = req.body.From;        // user number
  const to = req.body.To;            // your Twilio number

  console.log(`Message from ${from}: ${incomingMsg}`);

  let answer = "Sorry, something went wrong.";

  try {
    // Call your FastAPI RAG backend
    const response = await axios.post("http://127.0.0.1:8000/ask", {
      question: incomingMsg,
    });
    answer = response.data.answer || "No answer found.";
  } catch (err) {
    console.error(err.message);
  }

  // Reply to the SMS with TwiML
  const twiml = new twilio.twiml.MessagingResponse();
  twiml.message(answer);

  res.type("text/xml").send(twiml.toString());
});

const PORT = 3000;
app.listen(PORT, () => console.log(`Node server running on port ${PORT}`));
