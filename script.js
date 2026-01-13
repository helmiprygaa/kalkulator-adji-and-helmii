const display = document.getElementById("display");
const buttons = document.querySelectorAll(".calc-btn");
const historyBox = document.getElementById("history");
const historyToggle = document.getElementById("historyToggle");

const operators = ["+", "−", "×", "÷"];

/* ================= INPUT BUTTON ================= */
buttons.forEach(btn => {
    btn.addEventListener("click", () => {
        const value = btn.innerText;

        if (value === "C") return clearDisplay();
        if (value === "⌫") return deleteLast();
        if (value === "=") return calculate();

        // Trigonometri
        if (["sin", "cos", "tan"].includes(value)) {
            append(value + "(");
            return;
        }

        append(value);
    });
});

/* ================= DISPLAY ================= */
function append(value) {
    let text = display.innerText;
    const lastChar = text.slice(-1);

    // Reset dari 0
    if (text === "0" && !operators.includes(value)) {
        display.innerText = value;
        return;
    }

    // ===== OPERATOR LOGIC =====
    if (operators.includes(value)) {

        // Tidak boleh operator di awal
        if (text === "0") return;

        // Jika terakhir operator → GANTI
        if (operators.includes(lastChar)) {
            display.innerText = text.slice(0, -1) + value;
            return;
        }

        // Jika sebelumnya angka → BOLEH TAMBAH
        display.innerText += value;
        return;
    }

    // Default (angka, titik, kurung)
    display.innerText += value;
}

function clearDisplay() {
    display.innerText = "0";
}

function deleteLast() {
    display.innerText = display.innerText.slice(0, -1) || "0";
}

/* ================= FORMAT ANGKA ================= */
function formatNumber(num) {
    if (isNaN(num)) return num;
    return Number(num).toLocaleString("id-ID", {
        maximumFractionDigits: 10
    });
}

/* ================= TRIGONOMETRI (DERAJAT) ================= */
function convertTrig(exp) {
    return exp
        .replace(/sin\(([^)]+)\)/g, 'Math.sin(($1)*Math.PI/180)')
        .replace(/cos\(([^)]+)\)/g, 'Math.cos(($1)*Math.PI/180)')
        .replace(/tan\(([^)]+)\)/g, 'Math.tan(($1)*Math.PI/180)');
}

/* ================= KALKULATOR ================= */
function calculate() {
    try {
        let original = display.innerText;

        let exp = original
            .replace(/\./g, "")
            .replace(/,/g, ".")
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/−/g, "-");

        exp = convertTrig(exp);

        let result = eval(exp);

        addHistory(original, formatNumber(result));
        display.innerText = formatNumber(result);
    } catch {
        display.innerText = "Error";
    }
}

/* ================= HISTORY ================= */
function addHistory(exp, result) {
    const item = document.createElement("div");
    item.className = "history-item";

    const text = document.createElement("span");
    text.textContent = `${exp} = ${result}`;

    const del = document.createElement("button");
    del.className = "delete-history";
    del.textContent = "×";
    del.onclick = () => item.remove();

    item.appendChild(text);
    item.appendChild(del);
    historyBox.appendChild(item);
}

/* ================= TOGGLE HISTORY ================= */
historyToggle.addEventListener("click", () => {
    historyBox.classList.toggle("active");
});

/* ================= KEYBOARD SUPPORT ================= */
document.addEventListener("keydown", e => {

    // ANGKA
    if (/^[0-9]$/.test(e.key)) {
        append(e.key);
        return;
    }

    // OPERATOR
    if (["+", "-", "*", "/"].includes(e.key)) {
        const map = {
            "+": "+",
            "-": "−",
            "*": "×",
            "/": "÷"
        };
        append(map[e.key]);
        return;
    }

    // TITIK & KURUNG
    if ([".", ",", "(", ")"].includes(e.key)) {
        append(e.key);
        return;
    }

    // ENTER
    if (e.key === "Enter") {
        calculate();
        return;
    }

    // BACKSPACE
    if (e.key === "Backspace") {
        deleteLast();
        return;
    }

    // ESC
    if (e.key === "Escape") {
        clearDisplay();
        return;
    }

    // BLOKIR HURUF
    if (/[a-zA-Z]/.test(e.key)) {
        e.preventDefault();
    }
});
