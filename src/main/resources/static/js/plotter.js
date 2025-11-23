// Функция для преобразования математической записи в JavaScript
function convertMathToJS(mathExpression) {
    let jsExpression = mathExpression;
    
    // Заменяем математические функции
    jsExpression = jsExpression.replace(/sin/g, 'Math.sin');
    jsExpression = jsExpression.replace(/cos/g, 'Math.cos');
    jsExpression = jsExpression.replace(/tan/g, 'Math.tan');
    jsExpression = jsExpression.replace(/log/g, 'Math.log');
    jsExpression = jsExpression.replace(/sqrt/g, 'Math.sqrt');
    jsExpression = jsExpression.replace(/exp/g, 'Math.exp');
    jsExpression = jsExpression.replace(/abs/g, 'Math.abs');
    
    // Заменяем константы
    jsExpression = jsExpression.replace(/pi/g, 'Math.PI');
    jsExpression = jsExpression.replace(/e/g, 'Math.E');
    
    // Заменяем возведение в степень (^ на **)
    jsExpression = jsExpression.replace(/\^/g, '**');
    
    return jsExpression;
}

// Функция для автоматического определения диапазона Y
function calculateAutoScaleY() {
    const functionInput = document.getElementById('functionInput').value;
    const xMin = parseFloat(document.getElementById('xMin').value);
    const xMax = parseFloat(document.getElementById('xMax').value);
    
    if (!functionInput || isNaN(xMin) || isNaN(xMax)) {
        return { yMin: -10, yMax: 10 };
    }
    
    // Вычисляем значения функции в разных точках
    const samples = 200;
    let yMin = Infinity;
    let yMax = -Infinity;
    let hasValidValues = false;
    
    for (let i = 0; i <= samples; i++) {
        const x = xMin + (xMax - xMin) * i / samples;
        
        try {
            const jsFunction = convertMathToJS(functionInput);
            const y = eval(jsFunction);
            
            if (isFinite(y)) {
                yMin = Math.min(yMin, y);
                yMax = Math.max(yMax, y);
                hasValidValues = true;
            }
        } catch (error) {
            // Пропускаем точки с ошибками
        }
    }
    
    if (hasValidValues) {
        // Если функция постоянная (min == max)
        if (yMin === yMax) {
            yMin -= 1;
            yMax += 1;
        }
        
        // Добавляем немного отступа сверху и снизу
        const padding = (yMax - yMin) * 0.1;
        return {
            yMin: yMin - padding,
            yMax: yMax + padding
        };
    } else {
        return { yMin: -10, yMax: 10 };
    }
}

// Функция для рисования сетки
function drawGrid(ctx, canvas, xMin, xMax, yMin, yMax) {
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.strokeStyle = '#f0f0f0';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#999';
    ctx.font = '10px Arial';
    
    // Преобразование координат
    const scaleX = width / (xMax - xMin);
    const scaleY = height / (yMax - yMin);
    
    // Шаг для сетки
    const xStep = getOptimalStep(xMin, xMax);
    const yStep = getOptimalStep(yMin, yMax);
    
    // Вертикальные линии сетки (по X)
    for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) {
        const screenX = (x - xMin) * scaleX;
        if (screenX >= 0 && screenX <= width) {
            ctx.beginPath();
            ctx.moveTo(screenX, 0);
            ctx.lineTo(screenX, height);
            ctx.stroke();
        }
    }
    
    // Горизонтальные линии сетки (по Y)
    for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
        const screenY = height - (y - yMin) * scaleY;
        if (screenY >= 0 && screenY <= height) {
            ctx.beginPath();
            ctx.moveTo(0, screenY);
            ctx.lineTo(width, screenY);
            ctx.stroke();
        }
    }
}

function plotFunction() {
    const canvas = document.getElementById('graphCanvas');
    const ctx = canvas.getContext('2d');
    const functionInput = document.getElementById('functionInput').value;
    
    if (!functionInput) {
        alert('Пожалуйста, введите функцию');
        return;
    }
    
    // Получаем диапазоны для X
    const xMin = parseFloat(document.getElementById('xMin').value);
    const xMax = parseFloat(document.getElementById('xMax').value);
    
    // Проверяем корректность введенных данных для X
    if (isNaN(xMin) || isNaN(xMax)) {
        alert('Пожалуйста, введите корректные числовые значения для диапазона X');
        return;
    }
    
    if (xMin >= xMax) {
        alert('Минимальное значение X должно быть меньше максимального');
        return;
    }
    
    let yMin, yMax;
    
    // Если включен автомасштаб для Y
    if (document.getElementById('autoScale').checked) {
        const autoScale = calculateAutoScaleY();
        yMin = autoScale.yMin;
        yMax = autoScale.yMax;
        // НЕ записываем обратно в поля - они должны оставаться пустыми/заблокированными
    } else {
        // Получаем диапазоны для Y из полей ввода
        yMin = parseFloat(document.getElementById('yMin').value);
        yMax = parseFloat(document.getElementById('yMax').value);
        
        // Проверяем корректность введенных данных для Y
        if (isNaN(yMin) || isNaN(yMax)) {
            alert('Пожалуйста, введите корректные числовые значения для диапазона Y');
            return;
        }
        
        if (yMin >= yMax) {
            alert('Минимальное значение Y должно быть меньше максимального');
            return;
        }
    }
    
    // Очищаем canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем сетку
    drawGrid(ctx, canvas, xMin, xMax, yMin, yMax);
    
    // Рисуем оси координат
    drawAxes(ctx, canvas, xMin, xMax, yMin, yMax);
    
    // Рисуем график
    drawFunction(ctx, canvas, functionInput, xMin, xMax, yMin, yMax);
}

