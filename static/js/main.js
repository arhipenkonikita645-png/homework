// Основной JavaScript для публичной части сайта

// Fallback данные на случай недоступности API
const FALLBACK_DATA = {
    schedule: [
        { day_of_week: 'Понедельник', time: '08:30', subject: 'Математика', room: '201' },
        { day_of_week: 'Понедельник', time: '09:30', subject: 'Русский язык', room: '202' },
        { day_of_week: 'Понедельник', time: '10:30', subject: 'Белорусский язык', room: '203' },
        { day_of_week: 'Вторник', time: '08:30', subject: 'Литература', room: '201' },
        { day_of_week: 'Вторник', time: '09:30', subject: 'Белорусская Литература', room: '205' },
        { day_of_week: 'Среда', time: '08:30', subject: 'Английский язык', room: '204' },
        { day_of_week: 'Среда', time: '09:30', subject: 'Биология', room: '206' },
        { day_of_week: 'Четверг', time: '08:30', subject: 'География', room: '201' },
        { day_of_week: 'Четверг', time: '09:30', subject: 'Физика', room: '207' },
        { day_of_week: 'Пятница', time: '08:30', subject: 'Физкультура', room: 'спортзал' },
        { day_of_week: 'Пятница', time: '09:30', subject: 'Искусство', room: '208' },
        { day_of_week: 'Суббота', time: '08:30', subject: 'Химия', room: '209' },
        { day_of_week: 'Суббота', time: '09:30', subject: 'Всемирная История', room: '210' },
        { day_of_week: 'Суббота', time: '10:30', subject: 'История Беларуси', room: '211' },
    ],
    homework: [
        { 
            subject: 'Математика', 
            description: 'Решить задачи №125-130 из учебника', 
            issue_date: new Date().toISOString().split('T')[0], 
            due_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] 
        },
        { 
            subject: 'Русский язык', 
            description: 'Написать сочинение на тему "Мое лето"', 
            issue_date: new Date().toISOString().split('T')[0], 
            due_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] 
        }
    ],
    announcements: [
        { 
            title: 'Добро пожаловать!', 
            content: 'Сайт 7Г класса успешно запущен. Здесь вы найдете расписание, домашние задания и объявления.', 
            author: 'Администрация', 
            created_date: new Date().toLocaleDateString('ru-RU') + ' ' + new Date().toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'}),
            important: true 
        }
    ]
};

let useFallbackData = false;

document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM загружен, инициализируем приложение...');
    
    // Сначала проверяем доступность API
    checkAPI()
        .then(() => {
            // API доступен, загружаем данные
            initApp();
            setupNavigation();
            loadAllData();
        })
        .catch(() => {
            // API недоступен, используем fallback данные
            console.log('⚠️ API недоступен, используем fallback данные');
            useFallbackData = true;
            initApp();
            setupNavigation();
            loadAllData();
        });
});

// Проверка доступности API
async function checkAPI() {
    try {
        const response = await fetch('/api/test');
        if (!response.ok) throw new Error('API не отвечает');
        const data = await response.json();
        console.log('✅ API проверка:', data);
        return true;
    } catch (error) {
        console.error('❌ API недоступен:', error);
        throw error;
    }
}

// Инициализация приложения
function initApp() {
    console.log('🎯 7Г Class Portal initialized');
    
    // Установка текущей даты в заголовке
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const todayElement = document.getElementById('today-day');
    if (todayElement) {
        todayElement.textContent = today.toLocaleDateString('ru-RU', options);
    }
}

