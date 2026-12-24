/**
 * engine/weather.mjs
 * Live Meteorological, Astronomical & GitHub Telemetry Engine
 * Anchored to Sousse, Tunisia (35.8256° N, 10.6369° E)
 */

const SOUSSE_LAT = 35.8256;
const SOUSSE_LON = 10.6369;

/**
 * WMO Weather Interpretation Codes mapped to visual shader states
 */
const WMO_MAP = {
  0: { condition: 'CLEAR', label: 'Clear Sky', rain: 0, clouds: 0.05, storm: false },
  1: { condition: 'MAINLY_CLEAR', label: 'Mainly Clear', rain: 0, clouds: 0.2, storm: false },
  2: { condition: 'PARTLY_CLOUDY', label: 'Partly Cloudy', rain: 0, clouds: 0.5, storm: false },
  3: { condition: 'OVERCAST', label: 'Overcast', rain: 0, clouds: 0.9, storm: false },
  45: { condition: 'FOG', label: 'Coastal Mist', rain: 0, clouds: 0.7, storm: false },
  48: { condition: 'FOG', label: 'Sea Fog', rain: 0, clouds: 0.8, storm: false },
  51: { condition: 'DRIZZLE', label: 'Light Drizzle', rain: 0.3, clouds: 0.75, storm: false },
  53: { condition: 'DRIZZLE', label: 'Moderate Drizzle', rain: 0.45, clouds: 0.85, storm: false },
  55: { condition: 'DRIZZLE', label: 'Dense Drizzle', rain: 0.6, clouds: 0.9, storm: false },
  61: { condition: 'RAIN', label: 'Slight Rain', rain: 0.65, clouds: 0.85, storm: false },
  63: { condition: 'RAIN', label: 'Moderate Rain', rain: 0.85, clouds: 0.95, storm: false },
  65: { condition: 'HEAVY_RAIN', label: 'Heavy Rain', rain: 1.0, clouds: 1.0, storm: false },
  80: { condition: 'SHOWERS', label: 'Rain Showers', rain: 0.7, clouds: 0.8, storm: false },
  81: { condition: 'SHOWERS', label: 'Heavy Showers', rain: 0.9, clouds: 0.9, storm: false },
  82: { condition: 'HEAVY_RAIN', label: 'Violent Showers', rain: 1.0, clouds: 1.0, storm: false },
  95: { condition: 'THUNDERSTORM', label: 'Thunderstorm', rain: 1.0, clouds: 1.0, storm: true },
  96: { condition: 'THUNDERSTORM', label: 'Storm & Hail', rain: 1.0, clouds: 1.0, storm: true },
  99: { condition: 'THUNDERSTORM', label: 'Severe Storm', rain: 1.0, clouds: 1.0, storm: true }
};

/**
 * Fetches live weather and sunrise/sunset timestamps for Sousse
 */
export async function fetchSousseEnvironment() {
  const url =
    `https://open-meteo.com{SOUSSE_LAT}&longitude=${SOUSSE_LON}` +
    `&current=temperature_2m,relative_humidity_2m,is_day,weather_code,wind_speed_10m` +
    `&daily=sunrise,sunset&timezone=Africa%2FTunis&forecast_days=1`;

  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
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
      city: 'SOUSSE, TN',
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
      solarPhase,
      moonPhase,
      localTimeStr: tunisNow.toTimeString().slice(0, 5)
    };
  } catch (err) {
    // Fallback to realistic Sousse evening state if API is unreachable
    const now = new Date();
    const tunisNow = new Date(now.toLocaleString('en-US', { timeZone: 'Africa/Tunis' }));
    const hour = tunisNow.getHours();
    const isDay = hour >= 7 && hour <= 17;

    return {
      city: 'SOUSSE, TN',
      tempC: isDay ? 19 : 13,
      humidity: 68,
      windKmh: 14,
      isDay,
      weatherCode: 1,
      condition: 'MAINLY_CLEAR',
      label: 'Coastal Breeze',
      rainIntensity: 0,
      cloudDensity: 0.25,
      hasLightning: false,
      solarPhase: isDay ? 'DAY' : 'NIGHT',
      moonPhase: computeMoonPhase(now),
      localTimeStr: tunisNow.toTimeString().slice(0, 5)
    };
  }
}

/**
 * Determines exact visual lighting phase: DAWN, DAY, GOLDEN_HOUR, DUSK, or NIGHT
 */
