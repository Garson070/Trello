// ===== LOGIN SYSTEM через db.json =====
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn'); // NEW
const loginModal = document.getElementById('loginModal');
const errorMsg = document.getElementById('error');

if (loginBtn) {
    loginBtn.addEventListener('click', async () => {

        const login = document.getElementById('login').value.trim();
        const password = document.getElementById('password').value.trim();

        try {
            const response = await fetch('http://localhost:3001/users');
            const users = await response.json();

            const foundUser = users.find(user =>
                user.login === login && user.password === password
            );

            if (foundUser) {
                loginModal.style.display = 'none';
                localStorage.setItem('isAuthenticated', 'true');
                document.querySelector('.app').style.display = 'block';
            } else {
                errorMsg.textContent = 'Неверный логин или пароль';
                errorMsg.style.color = 'red';
            }

        } catch (error) {
            console.error('Ошибка:', error);
            errorMsg.textContent = 'Ошибка подключения к серверу';
        }
    });
}


// ===== РЕГИСТРАЦИЯ =====
if (registerBtn) {
    registerBtn.addEventListener('click', async () => {

        const login = document.getElementById('login').value.trim();
        const password = document.getElementById('password').value.trim();

        if (!login || !password) {
            errorMsg.textContent = 'Введите логин и пароль';
            errorMsg.style.color = 'red';
            return;
        }

        try {
            const res = await fetch('http://localhost:3001/users');
            const users = await res.json();

            const exists = users.find(user => user.login === login);

            if (exists) {
                errorMsg.textContent = 'Пользователь уже существует';
                errorMsg.style.color = 'red';
                return;
            }

            await fetch('http://localhost:3001/users', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    login: login,
                    password: password
                })
            });

            errorMsg.style.color = 'green';
            errorMsg.textContent = 'Регистрация успешна! Теперь войдите';

        } catch (error) {
            console.error(error);
            errorMsg.textContent = 'Ошибка подключения к серверу';
        }
    });
}


// ===== ПРОВЕРКА АВТОРИЗАЦИИ =====
if (localStorage.getItem('isAuthenticated') === 'true') {
    loginModal.style.display = 'none';
    document.querySelector('.app').style.display = 'block';
    
} else {
    loginModal.style.display = 'flex';
    document.querySelector('.app').style.display = 'none';
}


// ===== LOGOUT =====
function addLogoutButton() {
    const logoutBtn = document.createElement('button');
    logoutBtn.textContent = 'Выйти';
    logoutBtn.className = 'logout-btn';

    logoutBtn.onclick = () => {
        localStorage.removeItem('isAuthenticated');
        location.reload();
    };

    document.querySelector('.app').appendChild(logoutBtn);
}


// ===== DRAG & DROP =====
let draggedItem = null;

function dragNDrop() {
    const listItems = document.querySelectorAll('.list__item');
    const lists = document.querySelectorAll('.list');

    listItems.forEach(item => {

        item.addEventListener('dragstart', () => {
            draggedItem = item;
            setTimeout(() => item.style.display = 'none', 0);
        });

        item.addEventListener('dragend', () => {
            item.style.display = 'block';
            draggedItem = null;
        });

        item.addEventListener('dblclick', () => {
            editCard(item);
        });

    });

    lists.forEach(list => {

        list.addEventListener('dragover', e => e.preventDefault());

        list.addEventListener('dragenter', function (e) {
            e.preventDefault();
            this.style.backgroundColor = 'rgba(0,0,0,0.3)';
        });

        list.addEventListener('dragleave', function () {
            this.style.backgroundColor = '';
        });

        list.addEventListener('drop', function (e) {
            e.preventDefault();
            this.style.backgroundColor = '';

            if (draggedItem) {
                this.appendChild(draggedItem);
            }
        });

    });
}


