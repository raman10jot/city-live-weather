const API_KEY = "YOUR_WEATHER_API_KEY";
const el = id => document.getElementById(id);
const fmtTime = ts => new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

// Elements
const input = el('input');
const searchBtn = el('searchBtn');
const modeBtn = el('modeBtn');
const icon = el('icon');
const city = el('city');
const temp = el('temp');
const desc = el('desc');
const humidity = el('humidity');
const wind = el('wind');
const feels = el('feels');
const pressure = el('pressure');
const sunrise = el('sunrise');
const sunset = el('sunset');
const snowEl = el('snow');
const rainEl = el('rain');
const body = document.body;

// Background Change
function updateBackground(main) {
    if (!main) return;
    main = main.toLowerCase();

    if (main.includes("clouds")) {
        body.style.background = "linear-gradient( #bdc3c7, #676869ff, #4d5557ff)";
    } else if (main.includes("rain")) {
        body.style.background = "linear-gradient( #00c6fb, #214580ff)";
    } else if (main.includes("snow")) {
        body.style.background = "linear-gradient( #e6dada, #274046)";
    } else if (main.includes("clear")) {
        body.style.background = "linear-gradient( #2980b9, #6dd5fa, #ffffff)";
    } else if (main.includes("thunderstorm")) {
        body.style.background = "linear-gradient( #232526, #414345)";
    } else {
        body.style.background = "linear-gradient( #83a4d4, #b6fbff)";
    }
}

 
// FetchWeather
async function fetchWeatherByCity(name) {
    try {
        const url = `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(name)}&appid=${API_KEY}&units=metric`;
        const res = await fetch(url);
        if (!res.ok) throw new Error('City not found')
        const data = await res.json();
      

        renderWeather(data);

        const weatherData = {
            city: data.name,
            country: data.sys?.country,
            temp: data.main.temp,
            feels_like: data.main.feels_like,
            humidity: data.main.humidity,
            wind_speed: data.wind.speed,
            wind_deg: data.wind.deg ?? null,
            pressure: data.main.pressure,
            sunrise: data.sys.sunrise,
            sunset: data.sys.sunset,
            description: data.weather[0].description,
            icon: data.weather[0].icon,
            rain: data.rain ? (data.rain['1h'] ?? 0) : 0,
            snow: data.snow ? (data.snow['1h'] ?? 0) : 0,
            main: data.weather[0].main

        };
        localStorage.setItem('weatherData', JSON.stringify(weatherData));

        updateBackground(weatherData.main);

    } catch (err) {
        showError(err.message);
      
    }
}

//  ReanderUI
function renderWeather(d) {
    icon.src = `https://openweathermap.org/img/wn/${d.weather[0].icon}@4x.png`;
    icon.alt = d.weather[0].description || '';
    city.textContent = `${d.name || '-'},${d.sys?.country || '-'}`;
    temp.textContent = `${Math.round(d.main.temp)}°C`;
    desc.textContent = d.weather[0].description || '';
    humidity.textContent = `${d.main.humidity}%`;
    wind.textContent = `${d.wind.speed}m/s (${d.wind.deg ?? '-'}°)`;
    feels.textContent = `${d.main.feels_like}°C`;
    pressure.textContent = `${d.main.pressure}hPa`;
    sunrise.textContent = fmtTime(d.sys.sunrise);
    sunset.textContent = fmtTime(d.sys.sunset);
    rainEl.textContent = d.rain ? (d.rain['1h'] ? `${d.rain['1h']} mm` : 'Yes') : 'No';
    snowEl.textContent = d.snow ? (d.snow['1h'] ? `${d.snow['1h']} mm` : 'Yes') : 'No';

}
// show error
function showError(msg) {
    city.textContent = '-';
    temp.textContent = '-';
    desc.textContent = 'msg';
    humidity.textContent = '-';
    wind.textContent = '-';
    feels.textContent = '-';
    pressure.textContent = '-';
    sunrise.textContent = '-';
    sunset.textContent = '-';
    snowEl.textContent = '-';
    rainEl.textContent = '-'
}

// serch event
// SearchButton
searchBtn.addEventListener('click', () => {
    if (input.value.trim()) {
       
        fetchWeatherByCity(input.value.trim());
        localStorage.setItem('lastCity', (input.value.trim()));

    }
}
);

// search on keypress
input.addEventListener('keypress', e => {
    if (e.key === 'Enter' && input.value.trim()) {
         fetchWeatherByCity(input.value.trim());
        localStorage.setItem('lastCity', input.value.trim());
    }
});

modeBtn.addEventListener('click', () => {
    body.classList.toggle('dark');
    modeBtn.textContent = body.classList.contains('dark') ? '☀️' : '🌙';
    localStorage.setItem('darkMode', body.classList.contains('dark') ? '1' : '0');
});

// Load on startup
window.addEventListener('DOMContentLoaded', () => {
    const savedData = localStorage.getItem('weatherData');
    if (savedData) {
        const data = JSON.parse(savedData);
        input.value = data.city;
        renderWeather({
            name: data.city,
            sys: { country: data.country, sunrise: data.sunrise, sunset: data.sunset },
            main: { temp: data.temp, feels_like: data.feels_like, humidity: data.humidity, pressure: data.pressure },
            wind: { speed: data.wind_speed, deg: data.wind_deg },
            weather: [{ description: data.description, icon: data.icon, main: data.main }],
            rain: data.rain ? { '1h': data.rain } : null,
            snow: data.snow ? { '1h': data.snow } : null
        });

        updateBackground(data.main);

    } else {
        const last = localStorage.getItem('lastCity') || 'chandigarh';
        input.value = last;
        fetchWeatherByCity(last);
    }
    if (localStorage.getItem('darkMode') === '1') {
        body.classList.add('dark');
        modeBtn.textContent = '☀️';
    }
});
