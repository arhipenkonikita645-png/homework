// JavaScript для админ-панели

document.addEventListener('DOMContentLoaded', function() {
    console.log('👨‍💼 Админ-панель инициализируется...');
    initAdminPanel();
});

function initAdminPanel() {
    // Установка текущей даты в формах
    const today = new Date().toISOString().split('T')[0];
    const issueDateInput = document.querySelector('input[name="issue_date"]');
    const dueDateInput = document.querySelector('input[name="due_date"]');
    
    if (issueDateInput) issueDateInput.value = today;
    if (dueDateInput) {
        const nextWeek = new Date();
        nextWeek.setDate(nextWeek.getDate() + 7);
        dueDateInput.value = nextWeek.toISOString().split('T')[0];
    }
    
    // Обработчики форм
    const addScheduleForm = document.getElementById('add-schedule-form');
    const addHomeworkForm = document.getElementById('add-homework-form');
    const addAnnouncementForm = document.getElementById('add-announcement-form');
    const addUserForm = document.getElementById('add-user-form');
    
    if (addScheduleForm) addScheduleForm.addEventListener('submit', handleAddSchedule);
    if (addHomeworkForm) addHomeworkForm.addEventListener('submit', handleAddHomework);
    if (addAnnouncementForm) addAnnouncementForm.addEventListener('submit', handleAddAnnouncement);
    if (addUserForm) addUserForm.addEventListener('submit', handleAddUser);
    
    // Обработчики кнопок удаления
    document.querySelectorAll('.delete-schedule-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            deleteSchedule(id);
        });
    });
    
    document.querySelectorAll('.delete-homework-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            deleteHomework(id);
        });
    });
    
    document.querySelectorAll('.delete-announcement-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            deleteAnnouncement(id);
        });
    });
    
    document.querySelectorAll('.delete-user-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            deleteUser(id);
        });
    });
    
    // Обработчики кнопок редактирования
    document.querySelectorAll('.edit-schedule-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            editSchedule(id);
        });
    });
    
    document.querySelectorAll('.edit-homework-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            editHomework(id);
        });
    });
    
    document.querySelectorAll('.edit-announcement-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            editAnnouncement(id);
        });
    });
    
    document.querySelectorAll('.edit-user-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            editUser(id);
        });
    });
    
    // Обработчики модального окна
    const cancelEditBtn = document.getElementById('cancel-edit');
    const editForm = document.getElementById('edit-form');
    
    if (cancelEditBtn) cancelEditBtn.addEventListener('click', closeModal);
    if (editForm) editForm.addEventListener('submit', handleEditSubmit);
    
    console.log('✅ Админ-панель готова к работе');
}

