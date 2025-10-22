let users = [];

const loginForm = document.getElementById('login-form');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const errorNode = document.getElementById('error');
const loginSection = document.getElementById('login-section');
const dashboardSection = document.getElementById('dashboard-section');
const greeting = document.getElementById('greeting');
const userNameNode = document.getElementById('user-name');
const userUsernameNode = document.getElementById('user-username');
const userEmailNode = document.getElementById('user-email');
const logoutBtn = document.getElementById('logout');
const togglePass = document.getElementById('toggle-pass');

function showPanel(panel){
  if(panel === 'dashboard'){
    loginSection.classList.remove('active');
    dashboardSection.classList.add('active');
  } else {
    dashboardSection.classList.remove('active');
    loginSection.classList.add('active');
  }
}

function showError(text){
  errorNode.textContent = text || '';
}

async function fetchUsers(){
  try {
    const resp = await fetch('users.json');
    if(!resp.ok) throw new Error('Не удалось загрузить users.json. Убедитесь, что файл находится в той же папке и вы запускаете сайт через сервер.');
    const data = await resp.json();
    users = Array.isArray(data.users) ? data.users : [];
  } catch (err) {
    showError(err.message);
    console.error(err);
  }
}

function showDashboard(user){
  greeting.textContent = Здравствуйте, ${user.name || user.username}!;
  userNameNode.textContent = user.name || '-';
  userUsernameNode.textContent = user.username || '-';
  userEmailNode.textContent = user.email || '-';
  showPanel('dashboard');
}

function attemptAutoLogin(){
  try {
    const raw = localStorage.getItem('currentUser');
    if(!raw) return false;
    const saved = JSON.parse(raw);
    const found = users.find(u => u.username === saved.username && u.password === saved.password);
    if(found){
      showDashboard(found);
      return true;
    } else {
      localStorage.removeItem('currentUser');
      return false;
    }
  } catch(e) {
    console.error(e);
    localStorage.removeItem('currentUser');
    return false;
  }
}

loginForm.addEventListener('submit', function(e){
  e.preventDefault();
  showError('');
  const username = usernameInput.value.trim();
  const password = passwordInput.value;

  if(!username || !password){
    showError('Пожалуйста, заполните все поля.');
    return;
  }

  const user = users.find(u => u.username === username);
  if(!user){
    showError('Пользователь с таким логином не найден.');
    return;
  }
  if(user.password !== password){
    showError('Неверный пароль.');
    return;
  }

  localStorage.setItem('currentUser', JSON.stringify({ username: user.username, password: user.password }));
  showDashboard(user);
});

logoutBtn.addEventListener('click', function(){
  localStorage.removeItem('currentUser');
  usernameInput.value = '';
  passwordInput.value = '';
  showPanel('login');
  showError('');
});

lePass.addEventListener('click', function(){
  if(passwordInput.type === 'password'){
    passwordInput.type = 'text';
    togglePass.textContent = '🙈';
  } else {
    passwordInput.type = 'password';
    togglePass.textContent = '👁️';
  }
});

document.addEventListener('DOMContentLoaded', async function(){
  await fetchUsers();   
  const auto = attemptAutoLogin();
  if(!auto) showPanel('login');
});