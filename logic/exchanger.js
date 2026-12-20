// Массив для хранения загруженных данных о валютах из JSON-файла
let currenciesData = [];

// Получаем ссылки на все необходимые DOM-элементы интерфейса модального окна
const openModalBtn = document.getElementById('openModalBtn');
const closeModalBtn = document.getElementById('closeModalBtn');
const modalOverlayExchanger = document.getElementById('modalOverlayExchanger');
const amountInput = document.getElementById('amountInput');
const fromCurrency = document.getElementById('fromCurrency');
const toCurrency = document.getElementById('toCurrency');
const swapBtn = document.getElementById('swapBtn');
const resultDisplay = document.getElementById('resultDisplay');
const descDisplay = document.getElementById('descDisplay');

// Асинхронная функция для загрузки списка валют и их курсов из внешнего файла exchanger.json
async function loadCurrencies() {
    try {
        // Отправляем запрос на получение JSON-файла
        const response = await fetch('../json/exchanger.json');
        
        // Проверяем, успешно ли завершился HTTP-запрос
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }
        
        // Преобразуем ответ из формата JSON
        currenciesData = await response.json();
        
        // Заполняем выпадающие списки и выполняем первый расчет
        initSelectors();
        convertCurrency();
    } catch (error) {
        // В случае ошибки выводим сообщение в интерфейс
        resultDisplay.textContent = "ОШИБКА СЕТИ";
        descDisplay.textContent = "Не удалось загрузить файл exchanger.json. Запустите проект через локальный сервер (например, Live Server).";
        console.error(error);
    }
}

// Заполняет выпадающие списки выбора исходной и целевой валюты
function initSelectors() {
    // Предварительно очищаем списки на случай повторной инициализации
    fromCurrency.innerHTML = '';
    toCurrency.innerHTML = '';

    // Перебираем каждую валюту и создаем для нее элементы <option> в обоих селектах
    currenciesData.forEach((currency) => {
        const optionFrom = new Option(`${currency.name} [${currency.code}]`, currency.id);
        const optionTo = new Option(`${currency.name} [${currency.code}]`, currency.id);
        fromCurrency.add(optionFrom);
        toCurrency.add(optionTo);
    });

    // По умолчанию выбираем первую валюту в "Отдаете" и вторую в "Получаете"
    if (currenciesData.length > 1) {
        fromCurrency.selectedIndex = 0;
        toCurrency.selectedIndex = 1;
    }
}

// Выполняет расчет конвертации и обновляет блок с результатом
function convertCurrency() {
    // Если данные еще не загрузились, прерываем выполнение функции
    if (!currenciesData.length) return;

    // Считываем введенное пользователем число и находим выбранные объекты валют в массиве
    const amount = parseFloat(amountInput.value);
    const fromItem = currenciesData.find(c => c.id === fromCurrency.value);
    const toItem = currenciesData.find(c => c.id === toCurrency.value);

    // Валидация: проверяем, что введено корректное неотрицательное число
    if (isNaN(amount) || amount < 0) {
        resultDisplay.textContent = "ОШИБКА ВВОДА";
        descDisplay.textContent = "Укажите корректное положительное число ресурсов.";
        return;
    }

    // Конвертация через базовую единицу (Минералы):
    // 1. Переводим исходную сумму в базовую валюту
    const baseValue = amount * fromItem.rateToBase;
    // 2. Переводим из базовой валюты в целевую
    const convertedValue = baseValue / toItem.rateToBase;

    // Форматируем итоговое число (до 4 знаков после запятой) и выводим на экран
    resultDisplay.textContent = `${convertedValue.toLocaleString('ru-RU', { maximumFractionDigits: 4 })} ${toItem.code}`;
    
    // Выводим лор-описание целевой валюты и актуальный курс обмена 1 к 1
    descDisplay.textContent = `${toItem.description} (Курс: 1 ${fromItem.code} = ${(fromItem.rateToBase / toItem.rateToBase).toFixed(3)} ${toItem.code})`;
}

//=== Обработчики событий модального окна===

// Открытие модального окна по клику на главную кнопку
openModalBtn.addEventListener('click', () => {
    modalOverlayExchanger.classList.add('active');
    convertCurrency();
});

// Закрытие модального окна по клику на крестик
closeModalBtn.addEventListener('click', () => {
    modalOverlayExchanger.classList.remove('active');
});

// Закрытие модального окна при клике на затемненный фон (оверлей) за пределами окна
modalOverlayExchanger.addEventListener('click', (e) => {
    if (e.target === modalOverlayExchanger) {
        modalOverlayExchanger.classList.remove('active');
    }
});

// Закрытие модального окна при нажатии клавиши Escape
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlayExchanger.classList.contains('active')) {
        modalOverlayExchanger.classList.remove('active');
    }
});

//=== Обработчики событий конвертера===

// Кнопка быстрой смены валют местами (инвертирование)
swapBtn.addEventListener('click', () => {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    convertCurrency(); // Сразу пересчитываем результат
});

// Автоматический пересчет при вводе числа или изменении выбранных валют
amountInput.addEventListener('input', convertCurrency);
fromCurrency.addEventListener('change', convertCurrency);
toCurrency.addEventListener('change', convertCurrency);

// Точка входа: запускаем загрузку данных при старте скрипта
loadCurrencies();