// Функции для работы с расписанием
async function handleAddSchedule(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        day_of_week: formData.get('day_of_week'),
        time: formData.get('time'),
        subject: formData.get('subject'),
        room: formData.get('room')
    };
    
    if (!data.day_of_week || !data.time || !data.subject) {
        alert('❌ Пожалуйста, заполните все обязательные поля');
        return;
    }
    
    try {
        showLoading('Добавление урока...');
        const response = await fetch('/api/admin/schedule', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Урок добавлен успешно!');
            e.target.reset();
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.message || 'Ошибка при добавлении урока');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при добавлении урока: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function deleteSchedule(id) {
    if (!confirm('❓ Вы уверены, что хотите удалить этот урок?')) {
        return;
    }
    
    try {
        showLoading('Удаление урока...');
        const response = await fetch(`/api/admin/schedule/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Урок удален успешно!');
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.message || 'Ошибка при удалении урока');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при удалении урока: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Функции для работы с домашними заданиями
async function handleAddHomework(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        subject: formData.get('subject'),
        description: formData.get('description'),
        issue_date: formData.get('issue_date'),
        due_date: formData.get('due_date')
    };
    
    if (!data.subject || !data.description || !data.issue_date || !data.due_date) {
        alert('❌ Пожалуйста, заполните все обязательные поля');
        return;
    }
    
    try {
        showLoading('Добавление задания...');
        const response = await fetch('/api/admin/homework', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Задание добавлено успешно!');
            e.target.reset();
            
            // Устанавливаем даты по умолчанию
            const today = new Date().toISOString().split('T')[0];
            const nextWeek = new Date();
            nextWeek.setDate(nextWeek.getDate() + 7);
            
            const issueDateInput = document.querySelector('input[name="issue_date"]');
            const dueDateInput = document.querySelector('input[name="due_date"]');
            if (issueDateInput) issueDateInput.value = today;
            if (dueDateInput) dueDateInput.value = nextWeek.toISOString().split('T')[0];
            
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.message || 'Ошибка при добавлении задания');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при добавлении задания: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function deleteHomework(id) {
    if (!confirm('❓ Вы уверены, что хотите удалить это задание?')) {
        return;
    }
    
    try {
        showLoading('Удаление задания...');
        const response = await fetch(`/api/admin/homework/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Задание удалено успешно!');
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.message || 'Ошибка при удалении задания');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при удалении задания: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Функции для работы с объявлениями
async function handleAddAnnouncement(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        title: formData.get('title'),
        content: formData.get('content'),
        author: formData.get('author'),
        important: formData.get('important') === 'on'
    };
    
    if (!data.title || !data.content || !data.author) {
        alert('❌ Пожалуйста, заполните все обязательные поля');
        return;
    }
    
    try {
        showLoading('Добавление объявления...');
        const response = await fetch('/api/admin/announcements', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Объявление добавлено успешно!');
            e.target.reset();
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.message || 'Ошибка при добавлении объявления');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при добавлении объявления: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function deleteAnnouncement(id) {
    if (!confirm('❓ Вы уверены, что хотите удалить это объявление?')) {
        return;
    }
    
    try {
        showLoading('Удаление объявления...');
        const response = await fetch(`/api/admin/announcements/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Объявление удалено успешно!');
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.message || 'Ошибка при удалении объявления');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при удалении объявления: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Функции для работы с пользователями
async function handleAddUser(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const data = {
        full_name: formData.get('full_name'),
        username: formData.get('username'),
        role: formData.get('role'),
        class_group: formData.get('class_group'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        password: formData.get('password')
    };
    
    if (!data.full_name || !data.username || !data.password) {
        alert('❌ Пожалуйста, заполните все обязательные поля');
        return;
    }
    
    if (data.password.length < 6) {
        alert('❌ Пароль должен содержать не менее 6 символов');
        return;
    }
    
    try {
        showLoading('Добавление пользователя...');
        const response = await fetch('/api/admin/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Пользователь добавлен успешно!');
            e.target.reset();
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.error || result.message || 'Ошибка при добавлении пользователя');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при добавлении пользователя: ' + error.message);
    } finally {
        hideLoading();
    }
}

async function deleteUser(id) {
    if (!confirm('❓ Вы уверены, что хотите удалить этого пользователя?')) {
        return;
    }
    
    try {
        showLoading('Удаление пользователя...');
        const response = await fetch(`/api/admin/users/${id}`, {
            method: 'DELETE'
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Пользователь удален успешно!');
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.error || result.message || 'Ошибка при удалении пользователя');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при удалении пользователя: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Функции редактирования
function editSchedule(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    if (!item) return;
    
    const dayOfWeek = item.querySelector('.bg-cyan-500')?.textContent || '';
    const time = item.querySelector('.bg-purple-500')?.textContent || '';
    const subject = item.querySelector('h4')?.textContent || '';
    
    const formHtml = `
        <input type="hidden" name="id" value="${id}">
        <input type="hidden" name="type" value="schedule">
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">День недели</label>
            <select name="day_of_week" required class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200">
                <option value="">Выберите день</option>
                <option value="Понедельник" ${dayOfWeek === 'Понедельник' ? 'selected' : ''}>Понедельник</option>
                <option value="Вторник" ${dayOfWeek === 'Вторник' ? 'selected' : ''}>Вторник</option>
                <option value="Среда" ${dayOfWeek === 'Среда' ? 'selected' : ''}>Среда</option>
                <option value="Четверг" ${dayOfWeek === 'Четверг' ? 'selected' : ''}>Четверг</option>
                <option value="Пятница" ${dayOfWeek === 'Пятница' ? 'selected' : ''}>Пятница</option>
                <option value="Суббота" ${dayOfWeek === 'Суббота' ? 'selected' : ''}>Суббота</option>
            </select>
        </div>
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Время</label>
            <input type="text" name="time" value="${time}" required 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                   placeholder="08:30">
        </div>
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Предмет</label>
            <input type="text" name="subject" value="${subject}" required 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                   placeholder="Математика">
        </div>
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Кабинет (необязательно)</label>
            <input type="text" name="room" value="" 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                   placeholder="201">
        </div>
    `;
    
    openModal('Редактирование урока', formHtml);
}

function editHomework(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    if (!item) return;
    
    const subject = item.querySelector('.bg-purple-500')?.textContent || '';
    const description = item.querySelector('p')?.textContent || '';
    
    const formHtml = `
        <input type="hidden" name="id" value="${id}">
        <input type="hidden" name="type" value="homework">
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Предмет</label>
            <input type="text" name="subject" value="${subject}" required 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                   placeholder="Математика">
        </div>
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Описание задания</label>
            <textarea name="description" rows="3" required 
                      class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                      placeholder="Подробное описание домашнего задания...">${description}</textarea>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label class="block text-gray-300 text-sm mb-2 font-medium">Дата выдачи</label>
                <input type="date" name="issue_date" value="${new Date().toISOString().split('T')[0]}" required 
                       class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200">
            </div>
            <div>
                <label class="block text-gray-300 text-sm mb-2 font-medium">Срок сдачи</label>
                <input type="date" name="due_date" value="${new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}" required 
                       class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200">
            </div>
        </div>
    `;
    
    openModal('Редактирование задания', formHtml);
}

function editAnnouncement(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    if (!item) return;
    
    const title = item.querySelector('h4')?.textContent || '';
    const content = item.querySelector('p')?.textContent || '';
    const author = item.querySelector('.text-cyan-400')?.textContent?.replace('Автор: ', '') || '';
    const isImportant = item.classList.contains('bg-red-900/20');
    
    const formHtml = `
        <input type="hidden" name="id" value="${id}">
        <input type="hidden" name="type" value="announcement">
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Заголовок</label>
            <input type="text" name="title" value="${title}" required 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                   placeholder="Заголовок объявления">
        </div>
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Текст объявления</label>
            <textarea name="content" rows="3" required 
                      class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                      placeholder="Текст объявления...">${content}</textarea>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label class="block text-gray-300 text-sm mb-2 font-medium">Автор</label>
                <input type="text" name="author" value="${author}" required 
                       class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                       placeholder="Ваше имя">
            </div>
            <div class="flex items-center justify-center">
                <label class="flex items-center cursor-pointer">
                    <div class="relative">
                        <input type="checkbox" id="important" name="important" ${isImportant ? 'checked' : ''} class="sr-only">
                        <div class="block bg-gray-600 w-14 h-8 rounded-full"></div>
                        <div class="dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition transform duration-200"></div>
                    </div>
                    <div class="ml-3 text-gray-300 font-medium">Важное объявление</div>
                </label>
            </div>
        </div>
    `;
    
    openModal('Редактирование объявления', formHtml);
}

function editUser(id) {
    const item = document.querySelector(`[data-id="${id}"]`);
    if (!item) return;
    
    // Получаем данные пользователя из структуры HTML
    const fullName = item.querySelector('h4')?.textContent || '';
    const usernameElement = item.querySelector('.text-gray-400');
    const username = usernameElement?.textContent?.replace('Логин: ', '') || '';
    
    // Ищем email (может быть в следующем элементе)
    let email = '';
    const emailElement = usernameElement?.nextElementSibling;
    if (emailElement && emailElement.textContent.includes('@')) {
        email = emailElement.textContent.replace('📧 ', '');
    }
    
    // Определяем роль по иконке и тексту
    let role = 'student';
    const iconElement = item.querySelector('.bg-green-500, .bg-yellow-500, .bg-purple-500');
    if (iconElement) {
        if (iconElement.classList.contains('bg-purple-500')) {
            role = 'admin';
        } else if (iconElement.classList.contains('bg-yellow-500')) {
            role = 'teacher';
        }
    }
    
    const formHtml = `
        <input type="hidden" name="id" value="${id}">
        <input type="hidden" name="type" value="user">
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">ФИО</label>
            <input type="text" name="full_name" value="${fullName}" required 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                   placeholder="Иванов Иван Иванович">
        </div>
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Логин</label>
            <input type="text" value="${username}" 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg text-gray-400 cursor-not-allowed"
                   disabled>
            <p class="text-gray-500 text-sm mt-1">Логин нельзя изменить</p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label class="block text-gray-300 text-sm mb-2 font-medium">Роль</label>
                <select name="role" required class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200">
                    <option value="student" ${role === 'student' ? 'selected' : ''}>👨‍🎓 Ученик</option>
                    <option value="teacher" ${role === 'teacher' ? 'selected' : ''}>👩‍🏫 Учитель</option>
                    <option value="admin" ${role === 'admin' ? 'selected' : ''}>👑 Администратор</option>
                </select>
            </div>
            <div>
                <label class="block text-gray-300 text-sm mb-2 font-medium">Класс</label>
                <input type="text" name="class_group" value="7Г"
                       class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200">
            </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label class="block text-gray-300 text-sm mb-2 font-medium">Email</label>
                <input type="email" name="email" value="${email}"
                       class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                       placeholder="example@school.ru">
            </div>
            <div>
                <label class="block text-gray-300 text-sm mb-2 font-medium">Телефон</label>
                <input type="tel" name="phone"
                       class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                       placeholder="+375001234567">
            </div>
        </div>
        <div>
            <label class="block text-gray-300 text-sm mb-2 font-medium">Новый пароль</label>
            <input type="password" name="password" 
                   class="w-full px-4 py-3 bg-gray-600 border border-gray-500 rounded-lg focus:outline-none focus:border-yellow-500 focus:ring-2 focus:ring-yellow-500/20 text-white transition duration-200"
                   placeholder="Оставьте пустым, если не хотите менять">
            <p class="text-gray-500 text-sm mt-1">Пароль должен содержать не менее 6 символов</p>
        </div>
    `;
    
    openModal('Редактирование пользователя', formHtml);
}

// Модальное окно
function openModal(title, content) {
    const modal = document.getElementById('edit-modal');
    const modalTitle = document.getElementById('modal-title');
    const modalContent = document.getElementById('modal-content');
    
    if (modal && modalTitle && modalContent) {
        modalTitle.textContent = title;
        modalContent.innerHTML = content;
        modal.classList.remove('hidden');
    }
}

function closeModal() {
    const modal = document.getElementById('edit-modal');
    if (modal) {
        modal.classList.add('hidden');
    }
}

// Обработка формы редактирования
async function handleEditSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(e.target);
    const id = formData.get('id');
    const type = formData.get('type');
    
    let data = {};
    let url = '';
    
    if (type === 'schedule') {
        data = {
            day_of_week: formData.get('day_of_week'),
            time: formData.get('time'),
            subject: formData.get('subject'),
            room: formData.get('room')
        };
        url = `/api/admin/schedule/${id}`;
    } else if (type === 'homework') {
        data = {
            subject: formData.get('subject'),
            description: formData.get('description'),
            issue_date: formData.get('issue_date'),
            due_date: formData.get('due_date')
        };
        url = `/api/admin/homework/${id}`;
    } else if (type === 'announcement') {
        data = {
            title: formData.get('title'),
            content: formData.get('content'),
            author: formData.get('author'),
            important: formData.get('important') === 'on'
        };
        url = `/api/admin/announcements/${id}`;
    } else if (type === 'user') {
        data = {
            full_name: formData.get('full_name'),
            role: formData.get('role'),
            class_group: formData.get('class_group'),
            email: formData.get('email'),
            phone: formData.get('phone')
        };
        
        const password = formData.get('password');
        if (password) {
            if (password.length < 6) {
                alert('❌ Пароль должен содержать не менее 6 символов');
                return;
            }
            data.password = password;
        }
        
        url = `/api/admin/users/${id}`;
    }
    
    try {
        showLoading('Сохранение изменений...');
        const response = await fetch(url, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showSuccess('✅ Изменения сохранены успешно!');
            closeModal();
            setTimeout(() => location.reload(), 1000);
        } else {
            throw new Error(result.error || result.message || 'Ошибка при сохранении изменений');
        }
    } catch (error) {
        console.error('Ошибка:', error);
        showError('❌ Ошибка при сохранении изменений: ' + error.message);
    } finally {
        hideLoading();
    }
}

// Вспомогательные функции
function showLoading(message = 'Загрузка...') {
    // Можно добавить красивый loading overlay
    console.log('⏳ ' + message);
}

function hideLoading() {
    console.log('✅ Загрузка завершена');
}

function showSuccess(message) {
    alert(message);
}

function showError(message) {
    alert(message);
}

// Стили для переключателя
const style = document.createElement('style');
style.textContent = `
    input:checked ~ .dot {
        transform: translateX(100%);
        background-color: #3b82f6;
    }
    
    input:checked ~ .block {
        background-color: #3b82f6;
    }
    
    .loading-overlay {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 1000;
        color: white;
        font-size: 1.5rem;
    }
`;
document.head.appendChild(style);