

//====================== DOM ELEMENTS ======================//

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const date = document.getElementById("date");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const visibility = document.getElementById("visibility");
const sunrise = document.getElementById("sunrise");
const sunset = document.getElementById("sunset");

const forecastContainer = document.getElementById("forecastContainer");
const hourlyContainer = document.getElementById("hourlyContainer");

const favoriteContainer = document.getElementById("favoriteContainer");
const addFavorite = document.getElementById("addFavorite");

const themeBtn = document.getElementById("themeBtn");

//====================== CURRENT DATE ======================//

const today = new Date();

date.innerHTML = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
});

//====================== SEARCH ======================//

searchBtn.addEventListener("click", () => {

    const city = cityInput.value.trim();

    if (!city) {

        showToast("Please enter a city name.");
        return;

    }

    getWeather(city);

});

cityInput.addEventListener("keypress", (e) => {

    if (e.key === "Enter") {

        searchBtn.click();

    }

});

//====================== LOADING ======================//

function showLoading() {

    searchBtn.disabled = true;

    searchBtn.innerHTML =
        `<i class="fa-solid fa-spinner fa-spin"></i>`;

}

function hideLoading() {

    searchBtn.disabled = false;

    searchBtn.innerHTML =
        `<i class="fa-solid fa-magnifying-glass"></i>`;

}

//====================== GET WEATHER ======================//

async function getWeather(city) {

    showLoading();

    try {

        const response = await fetch(

            `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`

        );

        const data = await response.json();

        if (data.cod != 200) {

            showToast("City not found.");

            hideLoading();

            return;

        }

        displayCurrentWeather(data);

        changeBackground(data.weather[0].main);

        await getForecast(city);

    }

    catch (error) {

        console.error(error);

        showToast("Something went wrong.");

    }

    finally {

        hideLoading();

    }

}

//====================== DISPLAY CURRENT WEATHER ======================//

function displayCurrentWeather(data) {

    cityName.textContent = data.name;

    temperature.textContent =
        Math.round(data.main.temp);

    description.textContent =
        data.weather[0].description;

    weatherIcon.src =
        `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;

    feelsLike.textContent =
        `${Math.round(data.main.feels_like)}°C`;

    humidity.textContent =
        `${data.main.humidity}%`;

    wind.textContent =
        `${data.wind.speed} m/s`;

    visibility.textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    sunrise.textContent =
        convertTime(data.sys.sunrise);

    sunset.textContent =
        convertTime(data.sys.sunset);

}

//====================== CONVERT TIME ======================//

function convertTime(unix) {

    const time = new Date(unix * 1000);

    return time.toLocaleTimeString([], {

        hour: "2-digit",
        minute: "2-digit"

    });

}


//====================== GET FORECAST ======================//

async function getForecast(city) {

    try {

        const response = await fetch(

            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`

        );

        const data = await response.json();

        if (data.cod !== "200") return;

        displayForecast(data.list);

        displayHourly(data.list);

    }

    catch (error) {

        console.error(error);

        showToast("Unable to load forecast.");

    }

}

//====================== HOURLY FORECAST ======================//

function displayHourly(list) {

    hourlyContainer.innerHTML = "";

    const hourlyData = list.slice(0, 8);

    hourlyData.forEach(item => {

        const hour = new Date(item.dt * 1000);

        hourlyContainer.innerHTML += `

        <div class="hour-card fade">

            <h3>
                ${hour.toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit"
                })}
            </h3>

            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">

            <p>${Math.round(item.main.temp)}°C</p>

        </div>

        `;

    });

}

//====================== 5 DAY FORECAST ======================//

function displayForecast(list) {

    forecastContainer.innerHTML = "";

    const dailyForecast = list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    dailyForecast.forEach(item => {

        const day = new Date(item.dt * 1000);

        forecastContainer.innerHTML += `

        <div class="forecast-card fade">

            <h3>
                ${day.toLocaleDateString("en-US", {
                    weekday: "short"
                })}
            </h3>

            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">

            <p>${item.weather[0].main}</p>

            <h2>${Math.round(item.main.temp)}°</h2>

        </div>

        `;

    });

}

//====================== CHANGE BACKGROUND ======================//

