const extractDomain = (url) => {
  // Regex that gets the domain of a URL
  const regex = /([^:\/\n?]+)/gim;
  const match = url.match(regex);
  return match ? match[1] : null;
};
REDIRECT_URL = "http://localhost:3000/";
// run extractDomain on each of the URLs and store the result in a map
// the map is used to see if the user is on a restricted website
const domainMap = {
  [extractDomain("https://www.youtube.com/feed/subscriptions")]: "YouTube",
  [extractDomain("https://www.instagram.com/")]: "Instagram",
  [extractDomain("https://www.tiktok.com/")]: "TikTok",
  [extractDomain("https://x.com/home")]: "X",
  [extractDomain("https://www.facebook.com/")]: "Facebook",
  [extractDomain("https://www.snapchat.com")]: "Snapchat",
  [extractDomain("https://www.pinterest.com/")]: "Pinterest",
  [extractDomain("https://www.linkedin.com/feed/")]: "LinkedIn",
  [extractDomain("https://slowroads.io/")]: "Slowroads.io",
};

// exposed client side because they are public keys and URLs for the Supabase project
const SUPABASE_ANON_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJqenNscHVrYWtndHN5eGxvamZnIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2NzcwMTYsImV4cCI6MjA4NjI1MzAxNn0.2W-Oow156Zfb-m6ZccrVPKN-IVA5gqIm8Z42fUn_AtE";
const SUPABASE_URL = "https://rjzslpukakgtsyxlojfg.supabase.co";
importScripts("../supabase.min.js");
const { createClient } = supabase;

// create client from keys
const supabaseClient = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message.type === "GET_TIME_LEFT") {
    sendResponse({ timeLeft: timeLeft });
    return true;
  }
});

const onStartup = async () => {
  const data = await chrome.storage.local.get(null);
  console.log("All data:", data);
  if (data.session?.user) {
    console.log("Existing Session:", data.session);
    await initSession(data.session.user.id, data.session);
  } else {
    console.log("making user log in, no session");
    // chrome.windows.create({
    //   url: chrome.runtime.getURL("popup-content/popup.html"),
    //   type: "popup",
    //   width: 420,
    //   height: 640,
    //   focused: true,
    // });
  }
};

onStartup();
chrome.runtime.onMessageExternal.addListener((msg, sender, sendResponse) => {
  // catch "SET_SESSION event from the website"
  if (msg.type === "SET_SESSION" && msg.session) {
    chrome.storage.local.set({ session: msg.session }, () => {
      sendResponse({ ok: true });
    });
    console.log("Received session:", msg.session);
    initSession(msg.session.user.id, msg.session)
      .then(() => sendResponse({ ok: true }))
      .catch((err) => sendResponse({ ok: false, error: err.message }));
    return true;
  }
});

supabaseClient.auth.onAuthStateChange((event, session) => {
  // if the session is valid, store it in local storage
  if (session) chrome.storage.local.set({ session });
});

let initRunning = Promise.resolve();

const initSession = (auth_id, session) => {
  // makes it so that you can't setInitialSession functions running at the same time
  // that would cause a race, so we use a promise to return this sequentially
  initRunning = initRunning
    .catch(() => {})
    .then(() => setInitialSession(session));
  return initRunning;
};

const setInitialSession = async (session) => {
  const { data, error } = await supabaseClient.auth.setSession(session);

  if (error || !data.session) {
    console.log(
      "Session invalid — user needs to log in again:",
      error?.code,
      error?.message,
    );
    await supabaseClient.auth.signOut({ scope: "local" });
    await chrome.storage.local.remove("session");
    return;
  }
  // redudant but ensures that the session is stored in local storage
  await chrome.storage.local.set({ session: data.session });
  console.log("we good");

  try {
    await refreshStorage(data.session.user.id);
  } catch (err) {
    console.error("err:", err);
  }
};

