const defaultAiPrompt = `You are part of a quiz app. DO NOT change the question text. Generate 1 correct answer and 3 incorrect answers for the question. Answer1 MUST BE the correct answer. Use simple and easy language!`;

// ⚠️ Replace this with your own OpenAI API key (never expose it publicly in production)

window.onload = function () {
  const aiPromptField = document.getElementById("ai-prompt");
  if (aiPromptField) aiPromptField.value = defaultAiPrompt;

  const aiButton = document.getElementById("ai-button");
  if (aiButton) {
    aiButton.addEventListener("click", async function (e) {
      e.preventDefault();
      await generateAiAnswerForm();
    });
  }
};

async function generateResponse(userPrompt) {
  if (!openAiApiKey) {
    alert("No OpenAI API key!");
    return;
  }

  const url = "https://api.openai.com/v1/chat/completions";
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${openAiApiKey}`,
  };

  const requestBody = {
    model: "gpt-4o-mini", // or "gpt-3.5-turbo" if you prefer
    messages: [{ role: "user", content: userPrompt }],
    temperature: 0.7,
  };

  try {
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(requestBody),
    });

    const data = await response.json();
    console.log("ChatGPT raw response:", data);

    if (
      data.choices &&
      data.choices.length > 0 &&
      data.choices[0].message &&
      data.choices[0].message.content
    ) {
      return data.choices[0].message.content;
    } else {
      console.error("Unexpected ChatGPT response:", data);
      throw new Error("No response from ChatGPT.");
    }
  } catch (error) {
    console.error("Error:", error);
    alert("There was an error during generation. Please try again!");
  }
}

async function generateAiAnswer(question) {
  const userPromptField = document.getElementById("ai-prompt");
  const userPrompt = `${userPromptField.value} 
  Question: "${question}". 
  Your answer MUST BE a valid JSON object like this:
  {
    "question": "${question}",
    "answer1": "correct answer",
    "answer2": "wrong answer",
    "answer3": "wrong answer",
    "answer4": "wrong answer"
  }`;

  const response = await generateResponse(userPrompt);
  console.log("ChatGPT Response (raw):", response);

  if (!response || !response.includes("answer1")) {
    throw new Error("ChatGPT response missing required fields");
  }

  return response;
}

async function generateAiAnswerForm() {
  const questionField = document.getElementById("question");
  const answer1Field = document.getElementById("answer1");

  if (!questionField) {
    console.error("Missing question input field in HTML.");
    return;
  }

  const question = questionField.value.trim();
  if (!question) {
    alert("Please enter a question first.");
    return;
  }

  try {
    const response = await generateAiAnswer(question);

    // Remove code fences if the model wraps JSON in ```json ... ```
    const cleanResponse = response.replace(/```json|```/g, "").trim();
    const responseJson = JSON.parse(cleanResponse);

    // Fill answers
    answer1Field.value = responseJson.answer1 || "";
    document.getElementById("answer2").value = responseJson.answer2 || "";
    document.getElementById("answer3").value = responseJson.answer3 || "";
    document.getElementById("answer4").value = responseJson.answer4 || "";
  } catch (error) {
    console.error("Error:", error);
    alert("There was an error during generation. Please try again!");
  }
}
