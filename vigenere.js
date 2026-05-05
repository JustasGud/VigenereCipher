const readline = require("readline/promises");
const { stdin: input, stdout: output } = require("process");

const rl = readline.createInterface({ input, output });

// Pagrindinio režimo abėcėlė - aiškiai apibrėžta masyve
const ALPHABET = [
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
  "G",
  "H",
  "I",
  "J",
  "K",
  "L",
  "M",
  "N",
  "O",
  "P",
  "Q",
  "R",
  "S",
  "T",
  "U",
  "V",
  "W",
  "X",
  "Y",
  "Z",
];

const ASCII_START = 32;
const ASCII_END = 126;
const ASCII_RANGE = ASCII_END - ASCII_START + 1;

async function main() {
  while (true) {
    console.clear();
    console.log("Vigenère šifravimo ir dešifravimo sistema");
    console.log("1 - Pagrindinis režimas (tik raidės A-Z)");
    console.log("2 - Išplėstinis ASCII režimas (32-126)");
    console.log("0 - Išeiti");

    const choice = (await rl.question("Pasirinkite režimą: ")).trim();

    if (choice === "1") {
      await runBasicMode();
    } else if (choice === "2") {
      await runAsciiMode();
    } else if (choice === "0") {
      console.log("Programa baigta.");
      break;
    } else {
      console.log("Neteisingas pasirinkimas.");
      await rl.question("Paspauskite Enter tęsti...");
    }
  }

  rl.close();
}

async function runBasicMode() {
  console.clear();
  console.log("PAGRINDINIS REŽIMAS");
  console.log("Šifruojamos tik A-Z raidės. Kiti simboliai lieka nepakeisti.");
  console.log("");

  const text = await rl.question("Įveskite tekstą: ");
  const key = await readValidBasicKey();

  const encrypted = encryptBasic(text, key);
  const decrypted = decryptBasic(encrypted, key);

  console.log("");
  console.log("Originalus tekstas : " + text);
  console.log("Raktas             : " + key);
  console.log("Užšifruotas tekstas: " + encrypted);
  console.log("Dešifruotas tekstas: " + decrypted);
  console.log("");

  await rl.question("Paspauskite Enter tęsti...");
}

async function runAsciiMode() {
  console.clear();
  console.log("IŠPLĖSTINIS ASCII REŽIMAS");
  console.log("Šifruojami visi simboliai iš intervalo 32-126.");
  console.log("");

  const text = await rl.question("Įveskite tekstą: ");
  const key = await readValidAsciiKey();

  const encrypted = encryptAscii(text, key);
  const decrypted = decryptAscii(encrypted, key);

  console.log("");
  console.log("Originalus tekstas : " + text);
  console.log("Raktas             : " + key);
  console.log("Užšifruotas tekstas: " + encrypted);
  console.log("Dešifruotas tekstas: " + decrypted);
  console.log("");

  await rl.question("Paspauskite Enter tęsti...");
}

async function readValidBasicKey() {
  while (true) {
    const key = (await rl.question("Įveskite raktą (tik raidės A-Z): ")).trim();

    if (key.length === 0) {
      console.log("Klaida - raktas negali būti tuščias.");
      continue;
    }

    let valid = true;
    for (const ch of key) {
      const upper = ch.toUpperCase();
      if (!/[A-Z]/.test(upper) || !ALPHABET.includes(upper)) {
        valid = false;
        break;
      }
    }

    if (!valid) {
      console.log("Klaida - rakte gali būti tik A-Z raidės.");
      continue;
    }

    return key.toUpperCase();
  }
}

async function readValidAsciiKey() {
  while (true) {
    const key = await rl.question("Įveskite raktą (ASCII 32-126): ");

    if (key.length === 0) {
      console.log("Klaida - raktas negali būti tuščias.");
      continue;
    }

    let valid = true;
    for (const ch of key) {
      const code = ch.charCodeAt(0);
      if (code < ASCII_START || code > ASCII_END) {
        valid = false;
        break;
      }
    }

    if (!valid) {
      console.log(
        "Klaida - rakte turi būti tik simboliai iš ASCII intervalo 32-126.",
      );
      continue;
    }

    return key;
  }
}

function encryptBasic(text, key) {
  return processBasic(text, key, true);
}

function decryptBasic(text, key) {
  return processBasic(text, key, false);
}

function processBasic(text, key, encrypt) {
  let result = "";
  let keyIndex = 0;

  for (const ch of text) {
    const upperChar = ch.toUpperCase();

    if (ALPHABET.includes(upperChar)) {
      const textPos = ALPHABET.indexOf(upperChar);
      const keyPos = ALPHABET.indexOf(key[keyIndex % key.length]);

      let newPos;
      if (encrypt) {
        newPos = (textPos + keyPos) % ALPHABET.length;
      } else {
        newPos = (textPos - keyPos + ALPHABET.length) % ALPHABET.length;
      }

      let newChar = ALPHABET[newPos];

      if (ch === ch.toLowerCase() && ch !== ch.toUpperCase()) {
        newChar = newChar.toLowerCase();
      }

      result += newChar;
      keyIndex++;
    } else {
      result += ch;
    }
  }

  return result;
}

function encryptAscii(text, key) {
  return processAscii(text, key, true);
}

function decryptAscii(text, key) {
  return processAscii(text, key, false);
}

function processAscii(text, key, encrypt) {
  let result = "";

  for (let i = 0; i < text.length; i++) {
    const textChar = text[i];
    const keyChar = key[i % key.length];

    const textCode = textChar.charCodeAt(0);
    const keyCode = keyChar.charCodeAt(0);

    if (textCode >= ASCII_START && textCode <= ASCII_END) {
      const textPos = textCode - ASCII_START;
      const keyPos = keyCode - ASCII_START;

      let newPos;
      if (encrypt) {
        newPos = (textPos + keyPos) % ASCII_RANGE;
      } else {
        newPos = (textPos - keyPos + ASCII_RANGE) % ASCII_RANGE;
      }

      result += String.fromCharCode(newPos + ASCII_START);
    } else {
      result += textChar;
    }
  }

  return result;
}

main().catch((err) => {
  console.error("Įvyko klaida:", err);
  rl.close();
});
