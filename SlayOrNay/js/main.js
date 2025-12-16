document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".card").forEach(card => {
    card.style.border = "1px solid rgba(0,0,0,0.05)";
  });

  const form = document.getElementById("contactForm");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const messageInput = document.getElementById("contact-message");
  const formSuccess = document.getElementById("formSuccess");

  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault(); 

      let valid = true;
      form.querySelectorAll(".error-text").forEach(el => el.textContent = "");

      if (nameInput.value.trim().length < 2) {
        nameInput.nextElementSibling.textContent = "Введіть ім'я (мін. 2 символи)";
        valid = false;
      }
      if (!emailInput.value.includes("@")) {
        emailInput.nextElementSibling.textContent = "Введіть коректний email";
        valid = false;
      }
      if (messageInput.value.trim().length < 10) {
        messageInput.nextElementSibling.textContent = "Повідомлення має містити мінімум 10 символів";
        valid = false;
      }

      if (!valid) return;

      formSuccess.textContent = "Дякуємо за фідбек, форма успішно надіслана!";
      formSuccess.classList.add("show");
      form.reset();

      setTimeout(() => formSuccess.classList.remove("show"), 5000);
    });
  }

  const footer = document.querySelector("footer");
  if (footer) {
    const date = new Date().toLocaleDateString("uk-UA");
    footer.innerHTML += ` · ${date}`;
  }

  const toggleBtn = document.getElementById("themeToggle");
  const icon = document.getElementById("themeIcon");

  if (toggleBtn && icon) {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {
      document.body.classList.add("dark-theme");
      icon.src = "images/sun.svg";
    } else {
      icon.src = "images/moon.svg";
    }

    toggleBtn.addEventListener("click", () => {
      document.body.classList.toggle("dark-theme");
      const isDark = document.body.classList.contains("dark-theme");
      icon.src = isDark ? "images/sun.svg" : "images/moon.svg";
      localStorage.setItem("theme", isDark ? "dark" : "light");
    });
  }

  function loadOutfitByLocation() {
    const outfits = {
      cold: ["images/cold_outfit1.jpg", "images/cold_outfit2.jpg", "images/cold_outfit3.jpg", "images/cold_outfit4.jpg","images/cold_outfit5.jpg", "images/cold_outfit6.jpg", "images/cold_outfit7.jpg"],
      sunny: ["images/sunny_outfit1.jpg", "images/sunny_outfit2.jpg","images/sunny_outfit3.jpg", "images/sunny_outfit4.jpg","images/sunny_outfit5.jpg", "images/sunny_outfit6.jpg", "images/sunny_outfit7.jpg"],
      rainy: ["images/rainy_outfit1.jpg", "images/rainy_outfit2.jpg","images/rainy_outfit3.jpg", "images/rainy_outfit4.jpg"],
      snowy: ["images/snowy_outfit1.jpg", "images/snowy_outfit2.jpg","images/snowy_outfit3.jpg", "images/snowy_outfit4.jpg","images/snowy_outfit5.jpg", "images/snowy_outfit6.jpg","images/snowy_outfit7.jpg"],
      random: ["images/cold_outfit2.jpg", "images/cold_outfit4.jpg", "images/cold_outfit6.jpg","images/rainy_outfit1.jpg", "images/rainy_outfit3.jpg", "images/snowy_outfit1.jpg", "images/snowy_outfit4.jpg","images/snowy_outfit5.jpg", "images/sunny_outfit1.jpg", "images/sunny_outfit3.jpg","images/sunny_outfit5.jpg"]
    };

    function showOutfitByType(type, infoText) {
      const list = outfits[type] || outfits.random;
      const randomOutfit = list[Math.floor(Math.random() * list.length)];

      const weatherInfoEl = document.getElementById("weatherInfo");
      const outfitImageEl = document.getElementById("outfitImage");
      const outfitResultEl = document.getElementById("outfitResult");

      weatherInfoEl.textContent = infoText;
      outfitImageEl.src = randomOutfit;
      outfitResultEl.hidden = false;
    }

    function getWeatherType(temp, code) {
      let type = "cold";
      let text = "Хмарно";

      if (code === 0) { type = "sunny"; text = "Ясно"; }
      else if (code >= 1 && code <= 3) { type = temp >= 18 ? "sunny" : "cold"; text = "Хмарно"; }
      else if (code >= 61 && code <= 67) { type = "rainy"; text = "Дощ"; }
      else if (code >= 71 && code <= 77) { type = "snowy"; text = "Сніг"; }
      else { type = temp <= 5 ? "cold" : "sunny"; text = temp <= 5 ? "Холодно" : "Ясно"; }

      return { type, text };
    }

    async function getCityName(lat, lon) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`);
        if (!res.ok) throw new Error();
        const data = await res.json();
        return data.address.city || data.address.town || data.address.village || "Невідома локація";
      } catch {
        return "Невідома локація";
      }
    }

    if (!navigator.geolocation) {
      showOutfitByType("random", "Не вдалося отримати погоду :( Рандомний аутфіт:");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

        try {
          const res = await fetch(url);
          if (!res.ok) throw new Error();
          const data = await res.json();
          if (!data.current_weather) throw new Error();

          const temp = data.current_weather.temperature;
          const code = data.current_weather.weathercode;
          const weather = getWeatherType(temp, code);
          const city = await getCityName(lat, lon);

          showOutfitByType(weather.type, `Погода в ${city}: ${temp.toFixed(1)}°C, ${weather.text}`);
        } catch {
          showOutfitByType("random", "Не вдалося отримати погоду :( Рандомний аутфіт:");
        }
      },
      () => {
        showOutfitByType("random", "Не вдалося отримати погоду :( Рандомний аутфіт:");
      }
    );
  }

  loadOutfitByLocation();

  document.querySelectorAll(".post-card").forEach(post => {
    let voted = false;

    post.querySelectorAll(".vote-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        if (voted) return;
        const counter = document.createElement("span");
        counter.textContent = " 1";
        counter.style.marginLeft = "4px";
        btn.append(counter);
        voted = true;
      });
    });
  });

  const navLinks = document.querySelectorAll(".main-nav a");
  navLinks.forEach(link => {
    link.addEventListener("mouseenter", () => link.classList.add("hovered"));
    link.addEventListener("mouseleave", () => link.classList.remove("hovered"));
  });

  let fontScale = 1;
  const MIN_SCALE = 0.8;
  const MAX_SCALE = 2;

  document.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") {
      fontScale += 0.1;
      if (fontScale > MAX_SCALE) fontScale = MAX_SCALE;
    } else if (e.key === "ArrowDown") {
      fontScale -= 0.1;
      if (fontScale < MIN_SCALE) fontScale = MIN_SCALE;
    } else return;

    document.body.style.fontSize = fontScale + "em";
  });

const showMoreBtn = document.getElementById("showMoreBtn");
const hiddenText = document.getElementById("hiddenText");

if (showMoreBtn && hiddenText) {
  showMoreBtn.addEventListener("click", () => {
    if (hiddenText.style.display === "none") {
      hiddenText.style.display = "block";
      showMoreBtn.textContent = "Приховати";
    } else {
      hiddenText.style.display = "none";
      showMoreBtn.textContent = "Показати більше";
    }
  });
}

});
