// Чекаємо, поки весь HTML завантажиться, перед тим як виконувати скрипт
document.addEventListener("DOMContentLoaded", () => {
    
    // Знаходимо основний контейнер, куди будемо вставляти контент
    const mainContent = document.getElementById("main-content");
    const catalogLink = document.getElementById("catalog-link");

    /**
     * Функція завантаження каталогу категорій (categories.json)
     * Використовує асинхронність (async/await) для зручної роботи з Ajax.
     */
    async function loadCatalog() {
        // Показуємо користувачу, що йде процес завантаження
        mainContent.innerHTML = '<div class="loading text-center">Завантаження каталогу...</div>';

        try {
            // 1. Робимо запит до файлу categories.json
            const response = await fetch("data/categories.json");
            
            // 2. Перетворюємо відповідь сервера у JavaScript-масив
            const categories = await response.json();

            // 3. Формуємо HTML-код для списку категорій
            let html = '<h2 class="text-center mb-4">Каталог товарів</h2><div class="row">';

            // Проходимось по кожній категорії і створюємо для неї картку
            categories.forEach(category => {
                html += `
                <div class="col-md-4 mb-3">
                    <div class="card h-100 shadow-sm">
                        <div class="card-body text-center">
                            <h3 class="card-title">${category.name}</h3>
                            <p class="card-text text-muted">${category.notes}</p>
                            <button class="btn btn-primary" onclick="loadCategoryWithAjax('${category.shortname}')">
                                Переглянути
                            </button>
                        </div>
                    </div>
                </div>`;
            });

            html += '</div>';

            // 4. Додаємо кнопку "Specials" (Випадкова категорія)
            html += `
            <div class="text-center mt-4">
                <hr>
                <h4>Не знаєте що обрати?</h4>
                <button id="specials-btn" class="btn btn-warning btn-lg">Specials (Мені пощастить!)</button>
            </div>`;

            // 5. Вставляємо сформований HTML на сторінку
            mainContent.innerHTML = html;

            // 6. Додаємо логіку для кнопки "Specials"
            document.getElementById("specials-btn").onclick = () => {
                // Math.random() обирає випадковий індекс масиву
                const randomIndex = Math.floor(Math.random() * categories.length);
                const randomCategory = categories[randomIndex];
                loadCategoryWithAjax(randomCategory.shortname);
            };

        } catch (error) {
            console.error("Помилка завантаження каталогу:", error);
            mainContent.innerHTML = `<div class="alert alert-danger">Не вдалося завантажити каталог. Перевірте, чи запущено локальний сервер.</div>`;
        }
    }

    /**
     * Функція завантаження товарів конкретної категорії
     * @param {string} shortname - назва файлу (наприклад, 'electronics')
     */
    window.loadCategoryWithAjax = async (shortname) => {
        mainContent.innerHTML = '<div class="loading text-center">Завантаження товарів...</div>';

        try {
            // Ajax-запит до відповідного файлу JSON (наприклад, data/electronics.json)
            const response = await fetch(`data/${shortname}.json`);
            const data = await response.json();

            // Кнопка "Назад"
            let html = `
                <button class="btn btn-outline-secondary mb-4" onclick="initCatalog()">
                    &larr; Назад до каталогу
                </button>
            `;

            // Заголовок категорії з JSON
            html += `<h2 class="mb-4 text-primary">${data.categoryName}</h2>`;
            html += `<div class="row">`;

            // Цикл по товарах
            data.items.forEach(item => {
                // Генеруємо випадковий колір для картинки, щоб було гарніше
                // Формат place-hold.it: https://place-hold.it/Розмір/КолірФону/КолірТексту
                const randomColor = Math.floor(Math.random()*16777215).toString(16);

                html += `
                <div class="col-md-6 col-lg-3 mb-4">
                    <div class="card h-100 shadow-sm">
                        <img src="https://placehold.co/200x200/${randomColor}/ffffff?text=${item.shortname}&font=roboto" 
                            class="card-img-top mx-auto d-block mt-3" 
                            alt="${item.name}"
                            style="width: 200px; height: 200px; object-fit: cover; border-radius: 5px;">
                        
                        <div class="card-body d-flex flex-column text-center">
                            <h5 class="card-title">${item.name}</h5>
                            <p class="card-text small text-muted">${item.description}</p>
                            <div class="mt-auto">
                                <span class="badge bg-success fs-6">${item.price} грн</span>
                            </div>
                        </div>
                    </div>
                </div>`;
            });

            html += `</div>`;
            mainContent.innerHTML = html;

        } catch (error) {
            console.error("Помилка завантаження категорії:", error);
            mainContent.innerHTML = `<div class="alert alert-danger">Помилка завантаження даних категорії.</div>`;
        }
    };

    // Робимо функцію доступною глобально, щоб працював initCatalog() з кнопки "Назад"
    window.initCatalog = loadCatalog;

    // Обробник кліку на посилання "Каталог" у меню
    catalogLink.addEventListener("click", (e) => {
        e.preventDefault(); // Забороняємо стандартний перехід за посиланням
        loadCatalog();
    });

});