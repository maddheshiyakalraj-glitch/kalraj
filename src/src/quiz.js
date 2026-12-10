
const quizzes = {
  pretest: [
    {
      q: "What is a Permanent Magnet Synchronous Motor (PMSM)?",
      options: [
        "A motor using permanent magnets in rotor",
        "A DC motor",
        "A single phase induction motor",
        "A stepper motor"
      ],
      answer: 0
    },
    {
      q: "Which type of supply is generally used for PMSM?",
      options: [
        "DC supply directly",
        "Three phase AC through an inverter",
        "Single phase AC directly",
        "Battery without controller"
      ],
      answer: 1
    },
    {
      q: "What is the function of the inverter?",
      options: [
        "To convert mechanical energy",
        "To convert DC into controlled AC",
        "To store energy",
        "To measure temperature"
      ],
      answer: 1
    }
  ],
  posttest: [
    {
      q: "What is mounted on the rotor of a PMSM?",
      options: [
        "Permanent magnets",
        "Brushes",
        "Commutator",
        "Capacitor"
      ],
      answer: 0
    },
    {
      q: "What does FOC stand for?",
      options: [
        "Field Oriented Control",
        "Frequency Output Circuit",
        "Fixed Operating Current",
        "Field Output Converter"
      ],
      answer: 0
    },
    {
      q: "Which quantity controls the torque in FOC?",
      options: [
        "Direct-axis current only",
        "Quadrature-axis current",
        "Supply frequency only",
        "Rotor temperature"
      ],
      answer: 1
    }
  ]
};

function createQuiz(sectionId, questions, title) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  section.innerHTML = `
    <h2>${title}</h2>
    <p>Select the correct answer for each question.</p>
    <form class="quiz-form">
      ${questions.map((item, index) => `
        <div class="quiz-question">
          <h3>${index + 1}. ${item.q}</h3>
          ${item.options.map((option, optionIndex) => `
            <label class="quiz-option">
              <input type="radio" name="question-${index}" value="${optionIndex}">
              ${option}
            </label>
          `).join("")}
          <p class="quiz-feedback" id="${sectionId}-feedback-${index}"></p>
        </div>
      `).join("")}
      <button type="submit" class="quiz-submit">Submit Answers</button>
      <p class="quiz-result" aria-live="polite"></p>
    </form>
  `;

  const form = section.querySelector(".quiz-form");

  form.addEventListener("submit", function(event) {
    event.preventDefault();

    let score = 0;

    questions.forEach((item, index) => {
      const selected = form.querySelector(
        `input[name="question-${index}"]:checked`
      );
      const feedback = document.getElementById(
        `${sectionId}-feedback-${index}`
      );

      if (selected && Number(selected.value) === item.answer) {
        score++;
        feedback.textContent = "Correct answer!";
        feedback.style.color = "green";
      } else {
        feedback.textContent =
          "Incorrect. Correct answer: " + item.options[item.answer];
        feedback.style.color = "red";
      }
    });

    section.querySelector(".quiz-result").textContent =
      `Your Score: ${score} / ${questions.length}`;
  });
}

function startQuizzes() {
  createQuiz("pretest", quizzes.pretest, "Pre-Test");
  createQuiz("posttest", quizzes.posttest, "Post-Test");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startQuizzes);
} else {
  startQuizzes();
}