// refreshes local storage based on the database
const refreshStorage = async (auth_id) => {
  const { data: userData, error } = await supabaseClient
    .from("users")
    .select("*")
    .eq("auth_id", auth_id)
    .single();

  const { data: scheduleArray, error: screentimeLimitsError } =
    await supabaseClient
      .from("screentime_limits")
      .select("limit_schedule, websites, limit_id, currTime")
      .eq("auth_id", auth_id)
      .single();
  const { data: usageData, error: usageDataError } = await supabaseClient
    .from("usage_data")
    .select("usage_limit_id, minutes_used, last_updated")
    .eq("auth_id", auth_id)
    .single();

  console.log(
    "Fetched user data, screentime limits, and usage data from Supabase.",
  );
  console.log("User data:", userData);
  console.log("Screentime limits:", scheduleArray);
  console.log("Usage data:", usageData);
  if (error || screentimeLimitsError || usageDataError) {
    console.error(
      "Error fetching data from Supabase:",
      error || screentimeLimitsError || usageDataError,
    );
    return;
  }
  console.log("limit_schedule:", scheduleArray["limit_schedule"]);
  console.log("minutes_used:", usageData["minutes_used"]);
  await chrome.storage.local.set({
    userInfo: userData,
    usageData: usageData,
    screentimeLimits: scheduleArray["limit_schedule"],
  });
  console.log("everything good in local storage");
  const data = await chrome.storage.local.get(null);
  console.log("Data in local storage after setting session:", data);
  return data;
};
let tabName = null;
chrome?.webNavigation?.onCommitted.addListener(async (details) => {
  if (details.frameId === 0) {
    clearInterval(saveTimeInterval);
    let prevTab = null;
    if (tabName === null) {
      const tab = await chrome.tabs.get(details.tabId);
      const url = tab.url;
      tabName = domainMap[extractDomain(url)] || extractDomain(url);
    } else {
      prevTab = tabName; // handoff on navigation
    }

    // frameId 0 = main frame only, not iframes
    const tab = await chrome.tabs.get(details.tabId);
    const url = tab.url;
    const data = await chrome.storage.local.get(null);
    tabName = domainMap[extractDomain(url)] || extractDomain(url);
    console.log("Checking if tab is valid, ", tabName);
    console.log("Previous tab was: " + prevTab);
    console.log("Current tab is: " + tabName);
    // const userInfo = data["userInfo"];
    // const limits = data["screentime_limits"];
    const result = await validateTab(data, tabName, prevTab, url);
    console.log(result);
    if (result.needsRedirect) {
      console.log("Tab has no remaining time. Redirecting...");
      chrome.tabs.update(details.tabId, {
        url: result.redirectURL,
      });
      console.log("REDIRECTING TAB: " + tabName);
    } else if (!result.needsRedirect && result.result) {
      let ticks = 0;
      // tick down the timer if the user wants to
      saveTimeInterval = setInterval(async () => {
        ticks += 1;
        timeLeft -= 0.5;
        if (ticks % 10 == 0) {
          const day = new Date().toLocaleDateString("en-US", {
            weekday: "long",
          });

          serverSave(
            tabName,
            timeLeft,
            data["screentimeLimits"][day.toLowerCase()] - timeLeft,
          );
        }
      }, 500);
    }
  }
});
chrome.tabs.onActivated.addListener(async (activeInfo) => {
  clearInterval(saveTimeInterval);
  let prevTab = null;
  if (tabName === null) {
    // init loop
    const tab = await chrome.tabs.get(activeInfo.tabId);
    const url = tab.url;
    tabName = domainMap[extractDomain(url)] || extractDomain(url);
  } else {
    prevTab = tabName; // handoff on navigation
  }

  // frameId 0 = main frame only, not iframes
  const tab = await chrome.tabs.get(activeInfo.tabId);
  const url = tab.url;
  const data = await chrome.storage.local.get(null);
  tabName = domainMap[extractDomain(url)] || extractDomain(url);
  console.log("Checking if tab is valid, ", tabName);
  console.log("Previous tab was: " + prevTab);
  console.log("Current tab is: " + tabName);
  // const userInfo = data["userInfo"];
  // const limits = data["screentime_limits"];
  const result = await validateTab(data, tabName, prevTab, url);

  if (result.needsRedirect) {
    console.log("Tab has no remaining time. Redirecting...");
    chrome.tabs.update(activeInfo.tabId, {
      url: result.redirectURL,
    });
    console.log("REDIRECTING TAB: " + tabName);
  } else if (!result.needsRedirect && result.result) {
    let ticks = 0;
    saveTimeInterval = setInterval(async () => {
      ticks += 1;
      timeLeft -= 0.5;
      if (ticks % 10 == 0) {
        const day = new Date().toLocaleDateString("en-US", {
          weekday: "long",
        });
        // save on server & localstorage every 10 tick
        serverSave(
          tabName,
          timeLeft,
          data["screentimeLimits"][day.toLowerCase()] - timeLeft,
        );
      }
    }, 500);
  }
});

