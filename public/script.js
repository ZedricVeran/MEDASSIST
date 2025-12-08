const chatbox = document.getElementById("chatbox");
const messagesContainer = document.getElementById("messages-container");
const welcomeScreen = document.getElementById("welcome-screen");
const sendBtn = document.getElementById("sendBtn");
const userInput = document.getElementById("userInput");
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("sidebar-overlay");

// --- SIDEBAR LOGIC ---
function toggleSidebar() {
  const isMobile = window.innerWidth < 768;

  if (isMobile) {
    if (sidebar.classList.contains("-translate-x-full")) {
      sidebar.classList.remove("-translate-x-full");
      overlay.classList.remove("hidden");
      setTimeout(() => overlay.classList.remove("opacity-0"), 10);
    } else {
      sidebar.classList.add("-translate-x-full");
      overlay.classList.add("opacity-0");
      setTimeout(() => overlay.classList.add("hidden"), 300);
    }
  } else {
    sidebar.classList.toggle("md:flex");
    sidebar.classList.toggle("hidden");
  }
}

window.addEventListener('resize', () => {
  if (window.innerWidth >= 768) {
    overlay.classList.add("hidden", "opacity-0");
    sidebar.classList.remove("-translate-x-full");
    sidebar.classList.add("md:flex"); 
    sidebar.classList.remove("hidden");
  } else {
    sidebar.classList.add("-translate-x-full");
  }
});

// --- CHAT LOGIC ---
sendBtn.onclick = sendMessage;

userInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});

function appendMessage(sender, text) {
  if (welcomeScreen && !welcomeScreen.classList.contains('hidden')) {
    welcomeScreen.classList.add('hidden');
    chatbox.classList.remove('justify-center'); 
  }

  const msgDiv = document.createElement("div");
  
  if (sender === "user") {
    msgDiv.className = "flex justify-end mb-4 animate-fade-in";
    msgDiv.innerHTML = `
      <div class="bg-blue-600 text-white px-5 py-3 rounded-2xl rounded-tr-sm max-w-[85%] shadow-md">
        <p class="text-sm md:text-base">${escapeHtml(text)}</p>
      </div>
    `;
  } else {
    let formatted = escapeHtml(text);
    formatted = formatted.replace(/\n/g, "<br>");
    formatted = formatted.replace(/•/g, "<span class='ml-4'>•</span>");
    
    msgDiv.className = "flex gap-4 mb-6 animate-fade-in group";
    msgDiv.innerHTML = `
      <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1 border border-blue-200">
         <img src="../logo/[INTSYS1] MEDIASSIST CHATBOT LOGO (2).png" alt="Bot Logo" class="w-6 h-6 object-contain">
      </div>
      <div class="flex-1 bg-transparent text-slate-700 pt-1">
        <p class="text-sm md:text-base leading-relaxed">${formatted}</p>
        
        <div class="flex gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button class="text-slate-400 hover:text-blue-600"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"></path></svg></button>
          <button class="text-slate-400 hover:text-red-600"><svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.736 3h4.018a2 2 0 01.485.06l3.76.94m-7 10v5a2 2 0 002 2h.095c.5 0 .905-.405.905-.905 0-.714.211-1.412.608-2.006L17 13V4m-7 10h2m5-10h2a2 2 0 012 2v6a2 2 0 01-2 2h-2.5"></path></svg></button>
        </div>
      </div>
    `;
  }

  messagesContainer.appendChild(msgDiv);
  chatbox.scrollTo({ top: chatbox.scrollHeight, behavior: 'smooth' });
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function sendMessage() {
  const text = userInput.value.trim();
  if (!text) return;

  appendMessage("user", text);
  userInput.value = "";
  userInput.disabled = true;
  sendBtn.disabled = true;

  const loadingDiv = document.createElement("div");
  loadingDiv.id = "loading-bubble";
  loadingDiv.className = "flex gap-4 mb-4 animate-fade-in";
  loadingDiv.innerHTML = `
    <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 mt-1 border border-blue-200">
       <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
    </div>
    <div class="flex items-center gap-1 h-10">
      <div class="w-2 h-2 bg-blue-400 rounded-full typing-dot"></div>
      <div class="w-2 h-2 bg-blue-400 rounded-full typing-dot"></div>
      <div class="w-2 h-2 bg-blue-400 rounded-full typing-dot"></div>
    </div>
  `;
  messagesContainer.appendChild(loadingDiv);
  chatbox.scrollTo({ top: chatbox.scrollHeight, behavior: 'smooth' });

  try {
    const res = await fetch("http://127.0.0.1:8080/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: text })
    });

    const data = await res.json();
    
    document.getElementById("loading-bubble").remove();
    appendMessage("bot", data.answer);

  } catch (err) {
    document.getElementById("loading-bubble").remove();
    appendMessage("bot", "Error: Cannot connect to the server.");
  } finally {
    userInput.disabled = false;
    sendBtn.disabled = false;
    userInput.focus();
  }
}