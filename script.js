const display = document.getElementById("display");
const previousDisplay = document.getElementById("previous-display");
const buttons = document.querySelectorAll("button");

let expression = "";
let finished = false;

// Update calculator display
function updateDisplay() {
  display.value = expression || "0";
}

// Add number or operator
function addValue(value) {
  if (finished && !"+-*/".includes(value)) {
    expression = "";
    previousDisplay.textContent = "";
    finished = false;
  }

  if (finished) {
    finished = false;
  }

  // Prevent multiple operators together
  if ("+-*/".includes(value)) {
    if (expression === "" && value !== "-") {
      return;
    }

    if ("+-*/".includes(expression.slice(-1))) {
      expression = expression.slice(0, -1);
    }
  }

  expression += value;

  updateDisplay();
}

// Add decimal point
function addDecimal() {
  if (finished) {
    expression = "";
    finished = false;
  }

  // Find the current number
  const numbers = expression.split(/[+\-*/]/);
  const currentNumber = numbers[numbers.length - 1];

  if (currentNumber.includes(".")) {
    return;
  }

  if (expression === "" || "+-*/".includes(expression.slice(-1))) {
    expression += "0";
  }

  expression += ".";

  updateDisplay();
}

// Clear calculator
function clearCalculator() {
  expression = "";
  finished = false;

  display.value = "0";
  previousDisplay.textContent = "";
}

// Delete last character
function deleteLast() {
  if (finished) {
    expression = "";
    finished = false;
  } else {
    expression = expression.slice(0, -1);
  }

  updateDisplay();
}

// Change positive / negative
function changeSign() {
  if (expression === "" || finished) {
    expression = "-";
    finished = false;
    updateDisplay();
    return;
  }

  const match = expression.match(/(\d*\.?\d+)$/);

  if (!match) {
    return;
  }

  const number = match[0];
  const start = match.index;

  if (start > 0 && expression[start - 1] === "-") {
    const beforeMinus = expression[start - 2];

    if (beforeMinus === undefined || "+-*/".includes(beforeMinus)) {
      expression = expression.slice(0, start - 1) + number;
    } else {
      expression = expression.slice(0, start) + "-" + number;
    }
  } else {
    expression = expression.slice(0, start) + "-" + number;
  }

  updateDisplay();
}

// Percentage
function calculatePercent() {
  const match = expression.match(/(\d*\.?\d+)$/);

  if (!match) {
    return;
  }

  const number = parseFloat(match[0]);
  const percentage = number / 100;

  expression = expression.slice(0, match.index) + percentage.toString();

  updateDisplay();
}

// Calculate result
function calculate() {
  if (expression === "") {
    return;
  }

  try {
    // Only allow mathematical characters
    if (!/^[0-9+\-*/.() ]+$/.test(expression)) {
      throw new Error("Invalid expression");
    }

    // Avoid expressions ending with an operator
    if ("+-*/".includes(expression.slice(-1))) {
      return;
    }

    previousDisplay.textContent = expression + " =";

    // Evaluate the arithmetic expression
    const result = Function('"use strict"; return (' + expression + ")")();

    if (!Number.isFinite(result)) {
      throw new Error("Invalid calculation");
    }

    expression = Number(result.toPrecision(12)).toString();

    display.value = expression;

    finished = true;
  } catch (error) {
    display.value = "Error";
    expression = "";
    finished = false;
  }
}

// Button click events
buttons.forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    const action = button.dataset.action;

    if (value !== undefined) {
      addValue(value);
    }

    if (action === "clear") {
      clearCalculator();
    }

    if (action === "delete") {
      deleteLast();
    }

    if (action === "decimal") {
      addDecimal();
    }

    if (action === "sign") {
      changeSign();
    }

    if (action === "percent") {
      calculatePercent();
    }

    if (action === "calculate") {
      calculate();
    }
  });
});

// Keyboard support
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (/^[0-9]$/.test(key)) {
    addValue(key);
  }

  if (["+", "-", "*", "/"].includes(key)) {
    addValue(key);
  }

  if (key === ".") {
    addDecimal();
  }

  if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  }

  if (key === "Backspace") {
    deleteLast();
  }

  if (key === "Escape") {
    clearCalculator();
  }
});
