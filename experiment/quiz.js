
async function loadQuiz(file, containerId, title) {
  const container = document.getElementById(containerId);

  if (!container) {
    console.error(`${containerId} container not found`);
    return;
  }

  try {
    const response = await fetch(new URL(file, import.meta.url));

    if (!response.ok) {
      throw new Error(`Could not load ${file}`);
    }

    const data = await response.json();
    const questions = data.questions;

    container.innerHTML = "";

    const heading = document.createElement("h3");
    heading.textContent = title;
    container.appendChild(heading);

    let score = 0;
    let submitted = false;

    const form = document.createElement("form");

    questions.forEach((q, index) => {
      const questionBox = document.createElement("div");
      questionBox.className = "quiz-question";

      const questionTitle = document.createElement("p");
      questionTitle.textContent = `${index + 1}. ${q.question}`;
      questionBox.appendChild(questionTitle);

      Object.entries(q.answers).forEach(([key, answer]) => {
        const label = document.createElement("label");
        label.style.display = "block";

        const radio = document.createElement("input");
        radio.type = "radio";
        radio.name = `question-${index}`;
        radio.value = key;
        radio.required = true;

        label.appendChild(radio);
        label.appendChild(document.createTextNode(" " + answer));
        questionBox.appendChild(label);
      });

      const explanation = document.createElement("p");
      explanation.className = "quiz-explanation";
      explanation.hidden = true;
      questionBox.appendChild(explanation);

      form.appendChild(questionBox);
    });

    const submitButton = document.createElement("button");
    submitButton.type = "submit";
    submitButton.textContent = "Submit Test";
    form.appendChild(submitButton);

    const result = document.createElement("h3");
    result.className = "quiz-result";
    result.setAttribute("aria-live", "polite");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (submitted) return;
      submitted = true;
      score = 0;

      questions.forEach((q, index) => {
        const selected = form.querySelector(
          `input[name="question-${index}"]:checked`
        );

        const questionBox = form.children[index];
        const explanation = questionBox.querySelector(
          ".quiz-explanation"
        );

        const correct = selected.value === q.correctAnswer;

        if (correct) score++;

        explanation.textContent =
          q.explanations[selected.value] || "";

        explanation.hidden = false;
        explanation.style.color = correct ? "green" : "crimson";

        questionBox.querySelectorAll("input").forEach(input => {
          input.disabled = true;
        });
      });

      result.textContent =
        `Your Score: ${score} / ${questions.length}`;

      submitButton.disabled = true;
      submitButton.textContent = "Test Submitted";
    });

    container.appendChild(form);
    container.appendChild(result);

  } catch (error) {
    container.textContent =
      "Unable to load quiz. Please refresh the page.";
    console.error(error);
  }
}

loadQuiz("pretest.json", "pretest-container", "Pretest");
loadQuiz("posttest.json", "posttest-container", "Posttest");