function computeSolarPhase(now, sunrise, sunset, isDayFallback) {
  const nowMs = now.getTime();
  const srMs = sunrise.getTime();
  const ssMs = sunset.getTime();
  const fortyFiveMin = 45 * 60 * 1000;

  if (Number.isNaN(srMs) || Number.isNaN(ssMs)) {
    return isDayFallback ? 'DAY' : 'NIGHT';
  }

  if (nowMs >= srMs - fortyFiveMin && nowMs <= srMs + fortyFiveMin) {
    return 'DAWN';
  }
  if (nowMs > srMs + fortyFiveMin && nowMs < ssMs - fortyFiveMin) {
    return 'DAY';
  }
  if (nowMs >= ssMs - fortyFiveMin && nowMs <= ssMs + 20 * 60 * 1000) {
    return 'GOLDEN_HOUR';
  }
  if (nowMs > ssMs + 20 * 60 * 1000 && nowMs <= ssMs + 65 * 60 * 1000) {
    return 'DUSK';
  }
  return 'NIGHT';
}

/**
 * Calculates lunar cycle fraction (0.0 to 1.0) for pixel moon rendering
 */
function computeMoonPhase(date) {
  const synodicMonth = 29.53058867;
  const knownNewMoon = new Date('2024-01-11T11:57:00Z').getTime();
  const daysSince = (date.getTime() - knownNewMoon) / (1000 * 60 * 60 * 24);
  const phase = ((daysSince % synodicMonth) + synodicMonth) % synodicMonth;
  return Number((phase / synodicMonth).toFixed(3));
}

/**
 * Queries GitHub GraphQL API for user's coding energy (recent commits, stars, top language)
 */
export async function fetchCodingEnergy(token, username) {
  if (!token || !username) {
    return {
      username: username || 'BUILDER',
      hoursSinceLastCommit: 2,
      commitsToday: 5,
      totalStars: 42,
      topLanguage: 'TypeScript',
      energyLevel: 'CODING_FLOW'
    };
  }

  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            weeks {
              contributionDays {
                contributionCount
                date
              }
            }
          }
        }
        repositories(first: 50, ownerAffiliations: OWNER, isFork: false, orderBy: {field: PUSHED_AT, direction: DESC}) {
          nodes {
            stargazerCount
            pushedAt
            primaryLanguage { name }
          }
        }
      }
    }
  `;

  try {
    const res = await fetch('https://github.com', {
      method: 'POST',
      headers: {
        Authorization: `bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ query, variables: { login: username } })
    });

    const json = await res.json();
    const user = json.data?.user;
    if (!user) throw new Error('No user data');

    const repos = user.repositories.nodes || [];
    const totalStars = repos.reduce((acc, r) => acc + (r.stargazerCount || 0), 0);
    const latestPush = repos[0]?.pushedAt ? new Date(repos[0].pushedAt) : new Date();
    const hoursSinceLastCommit = Math.max(0, (Date.now() - latestPush.getTime()) / (1000 * 60 * 60));

    const weeks = user.contributionsCollection.contributionCalendar.weeks || [];
    const lastWeek = weeks[weeks.length - 1]?.contributionDays || [];
    const commitsToday = lastWeek[lastWeek.length - 1]?.contributionCount || 0;

    // Determine top language
    const langCounts = {};
    for (const r of repos) {
      const lang = r.primaryLanguage?.name;
      if (lang) langCounts[lang] = (langCounts[lang] || 0) + 1;
    }
    const topLanguage = Object.entries(langCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || 'JavaScript';

    // Map commit recency to cat & studio activity state
    let energyLevel = 'CHILLING';
    if (hoursSinceLastCommit < 3) energyLevel = 'CODING_FLOW';
    else if (hoursSinceLastCommit < 14) energyLevel = 'ACTIVE';
    else energyLevel = 'SLEEPING';

    return {
      username,
      hoursSinceLastCommit: Math.round(hoursSinceLastCommit * 10) / 10,
      commitsToday,
      totalStars,
      topLanguage,
      energyLevel
    };
  } catch {
    return {
      username,
      hoursSinceLastCommit: 1.5,
      commitsToday: 4,
      totalStars: 25,
      topLanguage: 'TypeScript',
      energyLevel: 'CODING_FLOW'
    };
  }
}