// ===== РЕДАКТИРОВАНИЕ КАРТОЧКИ =====
function editCard(card) {

    const oldText = card.querySelector('.card-text').textContent;

    const input = document.createElement('textarea');
    input.value = oldText;
    input.classList.add('edit-textarea');

    const textBlock = card.querySelector('.card-text');
    textBlock.replaceWith(input);

    input.focus();

    function save() {
        const newText = input.value.trim();

        if (newText === '') {
            card.remove();
            return;
        }

        const newTextBlock = document.createElement('span');
        newTextBlock.className = 'card-text';
        newTextBlock.textContent = newText;

        input.replaceWith(newTextBlock);
        dragNDrop();
    }

    input.addEventListener('keydown', e => {

        if (e.key === 'Enter') {
            e.preventDefault();
            save();
        }

        if (e.key === 'Escape') {
            const oldBlock = document.createElement('span');
            oldBlock.className = 'card-text';
            oldBlock.textContent = oldText;
            input.replaceWith(oldBlock);
        }

    });

    input.addEventListener('blur', save);
}


// ===== СОЗДАНИЕ КАРТОЧКИ =====
function createCard(text) {

    const card = document.createElement('div');
    card.classList.add('list__item');
    card.draggable = true;

    card.innerHTML = `
        <span class="card-text">${text}</span>
        <div class="card-actions">
            <button class="color-btn">🎨</button>
            <button class="delete-card">🗑️</button>
        </div>
    `;

    const deleteBtn = card.querySelector('.delete-card');
    const colorBtn = card.querySelector('.color-btn');

    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        card.remove();
    });

    colorBtn.addEventListener('click', (e) => {
        e.stopPropagation();

        if (!card.classList.contains('red') &&
            !card.classList.contains('yellow') &&
            !card.classList.contains('green')) {

            card.classList.add('red');

        } else if (card.classList.contains('red')) {

            card.classList.remove('red');
            card.classList.add('yellow');

        } else if (card.classList.contains('yellow')) {

            card.classList.remove('yellow');
            card.classList.add('green');

        } else if (card.classList.contains('green')) {

            card.classList.remove('green');
        }
    });

    return card;
}


// ===== ДОБАВЛЕНИЕ КАРТОЧЕК =====
const list = document.querySelector('.list');
const button = document.querySelector('.button');

function addTask() {

    const btn = document.querySelector('.add_btn');
    const addBtn = document.querySelector('.add__item-btn');
    const cancelBtn = document.querySelector('.cancel__item-btn');
    const textarea = document.querySelector('.textarea');
    const form = document.querySelector('.form');

    let currentValue;

    if (btn && addBtn && cancelBtn && textarea && form) {

        btn.addEventListener('click', () => {
            form.style.display = 'block';
            btn.style.display = 'none';
            addBtn.style.display = 'none';

            textarea.addEventListener('input', (e) => {
                currentValue = e.target.value;
                addBtn.style.display = currentValue ? 'block' : 'none';
            });
        });

        cancelBtn.addEventListener('click', () => {
            textarea.value = '';
            currentValue = '';

            form.style.display = 'none';
            btn.style.display = 'flex';
            addBtn.style.display = 'none';
        });

        addBtn.addEventListener('click', () => {

            const value = textarea.value.trim();

            if (value) {
                const newItem = createCard(value);
                list.appendChild(newItem);

                textarea.value = '';
                currentValue = '';

                form.style.display = 'none';
                btn.style.display = 'flex';
                addBtn.style.display = 'none';

                dragNDrop();
            }
        });
    }
}


// ===== ДОБАВЛЕНИЕ ДОСКИ =====
function addBoard() {

    const boards = document.querySelector('.boards');
    const board = document.createElement('div');

    board.classList.add('boards__item');

    board.innerHTML = `
        <div class="board-header">
            <span contenteditable="true" class="title">Введите название</span>
            <button class="delete-board-btn">×</button>
        </div>
        <div class="list"></div>
    `;

    boards.appendChild(board);

    const deleteBtn = board.querySelector('.delete-board-btn');

    deleteBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm('Удалить доску?')) {
            board.remove();
        }
    });

    changeTitle();
    dragNDrop();
}

if (button) {
    button.addEventListener('click', addBoard);
}


// ===== ИЗМЕНЕНИЕ НАЗВАНИЯ =====
function changeTitle() {

    const titles = document.querySelectorAll('.title');

    titles.forEach(title => {
        title.addEventListener('click', e => {
            e.target.textContent = '';
        });
    });

}


// ===== ЗАПУСК =====
document.addEventListener('DOMContentLoaded', () => {
    dragNDrop();
    addTask();
    changeTitle();
    addLogoutButton();
});