// 🔹 Firebase Config (same project as admin)
const firebaseConfig = {
  apiKey: "AIzaSyCYJY8PoJSoH_xiyrRHATjj-43j0Q9CrRQ",
  authDomain: "bha-ai-admin.firebaseapp.com",
  projectId: "bha-ai-admin"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

/* ================= ROBOT UI ================= */
const robot = document.createElement("div");
robot.className = "robot-launcher";
robot.innerHTML = `
  <div class="robot-head">
    <div class="robot-face">
      <div>
        <div class="robot-eyes">
          <div class="eye"></div>
          <div class="eye"></div>
        </div>
        <div class="robot-mouth"></div>
      </div>
    </div>
  </div>
  <div class="robot-body"></div>
`;

const container = document.createElement("div");
container.className = "robot-container";
container.appendChild(robot);
document.body.appendChild(container);

/* ================= CHAT WINDOW ================= */
const chat = document.createElement("div");
chat.className = "chatbot-window";
chat.innerHTML = `
  <div class="chat-header">🤖 bhA-Ai (Bhavans Aritifical Intelligence)</div>
  <div class="chat-body" id="chatBody"></div>
`;
document.body.appendChild(chat);

const chatBody = document.getElementById("chatBody");

/* ================= TOGGLE ================= */
robot.onclick = () => {
  chat.style.display = chat.style.display === "block" ? "none" : "block";
  loadHome();
};

/* ================= HOME ================= */
function loadHome() {
  chatBody.innerHTML = `<div class="bot-msg">How can I help you?</div>`;
  // 🔍 Faculty Search Input
const searchInput = document.createElement("input");
searchInput.placeholder = "Search Faculty Name...";
searchInput.style.margin = "10px 0";
searchInput.oninput = () => searchFaculty(searchInput.value);
chatBody.appendChild(searchInput);

  db.collection("modules").onSnapshot(snapshot => {
    snapshot.forEach(doc => {
      const m = doc.data();
      const btn = document.createElement("button");
      btn.textContent = m.name;
      btn.onclick = () => loadModule(m);
      chatBody.appendChild(btn);
    });
  });
}

/* ================= LOAD MODULE ================= */
function loadModule(module) {
  chatBody.innerHTML = `<div class="bot-msg">${module.name}</div>`;

  if (module.type === "simple") {
    db.collection("items")
      .where("module", "==", module.key)
      .get()
      .then(snapshot => {
        snapshot.forEach(doc => {
          const i = doc.data();
          const link = document.createElement("a");
          link.href = i.url;
          link.target = "_blank";
          link.style.display = "block";
          link.style.margin = "8px 0";
          link.textContent = i.title;
          chatBody.appendChild(link);
        });
        backBtn();
      });
  }

  if (module.type === "faculty") {
    loadDepartments();
  }
}

/* ================= FACULTY ================= */

function loadDepartments() {
  chatBody.innerHTML += `<div class="bot-msg">Select Department</div>`;
  db.collection("faculty_departments").get().then(snapshot => {
    snapshot.forEach(doc => {
      const d = doc.data();
      const btn = document.createElement("button");
      btn.textContent = d.name;
      btn.onclick = () => loadFaculty(doc.id, d.name);
      chatBody.appendChild(btn);
    });
    backBtn();
  });
}

function loadFaculty(deptId, deptName) {
  chatBody.innerHTML = `<div class="bot-msg">${deptName} Faculty</div>`;
  db.collection("faculty_members")
    .where("department", "==", deptId)
    .get()
    .then(snapshot => {
      snapshot.forEach(doc => {
        const f = doc.data();
        const link = document.createElement("a");
        link.href = f.url;
        link.target = "_blank";
        link.style.display = "block";
        link.textContent = "👩‍🏫 " + f.name;
        chatBody.appendChild(link);
      });
      backBtn();
    });
}
function searchFaculty(text) {
  if (!text || text.length < 2) return;

  chatBody.innerHTML = `<div class="bot-msg">Faculty Search Results</div>`;

  db.collection("faculty_members").get().then(snapshot => {
    snapshot.forEach(doc => {
      const f = doc.data();
      if (f.name.toLowerCase().includes(text.toLowerCase())) {
        const link = document.createElement("a");
        link.href = f.url;
        link.target = "_blank";
        link.style.display = "block";
        link.style.margin = "6px 0";
        link.textContent = "👩‍🏫 " + f.name;
        chatBody.appendChild(link);
      }
    });

    // Back button
    const back = document.createElement("button");
    back.textContent = "⬅ Back";
    back.onclick = loadHome;
    chatBody.appendChild(back);
  });
}

/* ================= BACK ================= */
function backBtn() {
  const btn = document.createElement("button");
  btn.textContent = "⬅ Back";
  btn.onclick = loadHome;
  chatBody.appendChild(btn);
}