function changeBackground(weather) {

    const bg = document.querySelector(".background");

    const backgrounds = {

        Clear:
            "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=80')",

        Clouds:
            "url('https://images.unsplash.com/photo-1499346030926-9a72daac6c63?auto=format&fit=crop&w=1800&q=80')",

        Rain:
            "url('https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1800&q=80')",

        Drizzle:
            "url('https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=1800&q=80')",

        Thunderstorm:
            "url('https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?auto=format&fit=crop&w=1800&q=80')",

        Snow:
            "url('https://images.unsplash.com/photo-1483664852095-d6cc6870702d?auto=format&fit=crop&w=1800&q=80')"

    };

    bg.style.backgroundImage =
        backgrounds[weather] ||
        "url('https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1800&q=80')";

}

//====================== CURRENT LOCATION ======================//

function getLocation() {

    if (!navigator.geolocation) {

        getWeather("Kannur");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        async (position) => {

            try {

                const lat = position.coords.latitude;
                const lon = position.coords.longitude;

                const response = await fetch(

                    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`

                );

                const data = await response.json();

                displayCurrentWeather(data);

                changeBackground(data.weather[0].main);

                getForecast(data.name);

            }

            catch (error) {

                console.error(error);

                getWeather("Kannur");

            }

        },

        () => {

            getWeather("Kannur");

        }

    );

}

//====================== LOAD LOCATION ======================//

getLocation();


//====================== FAVORITES ======================//

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Remove invalid values
favorites = favorites.filter(city =>
    city &&
    city.trim() !== "" &&
    city !== "undefined"
);

saveFavorites();

function saveFavorites() {
    localStorage.setItem("favorites", JSON.stringify(favorites));
}

function removeFavorite(city) {

    favorites = favorites.filter(item => item !== city);

    saveFavorites();

    renderFavorites();

    showToast(`${city} removed`);

}

function renderFavorites() {

    favoriteContainer.innerHTML = "";

    if (favorites.length === 0) {

        favoriteContainer.innerHTML =
            `<p class="empty-favorite">No Favorite Cities</p>`;

        return;

    }

    favorites.forEach(city => {

        favoriteContainer.innerHTML += `

        <div class="favorite-card fade">

            <span class="favorite-city"
                  onclick="getWeather('${city}')">

                <i class="fa-solid fa-location-dot"></i>

                ${city}

            </span>

            <i class="fa-solid fa-xmark remove-favorite"
               onclick="removeFavorite('${city}')"></i>

        </div>

        `;

    });

}

addFavorite.addEventListener("click", () => {

    const city = cityName.innerText.trim();

    if (!city || city === "undefined") {

        showToast("Search a city first.");

        return;

    }

    if (favorites.includes(city)) {

        showToast("Already in Favorites ❤️");

        return;

    }

    favorites.push(city);

    saveFavorites();

    renderFavorites();

    showToast(`${city} added to Favorites ❤️`);

});

renderFavorites();


//====================== THEME ======================//

const savedTheme = localStorage.getItem("theme");

if (savedTheme === "light") {

    document.body.classList.add("light");

    themeBtn.innerHTML =
        `<i class="fa-solid fa-sun"></i>`;

}

themeBtn.addEventListener("click", () => {

    document.body.classList.toggle("light");

    if (document.body.classList.contains("light")) {

        localStorage.setItem("theme", "light");

        themeBtn.innerHTML =
            `<i class="fa-solid fa-sun"></i>`;

    } else {

        localStorage.setItem("theme", "dark");

        themeBtn.innerHTML =
            `<i class="fa-solid fa-moon"></i>`;

    }

});


//====================== TOAST ======================//

function showToast(message) {

    const toast = document.createElement("div");

    toast.className = "toast";

    toast.innerText = message;

    document.body.appendChild(toast);

    setTimeout(() => {

        toast.classList.add("show");

    }, 100);

    setTimeout(() => {

        toast.classList.remove("show");

        setTimeout(() => {

            toast.remove();

        }, 300);

    }, 2500);

}


//====================== AUTO REFRESH ======================//

setInterval(() => {

    const city = cityName.innerText.trim();

    if (city && city !== "undefined") {

        getWeather(city);

    }

}, 600000);


//====================== END ======================//

console.log("✅ Weather Dashboard Loaded Successfully");