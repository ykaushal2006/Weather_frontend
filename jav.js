let coordURL = "https://geocoding-api.open-meteo.com/v1/search?name="

let city = document.querySelector(".search-bar input");
let btn = document.querySelector(".search-bar button");
let printedCity = document.querySelector(".city p");

let now = new Date();
let hour = now.getHours();           
let isDay = hour >= 6 && hour < 18;  

const getCoord = async (town) => {
    const url = `${coordURL}${town}`;
    let response = await fetch(url);
    let data = await response.json();
    if(!data.results){
        alert("Enter Correct City Name!!")
    }
    let lat = data.results[0].latitude;
    let long = data.results[0].longitude;
    printedCity.innerText = town.charAt(0).toUpperCase() + town.slice(1) + ", " + data.results[0].admin1;
    return {lat, long};
}

const getWeather = async (lat, long) => {
    let wethURL = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`
    let weather = await fetch(wethURL);
    let wethData = await weather.json();
    let temp = wethData.current.temperature_2m;
    document.querySelector("#temp").innerText = temp + "°C";
    document.querySelector("#cloud").innerText = weatherCodes[wethData.current.weather_code];

    let options = { weekday: 'long', day: '2-digit', month: 'short', year: 'numeric' };
    let dateStr = now.toLocaleDateString('en-US', options);

    let icon_class = weatherIconMap[wethData.current.weather_code];
    document.querySelector(".weather-icon").innerHTML = `<i class="wi ${icon_class}"></i>`;
    document.querySelector("#humipercent").innerText = wethData.current.relative_humidity_2m + "%";
    document.querySelector("#speed").innerText = wethData.current.wind_speed_10m + "km/hr";
    document.querySelector(".date").innerText = dateStr;

    document.body.style.backgroundImage = `url("${bg[wethData.current.weather_code]}")`;

    sevenDays(wethData);
}

const sevenDays = (wethData) => {
    let weekicon = document.querySelectorAll(".days-icon");
    let weekdate = document.querySelectorAll(".weekdate");
    let weektemp = document.querySelectorAll(".temp");
    for(let i=0;i<6;i++){
        let date = new Date(wethData.daily.time[i+1]);
        weekdate[i].innerText = date.toLocaleDateString(`en-US`, {weekday: `short`, day: '2-digit', month: 'short'});
        weektemp[i].innerText = wethData.daily.temperature_2m_min[i+1] + "°C - " + wethData.daily.temperature_2m_max[i+1] + "°C";
        let dailyicon = weatherIconMap[wethData.daily.weather_code[i]];
        weekicon[i].innerHTML = `<i class="wi ${dailyicon}"></i>`;
    }
}

btn.addEventListener("click", async (evt) => {
    evt.defaultPrevented;
    console.log(city.value);

    let {lat, long} = await getCoord(city.value);

    getWeather (lat, long);
})