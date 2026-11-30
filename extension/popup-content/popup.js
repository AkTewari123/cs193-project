let popup = null;
const start = () =>
  chrome.tabs.query({ active: true, currentWindow: true }, ([tab]) => {
    if (!tab?.url) return;

    chrome.runtime.sendMessage({ type: "GET_TIME_LEFT" }, (response) => {
      // clear prev. interval & stop on an error
      clearInterval(popup);
      if (chrome.runtime.lastError || !response) return;

      const { timeLeft } = response;

      let remaining = timeLeft;
      // start from remaining time & count down
      popup = setInterval(() => {
        if (remaining == null) {
          document.getElementById("time").innerText = "no limit";
        } else {
          // format properly
          document.getElementById("time").innerText =
            remaining > 0
              ? `${Math.floor(remaining / 60)}:${remaining % 60}`
              : `${-1 * remaining} seconds over`;
          remaining -= 0.5;
        }
      }, 500);
    });
  });

start();
chrome.tabs.onActivated.addListener(start);
chrome.tabs.onUpdated.addListener((id, change, tab) => {
  if (tab.active && change.url) start();
});
