document.addEventListener('DOMContentLoaded', () => {
    const apiKey = 'd26fab547f0a475a92b145145251305';

    const searchBtn = document.querySelector('.loc-button');
    const locationInput = document.getElementById('location-input');

    const weatherTemp = document.querySelector('.weather-temp');
    const weatherCondition = document.querySelector('.today-weather h3');
    const locationSpan = document.querySelector('.today-info div span:last-child');
    const humiditySpan = document.querySelectorAll('.day-info .value')[1];
    const windSpeedSpan = document.querySelectorAll('.day-info .value')[2];
    const precipitationSpan = document.querySelectorAll('.day-info .value')[0];
    const weatherIconContainer = document.querySelector('.today-weather');

    const dayTitle = document.querySelector('.today-info h2');
    const dateSpan = document.querySelector('.today-info span');
    const forecastList = document.querySelector('.days-list');

    function formatDate(dateStr) {
        const date = new Date(dateStr);
        const options = { weekday: 'short', month: 'short', day: 'numeric' };
        const full = date.toLocaleDateString(undefined, options);
        const weekday = date.toLocaleDateString(undefined, { weekday: 'long' });
        return { full, weekday };
    }

    function fetchWeather(location) {
        const currentUrl = `http://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${location}&aqi=yes`;
        const forecastUrl = `http://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${location}&days=5`;

        Promise.all([
            fetch(currentUrl).then(res => res.json()),
            fetch(forecastUrl).then(res => res.json())
        ])
        .then(([current, forecast]) => {
            // Current
            const temp = current.current.temp_c;
            const cond = current.current.condition.text;
            const iconUrl = `https:${current.current.condition.icon}`;
            const humidity = current.current.humidity;
            const wind = current.current.wind_kph;
            const precip = current.current.precip_mm;
            const city = current.location.name;
            const country = current.location.country;

            weatherTemp.textContent = `${temp}°C`;
            weatherCondition.textContent = cond;
            locationSpan.textContent = `${city}, ${country}`;
            humiditySpan.textContent = `${humidity} %`;
            windSpeedSpan.textContent = `${wind} km/h`;
            precipitationSpan.textContent = `${precip} mm`;

            const { weekday, full } = formatDate(current.location.localtime);
            dayTitle.textContent = weekday;
            dateSpan.textContent = full;

            // Replace icon
            weatherIconContainer.querySelector('img')?.remove();
            const img = document.createElement('img');
            img.src = iconUrl;
            weatherIconContainer.insertBefore(img, weatherTemp);

            // Forecast
            forecastList.innerHTML = '';
            forecast.forecast.forecastday.slice(1).forEach(day => {
                const { date, day: d } = day;
                const { maxtemp_c, condition } = d;

                const icon = `https:${condition.icon}`;
                const shortDate = formatDate(date).weekday.slice(0, 3);

                forecastList.innerHTML += `
                    <li>
                        <img src="${icon}" alt="${condition.text}" class="forecast-icon">
                        <span>${shortDate}</span>
                        <span class="day-temp">${Math.round(maxtemp_c)}°C</span>
                    </li>
                `;
            });
        })
        .catch(err => {
            alert("Couldn't fetch data. Check your location and try again.");
            console.error(err);
        });
    }

    searchBtn.addEventListener('click', () => {
        const loc = locationInput.value.trim();
        if (loc) fetchWeather(loc);
    });

    // Default fetch
    fetchWeather('London');
});
