const $ = (id) => document.getElementById(id);
const diagramScreen = $("diagram-screen");
const diagramStage = $("diagram-stage");
if (diagramScreen.showModal) {
  $("diagram-present").addEventListener("click", async (event) => {
    event.preventDefault();
    diagramScreen.showModal();
    if (document.fullscreenEnabled) {
      // Browsers that restrict fullscreen still show the viewport-sized dialog.
      await diagramStage.requestFullscreen().catch(() => {});
    }
  });
  $("diagram-exit").addEventListener("click", () => diagramScreen.close());
  diagramScreen.addEventListener("close", () => {
    if (document.fullscreenElement === diagramStage) document.exitFullscreen();
    $("diagram-present").focus({ preventScroll: true });
  });
  diagramScreen.addEventListener("fullscreenchange", () => {
    if (!document.fullscreenElement && diagramScreen.open) diagramScreen.close();
  });
}

const chatSections = new Set(["#berkas", "#percakapan", "#arsip-telkom", "#analitik", "#studi-kasus"]);
function openSavedChatLink() {
  if (chatSections.has(location.hash) || location.hash === "#chat") {
    const target = new URL("./chat.html", location.href);
    target.search = location.search;
    target.hash = ["#chat", "#percakapan"].includes(location.hash) ? "#percakapan" : "#berkas";
    location.replace(target);
  }
}
openSavedChatLink();
window.addEventListener("hashchange", openSavedChatLink);
