const bcrypt = require('bcryptjs');
const { User, Client, Role, Calendar } = require('../models');

const validators = {
    isNameValid: (name) => {
        if (!name || name.length < 3) return false;
        const nameRegex = /^[а-яА-ЯёЁa-zA-Z\s\-]+$/;
        return nameRegex.test(name);
    },

    isLoginValid: (login) => {
        if (!login || login.length < 3) return false;
        
        const onlyDigitsRegex = /^\d+$/;
        if (onlyDigitsRegex.test(login)) return false;
        
        const loginRegex = /^[a-zA-Z0-9\-_]+$/;
        return loginRegex.test(login);
    },

    isPasswordValid: (password) => {
        if (!password || password.length < 6) return false;
        
        return true;
    },

    sanitizeInput: (str) => {
        if (!str) return '';
        return str.trim().replace(/\s+/g, ' ');
    }
};

const authController = {
    getLogin: (req, res) => {
        if (req.session.user) {
            return res.redirect('/profile');
        }
        res.render('login', { title: 'Вход' });
    },

    postLogin: async (req, res) => {
        try {
            const { login, password } = req.body;

            if (!login || !password) {
                req.flash('error', 'Заполните все поля');
                return res.redirect('/auth/login');
            }

            const user = await User.findOne({
                where: { login },
                include: [{ model: Role }]
            });

            if (!user) {
                req.flash('error', 'Неверный логин или пароль');
                return res.redirect('/auth/login');
            }

            const isValidPassword = await bcrypt.compare(password, user.password);
            if (!isValidPassword) {
                req.flash('error', 'Неверный логин или пароль');
                return res.redirect('/auth/login');
            }

            req.session.user = {
                id: user.id,
                login: user.login,
                role: user.Role.name
            };

            req.flash('success', `Добро пожаловать, ${user.login}!`);

            if (user.Role.name === 'Администратор') {
                res.redirect('/admin');
            } else {
                res.redirect('/profile');
            }
        } catch (error) {
            console.error('Ошибка при входе:', error);
            req.flash('error', 'Произошла ошибка при входе');
            res.redirect('/auth/login');
        }
    },

    getRegister: (req, res) => {
        if (req.session.user) {
            return res.redirect('/profile');
        }
        res.render('reg', { title: 'Регистрация' });
    },

    postRegister: async (req, res) => {
        try {
            let { name, login, password, confirmPassword } = req.body;

            name = validators.sanitizeInput(name);
            login = validators.sanitizeInput(login);

            if (!name || !login || !password || !confirmPassword) {
                req.flash('error', 'Все поля обязательны для заполнения');
                return res.redirect('/auth/register');
            }

            if (name.length < 3) {
                req.flash('error', 'Имя должно содержать минимум 3 символа');
                return res.redirect('/auth/register');
            }

            if (!validators.isNameValid(name)) {
                req.flash('error', 'Имя может содержать только буквы, пробелы и дефисы. Цифры запрещены!');
                return res.redirect('/auth/register');
            }

            if (login.length < 3) {
                req.flash('error', 'Логин должен содержать минимум 3 символа');
                return res.redirect('/auth/register');
            }

            if (!validators.isLoginValid(login)) {
                req.flash('error', 'Логин может содержать только латинские буквы, цифры, дефис и подчеркивание. Логин не может состоять только из цифр!');
                return res.redirect('/auth/register');
            }

            if (!validators.isPasswordValid(password)) {
                req.flash('error', 'Пароль должен содержать минимум 6 символов');
                return res.redirect('/auth/register');
            }

            if (password !== confirmPassword) {
                req.flash('error', 'Пароли не совпадают');
                return res.redirect('/auth/register');
            }

            const existingUser = await User.findOne({ where: { login } });
            if (existingUser) {
                req.flash('error', 'Пользователь с таким логином уже существует');
                return res.redirect('/auth/register');
            }

            const reservedLogins = ['admin', 'administrator', 'root', 'system'];
            if (reservedLogins.includes(login.toLowerCase())) {
                req.flash('error', 'Этот логин зарезервирован системой');
                return res.redirect('/auth/register');
            }

            const userRole = await Role.findOne({ where: { name: 'Пользователь' } });

            const hashedPassword = await bcrypt.hash(password, 10);

            const newUser = await User.create({
                login,
                password: hashedPassword,
                roleId: userRole.id
            });

            await Client.create({
                userId: newUser.id,
                name,
                description: '',
                avatarPath: '/image/vas.png'
            });

            await Calendar.create({
                userId: newUser.id
            });

            console.log(`✅ Новый пользователь зарегистрирован: ${login} (${name})`);
            req.flash('success', 'Регистрация прошла успешно! Теперь вы можете войти');
            res.redirect('/auth/login');
        } catch (error) {
            console.error('Ошибка при регистрации:', error);
            req.flash('error', 'Произошла ошибка при регистрации');
            res.redirect('/auth/register');
        }
    },

    logout: (req, res) => {
        req.session.destroy();
        res.redirect('/');
    }
};

module.exports = authController;