// Настройка навигации
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link[data-section]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const sectionId = this.getAttribute('data-section') + '-section';
            const section = document.getElementById(sectionId);
            
            if (section) {
                section.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

// Загрузка всех данных
function loadAllData() {
    loadTodayData();
    loadSchedule();
    loadHomework();
    loadAnnouncements();
}

// Загрузка данных на сегодня
async function loadTodayData() {
    console.log('📅 Загрузка данных на сегодня...');
    
    if (useFallbackData) {
        // Используем fallback данные
        const todayName = new Date().toLocaleDateString('ru-RU', { weekday: 'long' });
        const todaySchedule = FALLBACK_DATA.schedule.filter(lesson => 
            lesson.day_of_week.toLowerCase() === todayName.toLowerCase()
        );
        const todayHomework = FALLBACK_DATA.homework.filter(hw => {
            const dueDate = new Date(hw.due_date);
            const today = new Date();
            return dueDate.toDateString() === today.toDateString();
        });
        
        const todayData = {
            day: todayName,
            schedule: todaySchedule,
            homework: todayHomework
        };
        
        renderTodaySchedule(todayData.schedule);
        renderTodayHomework(todayData.homework);
        return;
    }
    
    try {
        const response = await fetch('/api/today');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        console.log('✅ Данные на сегодня получены:', data);
        
        renderTodaySchedule(data.schedule);
        renderTodayHomework(data.homework);
    } catch (error) {
        console.error('❌ Ошибка загрузки данных на сегодня:', error);
        showError('today-schedule', 'Ошибка загрузки расписания');
        showError('today-homework', 'Ошибка загрузки домашних заданий');
    }
}

// Отображение расписания на сегодня
function renderTodaySchedule(schedule) {
    const container = document.getElementById('today-schedule');
    if (!container) return;
    
    if (!schedule || schedule.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-center py-4">🎉 Сегодня уроков нет</p>';
        return;
    }
    
    let html = '';
    schedule.forEach(lesson => {
        html += `
            <div class="lesson-item fade-in">
                <div class="flex items-center">
                    <span class="bg-cyan-900 text-cyan-300 rounded-full w-10 h-10 flex items-center justify-center mr-3 font-bold">
                        ${lesson.time ? lesson.time.substring(0, 2) : '--'}
                    </span>
                    <div class="flex-1">
                        <h4 class="font-bold text-white text-lg">${lesson.subject || 'Не указано'}</h4>
                        ${lesson.room ? `<p class="text-sm text-gray-400 mt-1">📍 Кабинет ${lesson.room}</p>` : ''}
                    </div>
                </div>
                <span class="text-cyan-400 font-medium bg-cyan-900 px-3 py-1 rounded">${lesson.time || ''}</span>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Отображение домашних заданий на сегодня
function renderTodayHomework(homework) {
    const container = document.getElementById('today-homework');
    if (!container) return;
    
    if (!homework || homework.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-center py-4">🎯 На сегодня заданий нет</p>';
        return;
    }
    
    let html = '';
    homework.forEach(item => {
        const subjectIcon = getSubjectIcon(item.subject);
        
        html += `
            <div class="homework-card fade-in">
                <div class="flex items-start">
                    <span class="text-3xl mr-4">${subjectIcon}</span>
                    <div class="flex-1">
                        <h4 class="font-bold text-white text-lg mb-2">${item.subject || 'Не указано'}</h4>
                        <p class="text-gray-300">${item.description || 'Описание отсутствует'}</p>
                    </div>
                </div>
            </div>
        `;
    });
    
    container.innerHTML = html;
}

// Загрузка полного расписания
async function loadSchedule() {
    console.log('📚 Загрузка полного расписания...');
    
    if (useFallbackData) {
        renderFullSchedule(FALLBACK_DATA.schedule);
        return;
    }
    
    try {
        const response = await fetch('/api/schedule');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const schedule = await response.json();
        console.log('✅ Расписание получено:', schedule);
        
        renderFullSchedule(schedule);
    } catch (error) {
        console.error('❌ Ошибка загрузки расписания:', error);
        showError('schedule-content', 'Ошибка загрузки расписания');
    }
}

// Отображение полного расписания
function renderFullSchedule(schedule) {
    const container = document.getElementById('schedule-content');
    if (!container) return;
    
    const days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    
    let html = '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">';
    
    days.forEach(day => {
        const daySchedule = schedule.filter(lesson => lesson.day_of_week === day);
        
        html += `
            <div class="schedule-day fade-in">
                <h3 class="text-xl font-bold mb-4 text-cyan-300 border-b-2 border-cyan-600 pb-2">${day}</h3>
                <div class="space-y-3">
        `;
        
        if (daySchedule.length === 0) {
            html += '<p class="text-gray-400 text-center py-4">📭 Нет уроков</p>';
        } else {
            daySchedule.forEach(lesson => {
                const subjectIcon = getSubjectIcon(lesson.subject);
                html += `
                    <div class="bg-gray-700 rounded-lg p-4 hover:bg-gray-600 transition duration-200">
                        <div class="flex items-center justify-between">
                            <div class="flex items-center">
                                <span class="text-2xl mr-3">${subjectIcon}</span>
                                <div>
                                    <span class="font-semibold text-white block">${lesson.subject || 'Не указано'}</span>
                                    <span class="text-cyan-400 font-bold text-sm">${lesson.time || ''}</span>
                                </div>
                            </div>
                        </div>
                        ${lesson.room ? `<p class="text-sm text-gray-400 mt-2">📍 Кабинет ${lesson.room}</p>` : ''}
                    </div>
                `;
            });
        }
        
        html += `
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Загрузка всех домашних заданий
async function loadHomework() {
    console.log('📝 Загрузка домашних заданий...');
    
    if (useFallbackData) {
        renderAllHomework(FALLBACK_DATA.homework);
        return;
    }
    
    try {
        const response = await fetch('/api/homework');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const homework = await response.json();
        console.log('✅ Домашние задания получены:', homework);
        
        renderAllHomework(homework);
    } catch (error) {
        console.error('❌ Ошибка загрузки домашних заданий:', error);
        showError('homework-content', 'Ошибка загрузки домашних заданий');
    }
}

// Отображение всех домашних заданий
function renderAllHomework(homework) {
    const container = document.getElementById('homework-content');
    if (!container) return;
    
    if (!homework || homework.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-center py-8">🎉 Нет активных заданий</p>';
        return;
    }
    
    // Сортируем задания по дате сдачи
    homework.sort((a, b) => new Date(a.due_date) - new Date(b.due_date));
    
    let html = '<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">';
    
    homework.forEach(item => {
        const subjectIcon = getSubjectIcon(item.subject);
        const dueDate = new Date(item.due_date);
        const today = new Date();
        const daysUntilDue = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        
        let dueStatus = '';
        let statusColor = '';
        
        if (daysUntilDue < 0) {
            dueStatus = 'ПРОСРОЧЕНО';
            statusColor = 'bg-red-500';
        } else if (daysUntilDue === 0) {
            dueStatus = 'Сдать сегодня';
            statusColor = 'bg-yellow-500';
        } else if (daysUntilDue === 1) {
            dueStatus = 'Завтра';
            statusColor = 'bg-orange-500';
        } else if (daysUntilDue <= 3) {
            dueStatus = `Осталось ${daysUntilDue} дня`;
            statusColor = 'bg-blue-500';
        } else {
            dueStatus = `Осталось ${daysUntilDue} дней`;
            statusColor = 'bg-green-500';
        }
        
        html += `
            <div class="homework-card fade-in">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex items-center">
                        <span class="text-4xl mr-4">${subjectIcon}</span>
                        <h3 class="text-xl font-bold text-white">${item.subject || 'Не указано'}</h3>
                    </div>
                    <span class="${statusColor} text-white text-sm px-3 py-1 rounded-full font-semibold">
                        ${dueStatus}
                    </span>
                </div>
                <p class="text-gray-300 mb-4 text-lg leading-relaxed">${item.description || 'Описание отсутствует'}</p>
                <div class="flex justify-between text-sm text-gray-400 border-t border-gray-600 pt-3">
                    <span>📅 Выдано: ${formatDate(item.issue_date)}</span>
                    <span>⏰ Сдать до: ${formatDate(item.due_date)}</span>
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Загрузка объявлений
async function loadAnnouncements() {
    console.log('📢 Загрузка объявлений...');
    
    if (useFallbackData) {
        renderAnnouncements(FALLBACK_DATA.announcements);
        return;
    }
    
    try {
        const response = await fetch('/api/announcements');
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        const announcements = await response.json();
        console.log('✅ Объявления получены:', announcements);
        
        renderAnnouncements(announcements);
    } catch (error) {
        console.error('❌ Ошибка загрузки объявлений:', error);
        showError('announcements-content', 'Ошибка загрузки объявлений');
    }
}

// Отображение объявлений
function renderAnnouncements(announcements) {
    const container = document.getElementById('announcements-content');
    if (!container) return;
    
    if (!announcements || announcements.length === 0) {
        container.innerHTML = '<p class="text-gray-400 text-center py-8">📭 Нет активных объявлений</p>';
        return;
    }
    
    let html = '<div class="space-y-6">';
    
    announcements.forEach(announcement => {
        const cardClass = announcement.important ? 
            'announcement-card announcement-important' : 
            'announcement-card announcement-normal';
        
        const importantBadge = announcement.important ? 
            '<span class="bg-red-500 text-white px-3 py-1 rounded-lg text-sm font-bold mr-3 flex items-center"><span class="mr-1">⚠️</span> ВАЖНО</span>' : '';
        
        html += `
            <div class="${cardClass} fade-in transform hover:scale-105 transition duration-300">
                <div class="flex justify-between items-start mb-4">
                    <div class="flex items-center flex-wrap gap-2">
                        ${importantBadge}
                        <h3 class="text-xl font-bold text-white">${announcement.title || 'Без названия'}</h3>
                    </div>
                    <span class="text-gray-400 text-sm bg-gray-700 px-2 py-1 rounded">${announcement.created_date || ''}</span>
                </div>
                <p class="text-gray-300 mb-4 text-lg leading-relaxed">${announcement.content || 'Содержание отсутствует'}</p>
                <div class="flex justify-between items-center border-t border-gray-600 pt-3">
                    <span class="text-cyan-400 text-sm">👤 Автор: ${announcement.author || 'Неизвестен'}</span>
                    ${announcement.important ? '<span class="text-red-400 text-sm">⭐ Важное сообщение</span>' : ''}
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    container.innerHTML = html;
}

// Вспомогательные функции
function getSubjectIcon(subject) {
    if (!subject) return '📝';
    
    const icons = {
        'Математика': '📐',
        'Русский язык': '📖',
        'Белорусский язык': '📖',
        'Литература': '📚',
        'Белорусская Литература': '📚',
        'Физика': '⚛️',
        'Химия': '🧪',
        'Биология': '🔬',
        'Всемирная История': '📜',
        'История Беларуси': '📜',
        'География': '🌍',
        'Английский язык': '🔤',
        'Информатика': '💻',
        'Физкультура': '⚽',
        'Искусство': '🎨'
    };
    
    return icons[subject] || '📝';
}

function formatDate(dateString) {
    if (!dateString) return '--.--.----';
    
    try {
        const date = new Date(dateString);
        return date.toLocaleDateString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric' });
    } catch (error) {
        console.error('Ошибка форматирования даты:', error);
        return '--.--.----';
    }
}

function showError(elementId, message) {
    const container = document.getElementById(elementId);
    if (container) {
        container.innerHTML = `
            <div class="text-center py-8">
                <div class="text-red-400 text-4xl mb-2">❌</div>
                <p class="text-red-400 text-lg">${message}</p>
                <p class="text-gray-400 text-sm mt-2">Попробуйте обновить страницу</p>
            </div>
        `;
    }
}

// Глобальные функции для отладки
window.debugData = function() {
    console.log('🔧 Отладочная информация:');
    console.log('useFallbackData:', useFallbackData);
    console.log('FALLBACK_DATA:', FALLBACK_DATA);
};

window.reloadData = function() {
    console.log('🔄 Перезагрузка данных...');
    loadAllData();
};