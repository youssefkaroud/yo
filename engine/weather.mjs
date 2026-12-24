/**
 * engine/weather.mjs
 * Live Tunis Meteorology, Astronomical Solar Cycle, GitHub GraphQL & Spotify Telemetry
 * Anchored to Tunis, Tunisia (36.8065° N, 10.1815° E)
 */

const TUNIS_LAT = 36.8065;
const TUNIS_LON = 10.1815;

const WMO_MAP = {
  0: { condition: 'CLEAR', label: 'Clear Sky', rain: 0, clouds: 0.05, storm: false },
  1: { condition: 'MAINLY_CLEAR', label: 'Mainly Clear', rain: 0, clouds: 0.2, storm: false },
  2: { condition: 'PARTLY_CLOUDY', label: 'Partly Cloudy', rain: 0, clouds: 0.45, storm: false },
  3: { condition: 'OVERCAST', label: 'Overcast', rain: 0, clouds: 0.85, storm: false },
  45: { condition: 'FOG', label: 'Bay Mist', rain: 0, clouds: 0.7, storm: false },
  48: { condition: 'FOG', label: 'Coastal Fog', rain: 0, clouds: 0.8, storm: false },
  51: { condition: 'DRIZZLE', label: 'Light Drizzle', rain: 0.3, clouds: 0.75, storm: false },
  53: { condition: 'DRIZZLE', label: 'Drizzle', rain: 0.45, clouds: 0.85, storm: false },
  55: { condition: 'DRIZZLE', label: 'Dense Drizzle', rain: 0.6, clouds: 0.9, storm: false },
  61: { condition: 'RAIN', label: 'Light Rain', rain: 0.65, clouds: 0.85, storm: false },
  63: { condition: 'RAIN', label: 'Moderate Rain', rain: 0.85, clouds: 0.95, storm: false },
  65: { condition: 'HEAVY_RAIN', label: 'Heavy Rain', rain: 1.0, clouds: 1.0, storm: false },
  80: { condition: 'SHOWERS', label: 'Rain Showers', rain: 0.7, clouds: 0.8, storm: false },
  81: { condition: 'SHOWERS', label: 'Heavy Showers', rain: 0.9, clouds: 0.9, storm: false },
  82: { condition: 'HEAVY_RAIN', label: 'Squalls', rain: 1.0, clouds: 1.0, storm: false },
  95: { condition: 'THUNDERSTORM', label: 'Thunderstorm', rain: 1.0, clouds: 1.0, storm: true },
  96: { condition: 'THUNDERSTORM', label: 'Storm & Hail', rain: 1.0, clouds: 1.0, storm: true },
  99: { condition: 'THUNDERSTORM', label: 'Severe Storm', rain: 1.0, clouds: 1.0, storm: true }
};

export async function fetchTunisEnvironment() {
  const url =
    'https://open-meteo.com' + TUNIS_LAT + '&longitude=' + TUNIS_LON +
    '&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m' +
    '&daily=sunrise,sunset&timezone=Africa%2FTunis&forecast_days=1';

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();

    const current = data.current;
    const daily = data.daily;
    const wmo = WMO_MAP[current.weather_code] || WMO_MAP[1];

    const now = new Date();
    const tunisNow = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Tunis' }));
    const sunrise = new Date(daily.sunrise[0]);
    const sunset = new Date(daily.sunset[0]);

    const solarPhase = computeSolarPhase(tunisNow, sunrise, sunset, current.is_day === 1);
    const moonPhase = computeMoonPhase(now);

    return {
      city: 'TUNIS, TN',
      tempC: Math.round(current.temperature_2m),
      humidity: current.relative_humidity_2m,
      windKmh: Math.round(current.wind_speed_10m),
      isDay: current.is_day === 1,
      weatherCode: current.weather_code,
      condition: wmo.condition,
      label: wmo.label,
      rainIntensity: wmo.rain,
      cloudDensity: wmo.clouds,
      hasLightning: wmo.storm,
      solarPhase: solarPhase,
      moonPhase: moonPhase,
      localTimeStr: tunisNow.toTimeString().slice(0, 5)
    };
  } catch (err) {
    const now = new Date();
    const tunisNow = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Tunis' }));
    const hour = tunisNow.getHours();
    const isDay = hour >= 7 && hour <= 17;

    return {
      city: 'TUNIS, TN',
      tempC: isDay ? 18 : 12,
      humidity: 66,
      windKmh: 16,
      isDay: isDay,
      weatherCode: 1,
      condition: 'MAINLY_CLEAR',
      label: 'Gulf Breeze',
      rainIntensity: 0,
      cloudDensity: 0.25,
      hasLightning: false,
      solarPhase: isDay ? 'DAY' : 'NIGHT',
      moonPhase: computeMoonPhase(now),
      localTimeStr: tunisNow.toTimeString().slice(0, 5)
    };
  }
}

function computeSolarPhase(now, sunrise, sunset, isDayFallback) {
  const nowMs = now.getTime();
  const srMs = sunrise.getTime();
  const ssMs = sunset.getTime();
  const fortyFiveMin = 45 * 60 * 1000;

  if (Number.isNaN(srMs) || Number.isNaN(ssMs)) {
    return isDayFallback ? 'DAY' : 'NIGHT';
  }
  if (nowMs >= srMs - fortyFiveMin && nowMs <= srMs + fortyFiveMin) return 'DAWN';
  if (nowMs > srMs + fortyFiveMin && nowMs < ssMs - fortyFiveMin) return 'DAY';
  if (nowMs >= ssMs - fortyFiveMin && nowMs <= ssMs + 20 * 60 * 1000) return 'GOLDEN_HOUR';
  if (nowMs > ssMs + 20 * 60 * 1000 && nowMs <= ssMs + 65 * 60 * 1000) return 'DUSK';
  return 'NIGHT';
}

