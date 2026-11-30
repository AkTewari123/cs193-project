const extractDomain = (url) => {
  // Regex that gets the domain of a URL
  const regex = /([^:\/\n?]+)/gim;
  const match = url.match(regex);
  return match ? match[1] : null;
};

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

const onStartup = async () => {
  const data = await chrome.storage.local.get(null);
  console.log("All data:", data);
  if (data.session?.user) {
    console.log("Existing Session:", data.session);
    await initSession(data.session.user.id, data.session);
  } else {
    console.log("making user log in, no session");
    chrome.windows.create({
      url: chrome.runtime.getURL("popup-content/popup.html"),
      type: "popup",
      width: 420,
      height: 640,
      focused: true,
    });
  }
};

onStartup();
chrome.runtime.onMessageExternal.addListener(
  async (msg, sender, sendResponse) => {
    if (msg.type === "SET_SESSION" && msg.session) {
      chrome.storage.local.set({ session: msg.session }, () => {
        sendResponse({ ok: true });
      });
      console.log("Received session:", msg.session);
      await initSession(msg.session.user.id, msg.session);
      return true;
    }
  },
);

supabaseClient.auth.onAuthStateChange((event, session) => {
  // if the session is valid, store it in local storage
  if (session) chrome.storage.local.set({ session });
});

let initRunning = null;

const initSession = async (auth_id, session) => {
  if (!initRunning) {
    initRunning = setInitialSession(session).finally(
      () => (initRunning = null),
    );
  }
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
    scheduleTimes: usageData["minutes_used"],
  });
  console.log("everything good in local storage");
  const data = await chrome.storage.local.get(null);
  console.log("Data in local storage after setting session:", data);
  return data;
};
