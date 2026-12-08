
const API_URL = "http://localhost:8080/DarijaTranslatorf/api/translator/translate";

chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: "translate-darija",
        title: "Traduire en Darija",
        contexts: ["selection"]
    });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId === "translate-darija") {
        const selectedText = info.selectionText;

        chrome.storage.local.set({
            selectedText: selectedText
        });

        chrome.sidePanel.open({
            windowId: tab.windowId
        });
    }
});