function computeMoonPhase(date) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = new Date('2024-01-11T11:57:00Z').getTime();
  const daysSince = (date.getTime() - knownNewMoon) / (1000 * 60 * 60 * 24);
  const phase = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  return Number((phase / synodicMonth).toFixed(3));
}

export async function fetchCodingEnergy(token, username) {
  if (!token || !username) {
    return {
      username: username || 'youssefkaroud',
      hoursSinceLastCommit: 1.5,
      commitsToday: 5,
      totalStars: 42,
      topLanguage: 'TypeScript',
      energyLevel: 'CODING_FLOW'
    };
  }

  const query = [
    'query($login: String!) {',
    '  user(login: $login) {',
    '    contributionsCollection {',
    '      contributionCalendar {',
    '        weeks { contributionDays { contributionCount date } }',
    '      }',
    '    }',
    '    repositories(first: 50, ownerAffiliations: OWNER, isFork: false, orderBy: {field: PUSHED_AT, direction: DESC}) {',
    '      nodes { stargazerCount pushedAt primaryLanguage { name } }',
    '    }',
    '  }',
    '}'
  ].join('\n');

  try {
    const res = await fetch('https://github.com', {
      method: 'POST',
      headers: {
        Authorization: 'bearer ' + token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query: query, variables: { login: username } })
    });

    const json = await res.json();
    const user = json.data && json.data.user;
    if (!user) throw new Error('No user data');

    const repos = user.repositories.nodes || new Array();
    const totalStars = repos.reduce((acc, r) => acc + (r.stargazerCount || 0), 0);
    const latestPush = repos[0] && repos[0].pushedAt ? new Date(repos[0].pushedAt) : new Date();
    const hoursSinceLastCommit = Math.max(0, (Date.now() - latestPush.getTime()) / (1000 * 60 * 60));

    const weeks = user.contributionsCollection.contributionCalendar.weeks || new Array();
    const lastWeek = weeks[weeks.length - 1] ? weeks[weeks.length - 1].contributionDays : new Array();
    const commitsToday = lastWeek[lastWeek.length - 1] ? lastWeek[lastWeek.length - 1].contributionCount : 0;

    const langCounts = {};
    for (const r of repos) {
      const lang = r.primaryLanguage && r.primaryLanguage.name;
      if (lang) langCounts[lang] = (langCounts[lang] || 0) + 1;
    }
    const sortedLangs = Object.entries(langCounts).sort((a, b) => b[1] - a[1]);
    const topLanguage = sortedLangs[0] ? sortedLangs[0][0] : 'TypeScript';

    let energyLevel = 'CHILLING';
    if (hoursSinceLastCommit < 3) energyLevel = 'CODING_FLOW';
    else if (hoursSinceLastCommit < 14) energyLevel = 'ACTIVE';
    else energyLevel = 'SLEEPING';

    return {
      username: username,
      hoursSinceLastCommit: Math.round(hoursSinceLastCommit * 10) / 10,
      commitsToday: commitsToday,
      totalStars: totalStars,
      topLanguage: topLanguage,
      energyLevel: energyLevel
    };
  } catch {
    return {
      username: username,
      hoursSinceLastCommit: 1.5,
      commitsToday: 4,
      totalStars: 25,
      topLanguage: 'TypeScript',
      energyLevel: 'CODING_FLOW'
    };
  }
}

/**
 * Fetches live currently playing or recently played track from Spotify Web API
 */
export async function fetchSpotifyTrack() {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return null;
  }

  try {
    const basicAuth = Buffer.from(clientId + ':' + clientSecret).toString('base64');
    const tokenRes = await fetch('https://spotify.com', {
      method: 'POST',
      headers: {
        Authorization: 'Basic ' + basicAuth,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(refreshToken)
    });

    if (!tokenRes.ok) return null;
    const tokenJson = await tokenRes.json();
    const accessToken = tokenJson.access_token;
    if (!accessToken) return null;

    // 1. Check currently playing
    const nowRes = await fetch('https://spotify.com', {
      headers: { Authorization: 'Bearer ' + accessToken }
    });

    if (nowRes.status === 200) {
      const nowData = await nowRes.json();
      if (nowData && nowData.item) {
        return {
          isPlaying: Boolean(nowData.is_playing),
          title: nowData.item.name || 'Unknown Track',
          artist: (nowData.item.artists || new Array()).map((a) => a.name).join(', ') || 'Unknown Artist',
          accent: '#1db954'
        };
      }
    }

    // 2. Fallback to recently played
    const recentRes = await fetch('https://spotify.com', {
      headers: { Authorization: 'Bearer ' + accessToken }
    });

    if (recentRes.ok) {
      const recentData = await recentRes.json();
      const item = recentData.items && recentData.items[0] && recentData.items[0].track;
      if (item) {
        return {
          isPlaying: false,
          title: item.name || 'Offline',
artist: (item.artists || new Array()).map((a) => a.name).join(', ') || 'Spotify',
accent: '#38bdf8'
};
}
}
return null;
} catch {
return null;
}
}