function drawAxes(ctx, canvas, xMin, xMax, yMin, yMax) {
    const width = canvas.width;
    const height = canvas.height;
    
    ctx.strokeStyle = '#ccc';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    
    // Преобразование координат
    const scaleX = width / (xMax - xMin);
    const scaleY = height / (yMax - yMin);
    
    // Находим положение осей (где они пересекают 0)
    const xAxisY = height - (-yMin * scaleY);
    const yAxisX = -xMin * scaleX;
    
    // Рисуем ось X (если она в пределах видимости)
    if (xAxisY >= 0 && xAxisY <= height) {
        ctx.beginPath();
        ctx.moveTo(0, xAxisY);
        ctx.lineTo(width, xAxisY);
        ctx.stroke();
        
        // Деления на оси X
        const xStep = getOptimalStep(xMin, xMax);
        for (let x = Math.ceil(xMin / xStep) * xStep; x <= xMax; x += xStep) {
            const screenX = (x - xMin) * scaleX;
            if (screenX >= 0 && screenX <= width) {
                ctx.beginPath();
                ctx.moveTo(screenX, xAxisY - 5);
                ctx.lineTo(screenX, xAxisY + 5);
                ctx.stroke();
                ctx.fillText(x.toFixed(1), screenX - 10, xAxisY + 20);
            }
        }
    }
    
    // Рисуем ось Y (если она в пределах видимости)
    if (yAxisX >= 0 && yAxisX <= width) {
        ctx.beginPath();
        ctx.moveTo(yAxisX, 0);
        ctx.lineTo(yAxisX, height);
        ctx.stroke();
        
        // Деления на оси Y
        const yStep = getOptimalStep(yMin, yMax);
        for (let y = Math.ceil(yMin / yStep) * yStep; y <= yMax; y += yStep) {
            const screenY = height - (y - yMin) * scaleY;
            if (screenY >= 0 && screenY <= height) {
                ctx.beginPath();
                ctx.moveTo(yAxisX - 5, screenY);
                ctx.lineTo(yAxisX + 5, screenY);
                ctx.stroke();
                ctx.fillText(y.toFixed(1), yAxisX + 10, screenY + 5);
            }
        }
    }
}

// Функция для определения оптимального шага делений
function getOptimalStep(min, max) {
    const range = max - min;
    if (range === 0) return 1;
    
    const roughStep = range / 8;
    const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
    
    // Выбираем красивый шаг: 1, 2, 5, 10, 20, 50, ...
    if (roughStep / magnitude < 1.5) {
        return magnitude;
    } else if (roughStep / magnitude < 3) {
        return magnitude * 2;
    } else if (roughStep / magnitude < 7) {
        return magnitude * 5;
    } else {
        return magnitude * 10;
    }
}

function drawFunction(ctx, canvas, func, xMin, xMax, yMin, yMax) {
    const width = canvas.width;
    const height = canvas.height;
    const scaleX = width / (xMax - xMin);
    const scaleY = height / (yMax - yMin);
    
    ctx.strokeStyle = '#007bff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    
    let firstPoint = true;
    let previousY = null;
    
    for (let screenX = 0; screenX < width; screenX++) {
        const x = xMin + screenX / scaleX;
        
        try {
            const jsFunction = convertMathToJS(func);
            const y = eval(jsFunction);
            
            if (isFinite(y)) {
                const screenY = height - (y - yMin) * scaleY;
                
                // Проверяем на разрывы (большие скачки)
                if (previousY !== null && Math.abs(y - previousY) > (yMax - yMin) * 2) {
                    firstPoint = true;
                }
                
                if (screenY >= -100 && screenY <= height + 100) { // Допускаем немного за пределами
                    if (firstPoint) {
                        ctx.moveTo(screenX, screenY);
                        firstPoint = false;
                    } else {
                        ctx.lineTo(screenX, screenY);
                    }
                } else {
                    firstPoint = true;
                }
                
                previousY = y;
            } else {
                firstPoint = true;
                previousY = null;
            }
        } catch (error) {
            firstPoint = true;
            previousY = null;
        }
    }
    
    ctx.stroke();
}

// Функция для обновления состояния полей Y при изменении чекбокса
function updateYFieldsState() {
    const autoScale = document.getElementById('autoScale');
    const yMinInput = document.getElementById('yMin');
    const yMaxInput = document.getElementById('yMax');
    
    if (autoScale.checked) {
        // Блокируем поля и очищаем их
        yMinInput.readOnly = true;
        yMaxInput.readOnly = true;
        yMinInput.value = '';
        yMaxInput.value = '';
        yMinInput.style.backgroundColor = '#f5f5f5';
        yMaxInput.style.backgroundColor = '#f5f5f5';
        yMinInput.placeholder = 'auto';
        yMaxInput.placeholder = 'auto';
    } else {
        // Разблокируем поля и устанавливаем значения по умолчанию
        yMinInput.readOnly = false;
        yMaxInput.readOnly = false;
        yMinInput.style.backgroundColor = '';
        yMaxInput.style.backgroundColor = '';
        yMinInput.placeholder = '';
        yMaxInput.placeholder = '';
        
        // Если поля пустые, устанавливаем значения по умолчанию
        if (!yMinInput.value) yMinInput.value = '-10';
        if (!yMaxInput.value) yMaxInput.value = '10';
    }
}

// Обработчик изменения чекбокса автомасштаба
document.getElementById('autoScale').addEventListener('change', updateYFieldsState);

// При загрузке страницы инициализируем состояние полей
window.onload = function() {
    updateYFieldsState();
    
    // Очищаем canvas при загрузке
    const canvas = document.getElementById('graphCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Рисуем только сетку с диапазонами по умолчанию
    drawGrid(ctx, canvas, -10, 10, -10, 10);
    drawAxes(ctx, canvas, -10, 10, -10, 10);
};