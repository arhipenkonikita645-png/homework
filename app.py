from flask import Flask, render_template, request, jsonify, redirect, url_for, session
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, date
import os

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your-secret-key-here'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///database.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Модели данных
class Schedule(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    day_of_week = db.Column(db.String(20), nullable=False)
    time = db.Column(db.String(10), nullable=False)
    subject = db.Column(db.String(50), nullable=False)
    room = db.Column(db.String(10))

class Homework(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    subject = db.Column(db.String(50), nullable=False)
    description = db.Column(db.Text, nullable=False)
    issue_date = db.Column(db.Date, nullable=False)
    due_date = db.Column(db.Date, nullable=False)

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(120), nullable=False)
    role = db.Column(db.String(20), nullable=False, default='student')  # 'admin', 'teacher', 'student'
    full_name = db.Column(db.String(100))
    email = db.Column(db.String(120))
    phone = db.Column(db.String(20))
    class_group = db.Column(db.String(10), default='7Г')

class Announcement(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    content = db.Column(db.Text, nullable=False)
    author = db.Column(db.String(100), nullable=False)
    created_date = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)
    important = db.Column(db.Boolean, default=False)

# Создание таблиц и начальных данных
def init_db():
    with app.app_context():
        db.drop_all()
        db.create_all()
        
        # Создаем администратора по умолчанию
        admin_user = User(
            username='admin',
            password_hash=generate_password_hash('adminpass'),
            role='admin',
            full_name='Главный Администратор',
            email='admin@school.ru',
            phone='+375001234567',
            class_group='7Г'
        )
        db.session.add(admin_user)
        
        # Создаем тестового учителя
        teacher_user = User(
            username='teacher1',
            password_hash=generate_password_hash('teacherpass'),
            role='teacher',
            full_name='Иванова Мария Петровна',
            email='teacher@school.ru',
            phone='+375001234568',
            class_group='7Г'
        )
        db.session.add(teacher_user)
        
        # Создаем тестового ученика
        student_user = User(
            username='student1',
            password_hash=generate_password_hash('studentpass'),
            role='student',
            full_name='Иванов Иван Иванович',
            email='student@school.ru',
            phone='+375001234569',
            class_group='7Г'
        )
        db.session.add(student_user)
        
        # Добавляем примеры расписания
        sample_schedule = [
            Schedule(day_of_week='Понедельник', time='08:30', subject='Математика', room='201'),
            Schedule(day_of_week='Понедельник', time='09:30', subject='Русский язык', room='202'),
            Schedule(day_of_week='Понедельник', time='10:30', subject='Белорусский язык', room='203'),
            Schedule(day_of_week='Вторник', time='08:30', subject='Литература', room='201'),
            Schedule(day_of_week='Вторник', time='09:30', subject='Белорусская Литература', room='205'),
            Schedule(day_of_week='Среда', time='08:30', subject='Английский язык', room='204'),
            Schedule(day_of_week='Среда', time='09:30', subject='Биология', room='206'),
            Schedule(day_of_week='Четверг', time='08:30', subject='География', room='201'),
            Schedule(day_of_week='Четверг', time='09:30', subject='Физика', room='207'),
            Schedule(day_of_week='Пятница', time='08:30', subject='Физкультура', room='спортзал'),
            Schedule(day_of_week='Пятница', time='09:30', subject='Искусство', room='208'),
            Schedule(day_of_week='Суббота', time='08:30', subject='Химия', room='209'),
            Schedule(day_of_week='Суббота', time='09:30', subject='Всемирная История', room='210'),
            Schedule(day_of_week='Суббота', time='10:30', subject='История Беларуси', room='211'),
        ]
        db.session.bulk_save_objects(sample_schedule)
        
        # Добавляем примеры домашних заданий
        sample_homework = [
            Homework(
                subject='Математика', 
                description='Решить задачи №125-130 из учебника', 
                issue_date=date.today(), 
                due_date=date.fromordinal(date.today().toordinal() + 2)
            ),
            Homework(
                subject='Русский язык', 
                description='Написать сочинение на тему "Мое лето"', 
                issue_date=date.today(), 
                due_date=date.fromordinal(date.today().toordinal() + 3)
            ),
            Homework(
                subject='Белорусский язык', 
                description='Вывучыць правілы прамянення дзеясловаў', 
                issue_date=date.today(), 
                due_date=date.fromordinal(date.today().toordinal() + 4)
            ),
        ]
        db.session.bulk_save_objects(sample_homework)
        
        # Добавляем примеры объявлений
        sample_announcements = [
            Announcement(
                title='Важная информация для родителей',
                content='Родительское собрание состоится в пятницу в 18:00 в актовом зале.',
                author='Классный руководитель',
                important=True
            ),
            Announcement(
                title='Экскурсия в музей',
                content='В следующую среду планируется экскурсия в краеведческий музей. Сбор в 9:00 у школы.',
                author='Учитель истории',
                important=False
            ),
            Announcement(
                title='Школьная олимпиада',
                content='Приглашаем всех желающих принять участие в школьной олимпиаде по математике.',
                author='Администрация',
                important=True
            ),
        ]
        db.session.bulk_save_objects(sample_announcements)
        
        db.session.commit()
        print("✅ База данных успешно создана и заполнена тестовыми данными!")

# Функция для получения названия дня недели на русском
def get_russian_day(day_num):
    days = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье']
    return days[day_num]

# Декоратор для проверки авторизации администратора или учителя
def admin_or_teacher_required(f):
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login'))
        user = User.query.get(session['user_id'])
        if not user or user.role not in ['admin', 'teacher']:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function

# Декоратор для проверки авторизации любого пользователя
def login_required(f):
    def decorated_function(*args, **kwargs):
        if 'user_id' not in session:
            return redirect(url_for('login'))
        return f(*args, **kwargs)
    decorated_function.__name__ = f.__name__
    return decorated_function

# Маршруты для публичной части
@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/test')
def api_test():
    return jsonify({'status': 'ok', 'message': 'API работает!'})

# API эндпоинты
@app.route('/api/schedule')
def api_schedule():
    try:
        schedule = Schedule.query.all()
        result = []
        for item in schedule:
            result.append({
                'id': item.id,
                'day_of_week': item.day_of_week,
                'time': item.time,
                'subject': item.subject,
                'room': item.room
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/homework')
def api_homework():
    try:
        homework = Homework.query.all()
        result = []
        for item in homework:
            result.append({
                'id': item.id,
                'subject': item.subject,
                'description': item.description,
                'issue_date': item.issue_date.strftime('%Y-%m-%d'),
                'due_date': item.due_date.strftime('%Y-%m-%d')
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/today')
def api_today():
    try:
        today_russian = get_russian_day(datetime.today().weekday())
        
        # Получаем расписание на сегодня
        today_schedule = Schedule.query.filter_by(day_of_week=today_russian).all()
        schedule_result = []
        for item in today_schedule:
            schedule_result.append({
                'time': item.time,
                'subject': item.subject,
                'room': item.room
            })
        
        # Получаем домашние задания на сегодня
        today_homework = Homework.query.filter_by(due_date=date.today()).all()
        homework_result = []
        for item in today_homework:
            homework_result.append({
                'subject': item.subject,
                'description': item.description
            })
        
        return jsonify({
            'day': today_russian,
            'schedule': schedule_result,
            'homework': homework_result
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/announcements')
def api_announcements():
    try:
        announcements = Announcement.query.order_by(Announcement.important.desc(), Announcement.created_date.desc()).all()
        result = []
        for item in announcements:
            result.append({
                'id': item.id,
                'title': item.title,
                'content': item.content,
                'author': item.author,
                'created_date': item.created_date.strftime('%d.%m.%Y %H:%M'),
                'important': item.important
            })
        return jsonify(result)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# Аутентификация
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form['username']
        password = request.form['password']
        
        user = User.query.filter_by(username=username).first()
        
        if user and check_password_hash(user.password_hash, password):
            session['user_id'] = user.id
            session['username'] = user.username
            session['role'] = user.role
            session['full_name'] = user.full_name
            
            if user.role in ['admin', 'teacher']:
                return redirect(url_for('admin_panel'))
            else:
                return redirect(url_for('student_dashboard'))
        else:
            return render_template('login.html', error='Неверные учетные данные')
    
    return render_template('login.html')

@app.route('/student')
@login_required
def student_dashboard():
    if session.get('role') not in ['student']:
        return redirect(url_for('login'))
    return render_template('student.html')

@app.route('/profile')
@login_required
def profile():
    user = User.query.get(session['user_id'])
    return render_template('profile.html', user=user)

@app.route('/admin')
@admin_or_teacher_required
def admin_panel():
    schedule = Schedule.query.all()
    homework = Homework.query.all()
    announcements = Announcement.query.all()
    students = User.query.filter_by(role='student').all()
    teachers = User.query.filter(User.role.in_(['teacher', 'admin'])).all()
    return render_template('admin.html', 
                         schedule=schedule, 
                         homework=homework, 
                         announcements=announcements,
                         students=students,
                         teachers=teachers)

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('index'))

# API для управления профилем
@app.route('/api/profile', methods=['PUT'])
@login_required
def api_profile_update():
    try:
        user = User.query.get(session['user_id'])
        data = request.json
        
        if 'full_name' in data:
            user.full_name = data['full_name']
        if 'email' in data:
            user.email = data['email']
        if 'phone' in data:
            user.phone = data['phone']
        if 'password' in data and data['password']:
            user.password_hash = generate_password_hash(data['password'])
        
        db.session.commit()
        
        # Обновляем сессию
        session['full_name'] = user.full_name
        
        return jsonify({'message': 'Профиль успешно обновлен', 'user': {
            'full_name': user.full_name,
            'email': user.email,
            'phone': user.phone,
            'role': user.role,
            'class_group': user.class_group
        }})
    except Exception as e:
        return jsonify({'error': str(e)}), 500

# API для админ-панели (CRUD операции)
@app.route('/api/admin/schedule', methods=['POST'])
@admin_or_teacher_required
def api_admin_schedule_add():
    data = request.json
    new_schedule = Schedule(
        day_of_week=data['day_of_week'],
        time=data['time'],
        subject=data['subject'],
        room=data.get('room', '')
    )
    db.session.add(new_schedule)
    db.session.commit()
    return jsonify({'message': 'Расписание добавлено', 'id': new_schedule.id})

@app.route('/api/admin/schedule/<int:id>', methods=['PUT', 'DELETE'])
@admin_or_teacher_required
def api_admin_schedule_manage(id):
    schedule = Schedule.query.get_or_404(id)
    
    if request.method == 'PUT':
        data = request.json
        schedule.day_of_week = data['day_of_week']
        schedule.time = data['time']
        schedule.subject = data['subject']
        schedule.room = data.get('room', '')
        db.session.commit()
        return jsonify({'message': 'Расписание обновлено'})
    
    elif request.method == 'DELETE':
        db.session.delete(schedule)
        db.session.commit()
        return jsonify({'message': 'Расписание удалено'})

@app.route('/api/admin/homework', methods=['POST'])
@admin_or_teacher_required
def api_admin_homework_add():
    data = request.json
    new_homework = Homework(
        subject=data['subject'],
        description=data['description'],
        issue_date=datetime.strptime(data['issue_date'], '%Y-%m-%d').date(),
        due_date=datetime.strptime(data['due_date'], '%Y-%m-%d').date()
    )
    db.session.add(new_homework)
    db.session.commit()
    return jsonify({'message': 'Домашнее задание добавлено', 'id': new_homework.id})

@app.route('/api/admin/homework/<int:id>', methods=['PUT', 'DELETE'])
@admin_or_teacher_required
def api_admin_homework_manage(id):
    homework = Homework.query.get_or_404(id)
    
    if request.method == 'PUT':
        data = request.json
        homework.subject = data['subject']
        homework.description = data['description']
        homework.issue_date = datetime.strptime(data['issue_date'], '%Y-%m-%d').date()
        homework.due_date = datetime.strptime(data['due_date'], '%Y-%m-%d').date()
        db.session.commit()
        return jsonify({'message': 'Домашнее задание обновлено'})
    
    elif request.method == 'DELETE':
        db.session.delete(homework)
        db.session.commit()
        return jsonify({'message': 'Домашнее задание удалено'})

@app.route('/api/admin/announcements', methods=['POST'])
@admin_or_teacher_required
def api_admin_announcement_add():
    data = request.json
    new_announcement = Announcement(
        title=data['title'],
        content=data['content'],
        author=data['author'],
        important=data.get('important', False)
    )
    db.session.add(new_announcement)
    db.session.commit()
    return jsonify({'message': 'Объявление добавлено', 'id': new_announcement.id})

@app.route('/api/admin/announcements/<int:id>', methods=['PUT', 'DELETE'])
@admin_or_teacher_required
def api_admin_announcement_manage(id):
    announcement = Announcement.query.get_or_404(id)
    
    if request.method == 'PUT':
        data = request.json
        announcement.title = data['title']
        announcement.content = data['content']
        announcement.author = data['author']
        announcement.important = data.get('important', False)
        db.session.commit()
        return jsonify({'message': 'Объявление обновлено'})
    
    elif request.method == 'DELETE':
        db.session.delete(announcement)
        db.session.commit()
        return jsonify({'message': 'Объявление удалено'})

@app.route('/api/admin/users', methods=['POST'])
@admin_or_teacher_required
def api_admin_user_add():
    data = request.json
    username = data['username']
    
    # Проверяем, существует ли пользователь
    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'Пользователь с таким логином уже существует'}), 400
    
    new_user = User(
        username=username,
        password_hash=generate_password_hash(data['password']),
        role=data['role'],
        full_name=data['full_name'],
        email=data.get('email', ''),
        phone=data.get('phone', ''),
        class_group=data.get('class_group', '7Г')
    )
    
    db.session.add(new_user)
    db.session.commit()
    return jsonify({'message': 'Пользователь добавлен', 'id': new_user.id})

@app.route('/api/admin/users/<int:id>', methods=['PUT', 'DELETE'])
@admin_or_teacher_required
def api_admin_user_manage(id):
    user = User.query.get_or_404(id)
    
    if request.method == 'PUT':
        data = request.json
        
        if 'full_name' in data:
            user.full_name = data['full_name']
        if 'email' in data:
            user.email = data['email']
        if 'phone' in data:
            user.phone = data['phone']
        if 'role' in data:
            user.role = data['role']
        if 'class_group' in data:
            user.class_group = data['class_group']
        if 'password' in data and data['password']:
            user.password_hash = generate_password_hash(data['password'])
        
        db.session.commit()
        return jsonify({'message': 'Пользователь обновлен'})
    
    elif request.method == 'DELETE':
        # Не позволяем удалять самого себя
        if user.id == session['user_id']:
            return jsonify({'error': 'Нельзя удалить свой собственный аккаунт'}), 400
        
        db.session.delete(user)
        db.session.commit()
        return jsonify({'message': 'Пользователь удален'})

if __name__ == '__main__':
    init_db()
    print("🚀 Сервер запускается на http://localhost:5000")
    print("👨‍💼 Админ: логин 'admin', пароль 'adminpass'")
    print("👩‍🏫 Учитель: логин 'teacher1', пароль 'teacherpass'")
    print("👨‍🎓 Ученик: логин 'student1', пароль 'studentpass'")
    app.run(debug=True, host='0.0.0.0', port=5000)