const serverSave = async (tabName, remaining, timeUsed) => {
  const fresh = await chrome.storage.local.get();
  console.log(
    ", Remaining time:",
    remaining,
    ", For Tab: ",
    tabName,
    ", at time: ",
    new Date(),
  );

  fresh.scheduleTimes[tabName] = timeUsed;
  fresh.usageData["last_updated"] = new Date();
  fresh.usageData["minutes_used"][tabName] = timeUsed;

  await chrome.storage.local.set({
    scheduleTimes: fresh.scheduleTimes,
    usageData: fresh.usageData,
  });
  let auth_id = fresh["userInfo"]["auth_id"];

  await supabaseClient
    .from("usage_data")
    .update({
      minutes_used: fresh.usageData["minutes_used"],
      last_updated: new Date().toISOString(),
    })
    .eq("auth_id", auth_id);
  console.log("SUCCESS");
};
let timeLeft = null;
let saveTimeInterval = null;
const validateTab = async (data, tabName, prevTab, url) => {
  if (data.userInfo) {
    console.log("Session data:", data);
    console.log(domainMap[tabName] || tabName);
    console.log(data.screentimeLimits);
    if (!data.screentimeLimits) {
      data = await refreshStorage(
        data.session.user.id || data.userInfo.auth_id,
      );
      return;
    }
    const limitExists = tabName in data.scheduleTimes;
    console.log("previous tab:", prevTab);
    console.log("current tab:", tabName);
    console.log("Limit is undefined or null:", !limitExists);
    if (!limitExists) {
      console.log("No screentime limit found for this website.", tabName);
      timeLeft = null;
      console.log("Screentime limit:", timeLeft);
      return { result: false, limit: null, needsRedirect: false };
    } else {
      console.log("hit", tabName, "in screentimeLimits");
      const day = new Date().toLocaleDateString("en-US", { weekday: "long" });
      console.log("today: " + day);
      const limit = data["screentimeLimits"][day.toLowerCase()];
      const timeUsed = data["usageData"]["minutes_used"][tabName];
      console.log("Limit for " + tabName + " on " + day + ": " + limit);
      console.log("timeused for " + tabName + " on " + day + ": " + timeUsed);
      timeLeft = limit - timeUsed;
      console.log("timeleft for " + tabName + " on " + day + ": " + timeLeft);
      const gameCardStatus = await validateGameCard(
        data.session.user.id || data.userInfo.auth_id,
        tabName,
        prevTab,
        url,
      );
      console.log("Game card status:", gameCardStatus);
      if (gameCardStatus) {
        console.log(
          "User needs to resolve gamecard for this website before proceeding. Redirecting to gamecard page at time + " +
            new Date() +
            ".",
        );
        return {
          result: false,
          limit: timeLeft,
          needsRedirect: true,
          redirectURL:
            REDIRECT_URL +
            "/games/gamerouter?origin=" +
            tabName +
            "&fullurl=" +
            url,
        };
      }
    }
    console.log("Screentime limit:", timeLeft);
    console.log("RETURNING TRUE");

    return {
      result: true,
      limit: timeLeft,
      needsRedirect: false,
      auth_id: data.session.user.id || data.userInfo.auth_id,
    };
  } else {
    console.log("No session found in storage.");
    return {
      result: false,
      limit: null,
      needsRedirect: false,
      noSession: true,
    };
  }
};

const validateGameCard = async (auth_id, tabName, prevTab, url) => {
  console.log(
    "validating game card for auth_id:",
    auth_id,
    "and tabName:",
    tabName,
  );
  console.log("Previous tab was: " + prevTab);
  console.log("Current Tab name: " + tabName);
  if (tabName === prevTab || tabName == "") {
    return false;
  }
  const { data: resolutionData, error: existingGamecardError } =
    await supabaseClient
      .from("gamecards")
      .select("is_resolved")
      .eq("auth_id", auth_id)
      .eq("for_website", tabName)
      .single();
  console.log(
    "Existing gamecard data for website " + tabName + ": " + resolutionData,
  );
  if (resolutionData?.is_resolved) {
    console.log(
      "Existing gamecard for this website is already resolved. No need to generate a new one.",
    );
    const { error } = await supabaseClient
      .from("gamecards")
      .delete()
      .eq("auth_id", auth_id)
      .eq("for_website", tabName);
    if (error != null) console.warn(error);
    return false;
  }
  if (resolutionData === null) {
    try {
      console.log("url: " + url);
      const { error } = await supabaseClient.from("gamecards").upsert({
        auth_id: auth_id,
        for_website: tabName,
        full_url: url,
      });
    } catch (err) {
      console.error("Error generating gamecard:", err);
      throw new Error("Failed to generate gamecard");
    }
    console.log("gamecard generated successfully for website:", tabName);
  } else {
    const { error } = await supabaseClient
      .from("gamecards")
      .update({ full_url: url })
      .eq("auth_id", auth_id)
      .eq("for_website", tabName);
    console.log(error);
    console.log(
      "Gamecard already exists for this website and is not resolved. User needs to resolve it to continue.",
    );
  }

  return true;
};
